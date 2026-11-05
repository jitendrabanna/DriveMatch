import assert from 'node:assert/strict';
import fs from 'node:fs';
import {randomUUID} from 'node:crypto';
import {Pool} from 'pg';
const cfg=JSON.parse(fs.readFileSync('/run/bootstrap.json','utf8'));
const admin=new Pool({host:'postgres',user:'postgres',password:cfg.adminPassword,database:'drivematch'});
const results=[]; let cookie='',csrf='',branch,assignment;
async function request(path,body,status=200,headers={}) {
    const r=await fetch('http://api:3001/api/v1'+path,{method:body===undefined?'GET':'POST',headers:{Origin:'http://localhost:7180',Cookie:cookie,'X-CSRF-Token':csrf,'Content-Type':'application/json',...headers},body:body===undefined?undefined:JSON.stringify(body)});
    const data=await r.json();
    assert.ok(r.status===status||(status===200&&r.status===201),`${path}: expected ${status}, received ${r.status}`);
    if(r.headers.getSetCookie().length){cookie=r.headers.getSetCookie().map(c=>c.split(';')[0]).join('; ');csrf=cookie.match(/dm_csrf=([^;]+)/)?.[1]||'';}
    return data;
}
async function check(id,name,fn){await fn();results.push({id,name,status:'PASS'});console.log('PASS',id,name)}
try {
 await request('/session/login',{username:'boundary',password:cfg.boundaryPassword});
 const initial=await request('/session');
 const u=(await admin.query("select c.user_id,c.tenant_id,a.role_id,a.dealer_id from staff_credentials c join user_role_assignments a on a.user_id=c.user_id where c.username='boundary' and a.branch_id=$1",[initial.branch])).rows[0];
 branch=randomUUID(); assignment=randomUUID();
 await admin.query("insert into dealer_branches(id,tenant_id,dealer_id,code,name,city,state) values($1,$2,$3,$4,'Screen acceptance temporary branch','Demo City','Demo State')",[branch,u.tenant_id,u.dealer_id,'SCREEN-'+branch]);
 await admin.query("insert into user_role_assignments(id,tenant_id,user_id,role_id,scope_type,branch_id,dealer_id,valid_from) values($1,$2,$3,$4,'BRANCH',$5,$6,now()+interval '1 day')",[assignment,u.tenant_id,u.user_id,u.role_id,branch,u.dealer_id]);
 await check('SCREEN-API-01','Only current active branch assignments are selectable',async()=>{
    assert.ok(!(await request('/session')).branches.some(b=>b.id===branch));
    await request('/session/branch',{branchId:branch},403);
    await admin.query("update user_role_assignments set valid_from=now()-interval '2 days',valid_to=now()-interval '1 day' where id=$1",[assignment]);
    assert.ok(!(await request('/session')).branches.some(b=>b.id===branch));
    await admin.query('update user_role_assignments set valid_to=null,active=false where id=$1',[assignment]);
    assert.ok(!(await request('/session')).branches.some(b=>b.id===branch));
    await admin.query('update user_role_assignments set active=true where id=$1',[assignment]);
    assert.ok((await request('/session')).branches.some(b=>b.id===branch));
 });
 await check('SCREEN-API-02','Branch change requires CSRF, rotates session and retains branch boundaries',async()=>{
    const old=cookie;
    await request('/session/branch',{branchId:branch},403,{'X-CSRF-Token':'invalid'});
    await request('/session/branch',{branchId:branch});
    assert.notEqual(cookie,old);
    await request('/session',undefined,401,{Cookie:old});
    assert.equal((await request('/session')).branch,branch);
    assert.equal((await request('/applications')).rows.length,0);
    await admin.query('update user_role_assignments set active=false where id=$1',[assignment]);
    await request('/session',undefined,403);
    await admin.query('update user_role_assignments set active=true where id=$1',[assignment]);
    await request('/session/branch',{branchId:initial.branch});
    assert.equal((await request('/session')).branch,initial.branch);
 });
 await check('SCREEN-API-03','Search returns a masked contact without contact ciphertext or clear alias',async()=>{
    const m=await request('/masters');
    const p=await request('/applications',{key:randomUUID(),scenarioId:m.scenarios[0].id});
    const list=await request('/applications');const row=list.rows.find(r=>r.id===p.id);
    assert.match(row.masked_contact,/^•••• .{4}$/);
    assert.ok(!JSON.stringify(row).includes(m.scenarios[0].mobile_alias));
    assert.ok(!('mobile_cipher' in row));
 });
 await check('SCREEN-API-04','Financial errors identify the input and leave comparison unsaved',async()=>{
    const m=await request('/masters'),p=await request('/applications',{key:randomUUID(),scenarioId:m.scenarios.find(s=>s.scenario_code==='SC01').id});
    const act=(name,b={})=>request(`/applications/${p.id}/actions/${name}`,b);
    await act('profile-consent',{accept:true});await act('challenge');await act('verify',{code:(await act('code')).code});await act('retrieve');await act('quote',{priceId:m.prices[0].id});
    const bad=await request(`/applications/${p.id}/actions/evaluate`,{principal:'650000',downPayment:'1',tenure:60},400);
    assert.equal(bad.fieldErrors[0].field,'downPayment');
    const precision=await request(`/applications/${p.id}/actions/evaluate`,{principal:'1.001',downPayment:'1',tenure:60},400);
    assert.equal(precision.fieldErrors[0].field,'principal');
    assert.ok(!(await request('/applications/'+p.id)).check);
 });
} catch(error){results.push({status:'FAIL',message:error.message});console.error(error.message);process.exitCode=1}
finally {
 // Only this run's isolated, unreferenced temporary assignment/branch are removed.
 if(assignment)await admin.query('delete from user_role_assignments where id=$1',[assignment]);
 if(branch){await admin.query('delete from staff_sessions where branch_id=$1',[branch]);await admin.query('delete from dealer_branches where id=$1',[branch]);}
 fs.writeFileSync('/evidence/screens-api-results.json',JSON.stringify({at:new Date().toISOString(),scope:'Boundary-tenant synthetic records, temporary authorized assignment; no primary assignment changes',results},null,2));
 await admin.end();
}
