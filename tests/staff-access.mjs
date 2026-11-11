// Owner-run identity checks using one new synthetic boundary account. Existing
// presenter accounts, credentials and assignments are never disabled or edited.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {randomBytes,randomUUID} from 'node:crypto';
import {Pool} from 'pg';
import {passwordHash,db} from '../dist/shared/platform.js';
import {guardEnvironment,canonicalOrigin} from '../dist/modules/simulation/service.js';
guardEnvironment();
const cfg=JSON.parse(fs.readFileSync('/run/bootstrap.json','utf8'));
const admin=new Pool({host:'postgres',user:'postgres',password:cfg.adminPassword,database:'drivematch',max:1});
const user=randomUUID(),assignment=randomUUID(),username='access-check-'+user,password=randomBytes(24).toString('hex');
const results=[],origin=canonicalOrigin();let cookie='',csrf='',source,created=false,baseline;
async function protectedAccounts(){return (await admin.query(`SELECT jsonb_build_object('user',to_jsonb(u),'credential',to_jsonb(c),'assignment',to_jsonb(a)) AS record
 FROM staff_credentials c JOIN users u ON u.id=c.user_id JOIN user_role_assignments a ON a.user_id=u.id
 WHERE c.username IN ('riya','boundary') ORDER BY c.username,a.id`)).rows;}
