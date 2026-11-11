// Owner-run local test process. Creates its own same-tenant branch/staff fixture,
// uses the real HTTP/session boundary, and disables only that fixture afterwards.
// Presenter credentials and sessions are never modified. Session input is stdin.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {randomBytes,randomUUID} from 'node:crypto';
import {Pool} from 'pg';
import {db,tenant,passwordHash} from '/app/dist/shared/platform.js';
import {authenticate} from '/app/dist/modules/identity/service.js';
import {guardEnvironment,canonicalOrigin} from '/app/dist/modules/simulation/service.js';
guardEnvironment();
const input=JSON.parse(fs.readFileSync(0,'utf8')),actor=await authenticate(input.token,input.csrf,true);
assert.match(input.application,/^[a-f0-9-]{36}$/);
// Credentials are not writable by the runtime role. As in staff-access.mjs,
// owner test setup uses the existing bootstrap credential on stdin only.
assert.ok(typeof input.adminPassword==='string'&&input.adminPassword.length>0);
const admin=new Pool({host:'postgres',user:'postgres',password:input.adminPassword,database:'drivematch',max:1});
const user=randomUUID(),branch=randomUUID(),assignment=randomUUID(),username='review-branch-'+user,password=randomBytes(24).toString('hex'),results=[];
let created=false,cookie='',csrf='';
async function request(path,body,status=200){
 const response=await fetch('http://api:3001/api/v1'+path,{method:body===undefined?'GET':'POST',headers:{Origin:canonicalOrigin(),Cookie:cookie,'X-CSRF-Token':csrf,'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(10000)});
 assert.equal(response.status,status,'Unexpected HTTP status for '+path);
 if(response.headers.getSetCookie().length){cookie=response.headers.getSetCookie().map(v=>v.split(';')[0]).join('; ');csrf=cookie.match(/dm_csrf=([^;]+)/)?.[1]||'';}
 return response.json();
}
try{
 const source=await tenant(actor.tenant,tx=>tx.selectFrom('user_role_assignments').selectAll().where('user_id','=',actor.user).where('branch_id','=',actor.branch).where('active','=',true).executeTakeFirstOrThrow());
 await admin.query('BEGIN');
 try{
  await admin.query("INSERT INTO dealer_branches(id,tenant_id,dealer_id,code,name) VALUES($1,$2,$3,$4,'Isolated Review branch acceptance')",[branch,actor.tenant,source.dealer_id,'TEST-'+branch]);
  await admin.query("INSERT INTO users(id,tenant_id,staff_code,full_name,identity_provider,subject) VALUES($1,$2,$3,'Isolated Review branch tester','LOCAL_DEMO',$3)",[user,actor.tenant,username]);
  await admin.query('INSERT INTO staff_credentials(tenant_id,user_id,username,password_hash) VALUES($1,$2,$3,$4)',[actor.tenant,user,username,passwordHash(password)]);
  await admin.query("INSERT INTO user_role_assignments(id,tenant_id,user_id,role_id,scope_type,branch_id,dealer_id,valid_from) VALUES($1,$2,$3,$4,'BRANCH',$5,$6,now()-interval '1 minute')",[assignment,actor.tenant,user,source.role_id,branch,source.dealer_id]);
  await admin.query('COMMIT');created=true;
 }catch(error){await admin.query('ROLLBACK');throw error;}
 await request('/session/login',{username,password},201);assert.equal((await request('/session')).branch,branch);await request('/dashboard');
 await request(`/applications/${input.application}/preflight`,undefined,404);
 await request(`/applications/${input.application}/submit`,{key:randomUUID(),branchId:actor.branch,tenantId:actor.tenant,scopeHash:'a'.repeat(64)},404);
 await request('/session/branch',{branchId:actor.branch},403);
 results.push({id:'RA-ACCESS-01',status:'PASS',expected:'Same tenant, different authorized branch: preflight/submit 404; forged branch payload cannot grant access; unauthorized branch switch 403'});
 await admin.query("UPDATE users SET status='DISABLED' WHERE id=$1",[user]);
 await request(`/applications/${input.application}/submit`,{key:randomUUID()},403);
 results.push({id:'RA-ACCESS-02',status:'PASS',expected:'Current session of disabled isolated staff rejected before submission with 403'});
}finally{
 if(created){
  await admin.query("UPDATE users SET status='DISABLED' WHERE id=$1",[user]);
  await admin.query('UPDATE user_role_assignments SET active=false WHERE id=$1',[assignment]);
  await admin.query('UPDATE staff_sessions SET revoked_at=now() WHERE user_id=$1',[user]);
  await admin.query('UPDATE dealer_branches SET active=false WHERE id=$1',[branch]);
 }
 await admin.end();await db.destroy();
}
console.log(JSON.stringify({at:new Date().toISOString(),mode:'DEMO/LOCAL_SIMULATOR',fixture:{user,branch,disabled:true},results},null,2));