async function request(path,body,expected=200){
 const r=await fetch('http://api:3001/api/v1'+path,{method:body===undefined?'GET':'POST',headers:{Origin:origin,Cookie:cookie,'X-CSRF-Token':csrf,'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(10000)});
 assert.equal(r.status,expected,'Unexpected status for '+path);
 if(r.headers.getSetCookie().length){cookie=r.headers.getSetCookie().map(x=>x.split(';')[0]).join('; ');csrf=cookie.match(/dm_csrf=([^;]+)/)?.[1]||'';}
 return r.json();
}
async function login(expected=201){return request('/session/login',{username,password},expected);}
async function check(id,name,expected,fn){try{await fn();results.push({id,name,expected,actual:'As expected',status:'PASS'});console.log('PASS '+id+' — '+name);}catch(e){results.push({id,name,expected,status:'FAIL',reason:e.message});throw e;}}
async function activeAssignment(){await admin.query("UPDATE user_role_assignments SET active=true,valid_from=now()-interval '1 day',valid_to=null WHERE id=$1",[assignment]);}
async function deniedCurrent(){
 await request('/dashboard',undefined,403);await request('/applications',{},403);
 // Both new Customer boundaries must reject revoked/currently unauthorized
 // staff before parsing or persisting the supplied business action.
 await request('/customer-lookups',{identifier:'0000000001'},403);
 await request('/customer-lookups/continue',{},403);
}
try {
 baseline=await protectedAccounts();assert.ok(baseline.length>=2,'Both presenter accounts must exist');
 source=(await admin.query(`SELECT a.* FROM user_role_assignments a JOIN staff_credentials c ON c.user_id=a.user_id
 JOIN dealer_branches b ON b.id=a.branch_id JOIN tenants t ON t.id=a.tenant_id
 WHERE c.username='boundary' AND t.code='boundary' AND b.code='main'`)).rows[0];assert.ok(source,'Isolated boundary assignment required');
 await admin.query('BEGIN');
 try {
  await admin.query("INSERT INTO users(id,tenant_id,staff_code,full_name,identity_provider,subject) VALUES($1,$2,$3,'Staff access automation','LOCAL_DEMO',$3)",[user,source.tenant_id,username]);
  await admin.query("INSERT INTO staff_credentials(tenant_id,user_id,username,password_hash) VALUES($1,$2,$3,$4)",[source.tenant_id,user,username,passwordHash(password)]);
  await admin.query("INSERT INTO user_role_assignments(id,tenant_id,user_id,role_id,scope_type,branch_id,dealer_id,valid_from) VALUES($1,$2,$3,$4,'BRANCH',$5,$6,now()-interval '1 day')",[assignment,source.tenant_id,user,source.role_id,source.branch_id,source.dealer_id]);
  await admin.query('COMMIT');created=true;
 }catch(e){await admin.query('ROLLBACK');throw e;}
 await check('ACCESS01','Active staff and current assignment can sign in','Login 201; dashboard 200; assigned branch matches; read-only Customer lookup 201',async()=>{await login();assert.equal((await request('/session')).branch,source.branch_id);await request('/dashboard');assert.equal((await request('/customer-lookups',{identifier:'0000000001'},201)).customerReady,true);});
 await check('ACCESS02','Disabled staff lose current access and cannot sign in','Existing read/write 403; new login 401',async()=>{
  await admin.query("UPDATE users SET status='DISABLED' WHERE id=$1",[user]);try{await deniedCurrent();await login(401);}finally{await admin.query("UPDATE users SET status='ACTIVE' WHERE id=$1",[user]);}
 });
 await check('ACCESS03','Inactive assignment denies current read and write','Read/write 403; new login denied with 400; active assignment restores access',async()=>{
  await admin.query('UPDATE user_role_assignments SET active=false WHERE id=$1',[assignment]);try{await deniedCurrent();await login(400);}finally{await activeAssignment();}await request('/dashboard');
 });
 await check('ACCESS04','Future assignment start is not yet authorized','Read/write 403 until valid_from is reached',async()=>{
  await admin.query("UPDATE user_role_assignments SET valid_from=now()+interval '1 day' WHERE id=$1",[assignment]);try{await deniedCurrent();await login(400);}finally{await activeAssignment();}
 });
 await check('ACCESS05','Past assignment end expires access','Read/write 403; new login denied with 400',async()=>{
  await admin.query("UPDATE user_role_assignments SET valid_to=now()-interval '1 second' WHERE id=$1",[assignment]);try{await deniedCurrent();await login(400);}finally{await activeAssignment();}
 });
 await check('ACCESS06','Revoked session cannot resume saved work','Old session read/write 401; new valid login succeeds',async()=>{
  await admin.query('UPDATE staff_sessions SET revoked_at=now() WHERE user_id=$1',[user]);await request('/dashboard',undefined,401);await request('/applications',{},401);await request('/customer-lookups',{identifier:'0000000001'},401);await request('/customer-lookups/continue',{},401);cookie='';csrf='';await login();await request('/dashboard');
 });
 await check('ACCESS07','Unassigned primary branch cannot be selected','Branch switch 403',async()=>{
  const primary=(await admin.query("SELECT a.branch_id FROM user_role_assignments a JOIN staff_credentials c ON c.user_id=a.user_id WHERE c.username='riya' LIMIT 1")).rows[0];assert.ok(primary);await request('/session/branch',{branchId:primary.branch_id},403);
 });
 await check('ACCESS08','Restored test assignment works and logout ends the session','Dashboard 200; session and Customer boundaries 401 after logout',async()=>{await request('/dashboard');await request('/session/logout',{},201);await request('/session',undefined,401);await request('/customer-lookups',{identifier:'0000000001'},401);await request('/customer-lookups/continue',{},401);});
}catch(e){if(!results.some(r=>r.status==='FAIL'))results.push({id:'SETUP',status:'FAIL',reason:e.message});console.error('Staff access check failed: '+e.message);process.exitCode=1;}
finally {
 try {
  if(created){await admin.query("UPDATE users SET status='DISABLED' WHERE id=$1",[user]);await admin.query('UPDATE user_role_assignments SET active=false WHERE id=$1',[assignment]);await admin.query('UPDATE staff_sessions SET revoked_at=now() WHERE user_id=$1',[user]);
   await admin.query("INSERT INTO audit_events(tenant_id,actor_id,actor_type,service,action,channel,outcome) VALUES($1,$2,'SYSTEM_TEST','DriveMatch','STAFF_ACCESS_TEST_CLOSED','DEMO',$3)",[source.tenant_id,user,process.exitCode?'FAILED':'PASSED']);}
  if(baseline)assert.ok(JSON.stringify(await protectedAccounts())===JSON.stringify(baseline),'Presenter accounts/assignments changed; inspect privately');
  results.push({id:'ACCESS09',name:'Presenter accounts unchanged; test identity disabled and sessions revoked',status:'PASS'});
 }catch(e){results.push({id:'ACCESS09',status:'FAIL',reason:e.message});process.exitCode=1;}
 fs.writeFileSync('/evidence/results.json',JSON.stringify({at:new Date().toISOString(),mode:'DEMO/LOCAL_SIMULATOR',scope:'New synthetic boundary identity only; no customer records or presenter account edits',fixtureUserId:user,results},null,2));
 await admin.end();await db.destroy();
}
