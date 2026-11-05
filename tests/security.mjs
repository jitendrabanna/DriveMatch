import assert from 'node:assert/strict';
import fs from 'node:fs';
import {randomUUID,randomBytes} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {Pool} from 'pg';
import {Kysely,PostgresDialect,sql} from 'kysely';
import {db,pool,tenant,hash,passwordHash} from '../dist/shared/platform.js';
import {authenticate} from '../dist/modules/identity/service.js';
import {permission} from '../dist/modules/identity/authorization.js';
import {assertRuntimeSecurity} from '../dist/shared/runtime-security.js';
import {processDocument} from '../dist/modules/document/service.js';
import {audit} from '../dist/modules/audit/service.js';
import {endpointContract} from '../dist/modules/outbound/contract.js';
const cfg=JSON.parse(fs.readFileSync('/run/bootstrap.json','utf8'));
const admin=new Pool({host:'postgres',user:'postgres',password:cfg.adminPassword,database:'drivematch'}),ownerDb=new Kysely({dialect:new PostgresDialect({pool:admin})});
const fixture=JSON.parse(fs.readFileSync('/evidence/security-fixtures.json','utf8')),results=[];
const rows=async(q,p=[])=>(await admin.query(q,p)).rows;
const uid=randomUUID(),role=randomUUID(),assignment=randomUUID(),username='security-'+uid,password='Demo-'+randomBytes(20).toString('hex');
let cookie='',csrf='',a,source;
async function req(path,body,status=200,overrides={}) {
 const r=await fetch('http://api:3001/api/v1'+path,{method:body===undefined?'GET':'POST',headers:{Origin:'http://localhost:7180',Cookie:cookie,'X-CSRF-Token':csrf,'Content-Type':'application/json',...overrides},body:body===undefined?undefined:JSON.stringify(body)});
 const raw=await r.text();assert.equal(r.status,status,'Status for '+path);let data;try{data=JSON.parse(raw);}catch{data=null;}
 return {r,raw,data};
}
async function login(){const {r}=await req('/session/login',{username,password},201);cookie=r.headers.getSetCookie().map(x=>x.split(';')[0]).join('; ');csrf=cookie.match(/dm_csrf=([^;]+)/)[1];a=await authenticate(cookie.match(/dm_session=([^;]+)/)[1]);return r;}
async function check(id,name,fn){const start=Date.now();try{await fn();results.push({id,name,status:'PASS',durationMs:Date.now()-start});console.log('PASS '+id+' '+name);}catch(e){results.push({id,name,status:'FAIL',error:e.message});throw e;}}
try {
 source=(await rows("SELECT a.* FROM user_role_assignments a JOIN staff_credentials c ON c.user_id=a.user_id JOIN dealer_branches b ON b.id=a.branch_id WHERE c.username='boundary' AND b.code='main'"))[0];
 await admin.query("INSERT INTO users(id,tenant_id,staff_code,full_name,identity_provider,subject) VALUES($1,$2,$3,'Isolated security tester','LOCAL_DEMO',$3)",[uid,source.tenant_id,username]);
 await admin.query("INSERT INTO roles(id,tenant_id,code,name) VALUES($1,$2,$3,'Isolated security role')",[role,source.tenant_id,username]);
 await admin.query('INSERT INTO role_permissions(tenant_id,role_id,permission_id) SELECT tenant_id,$1,permission_id FROM role_permissions WHERE role_id=$2',[role,source.role_id]);
 await admin.query("INSERT INTO user_role_assignments(id,tenant_id,user_id,role_id,scope_type,branch_id,dealer_id) VALUES($1,$2,$3,$4,'BRANCH',$5,$6)",[assignment,source.tenant_id,uid,role,source.branch_id,source.dealer_id]);
 await admin.query('INSERT INTO staff_credentials(tenant_id,user_id,username,password_hash) VALUES($1,$2,$3,$4)',[source.tenant_id,uid,username,passwordHash(password)]);
 const loginResponse=await login();
 await check('S9-01','Non-owner/non-bypass runtime, forced RLS and tenant-safe foreign keys',async()=>{
  await assertRuntimeSecurity();await assert.rejects(()=>assertRuntimeSecurity(ownerDb),/UNSAFE_RUNTIME_DATABASE_ROLE/);
  const unsafe=await rows("SELECT c.relname FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace JOIN pg_attribute a ON a.attrelid=c.oid AND a.attname='tenant_id' WHERE n.nspname='public' AND c.relkind='r' AND (NOT c.relrowsecurity OR NOT c.relforcerowsecurity)");assert.equal(unsafe.length,0);
  const missing=await rows(`SELECT c.conname FROM pg_constraint c JOIN pg_attribute dest ON dest.attrelid=c.confrelid AND dest.attname='tenant_id'
    WHERE c.contype='f' AND NOT EXISTS(SELECT 1 FROM unnest(c.conkey) k JOIN pg_attribute own ON own.attrelid=c.conrelid AND own.attnum=k WHERE own.attname='tenant_id')`);assert.equal(missing.length,0);
  const foreign=(await rows('SELECT id FROM customers WHERE tenant_id<>$1 LIMIT 1',[a.tenant]))[0];assert.ok(foreign);
  await assert.rejects(()=>tenant(a.tenant,tx=>tx.updateTable('finance_applications').set({customer_id:foreign.id}).where('id','=',fixture.application).execute()),e=>e.code==='23503');
  assert.equal((await rows('SELECT customer_id FROM finance_applications WHERE id=$1',[fixture.application]))[0].customer_id===foreign.id,false);
 });
 await check('S9-02','Concurrent pooled transaction contexts reset after commit and rollback',async()=>{
  const tenants=(await rows('SELECT id FROM tenants ORDER BY code')).map(t=>t.id);
  await Promise.all(Array.from({length:24},async(_,i)=>{const t=tenants[i%tenants.length];try{await tenant(t,async tx=>{
    assert.equal((await sql`SELECT current_setting('app.tenant_id') AS id`.execute(tx)).rows[0].id,t);
    assert.ok((await tx.selectFrom('finance_applications').select('tenant_id').execute()).every(r=>r.tenant_id===t));
    await new Promise(r=>setTimeout(r,15));if(i%3===0)throw Error('TEST_ROLLBACK');
   });}catch(e){assert.equal(e.message,'TEST_ROLLBACK');}}));
  const connections=await Promise.all(Array.from({length:8},()=>pool.connect()));try{for(const c of connections){assert.equal((await c.query("select nullif(current_setting('app.tenant_id',true),'') as t")).rows[0].t,null);assert.equal((await c.query('select count(*) from finance_applications')).rows[0].count,'0');}}finally{connections.forEach(c=>c.release());}
 });
 await check('S9-03','Server assignment beats tenant/branch claims; parameterized search; private files',async()=>{
  await req('/applications/'+fixture.application,undefined,200,{'X-Tenant-Id':randomUUID(),'X-Branch-Id':randomUUID()});
  await req('/session/branch',{branchId:randomUUID(),tenantId:a.tenant,role:'ADMIN'},403);
  const search=await req('/applications?q='+encodeURIComponent("' OR 1=1; --"));assert.equal(search.data.rows.length,0);
  const other=(await rows('SELECT id FROM finance_applications WHERE tenant_id<>$1 LIMIT 1',[a.tenant]))[0];await req('/applications/'+other.id,undefined,404);
  const file=await req('/documents/'+fixture.document+'/original');assert.match(file.r.headers.get('cache-control'),/no-store/);assert.equal(file.r.headers.get('x-content-type-options'),'nosniff');
  await req('/documents/'+fixture.document+'/preview',undefined,401,{Cookie:''});
  await admin.query('DELETE FROM role_permissions WHERE role_id=$1 AND permission_id IN(SELECT id FROM permissions WHERE code=$2)',[role,'document.read']);
  try{await req('/documents/'+fixture.document+'/original',undefined,403);await req('/applications/'+fixture.application+'/documents',undefined,403);}finally{await admin.query('INSERT INTO role_permissions(tenant_id,role_id,permission_id) SELECT tenant_id,$1,id FROM permissions WHERE tenant_id=$2 AND code=$3',[role,a.tenant,'document.read']);}
 });
 await check('S9-04','Session expiry/logout and business-transaction recheck; account/assignment invalidation',async()=>{
  assert.ok(loginResponse.headers.getSetCookie().some(c=>c.startsWith('dm_session=')&&c.includes('HttpOnly')&&c.includes('SameSite=Strict')));
  await admin.query("UPDATE staff_sessions SET expires_at=now()-interval '1 second' WHERE id=$1",[a.session]);await req('/session',undefined,401);
  await assert.rejects(()=>tenant(a.tenant,tx=>permission(tx,a,'purchase.read')),e=>e.getStatus?.()===401);await login();
  await admin.query("UPDATE staff_sessions SET last_seen=now()-interval '31 minutes' WHERE id=$1",[a.session]);await req('/dashboard',undefined,401);await login();
  for(const [query,revert] of [["UPDATE user_role_assignments SET active=false WHERE id=$1","UPDATE user_role_assignments SET active=true WHERE id=$1"],["UPDATE user_role_assignments SET valid_from=now()+interval '1 day' WHERE id=$1","UPDATE user_role_assignments SET valid_from=now()-interval '1 day' WHERE id=$1"]]) {await admin.query(query,[assignment]);try{await req('/dashboard',undefined,403);}finally{await admin.query(revert,[assignment]);}}
  await admin.query("UPDATE users SET status='DISABLED' WHERE id=$1",[uid]);try{await req('/documents/'+fixture.document+'/preview',undefined,403);}finally{await admin.query("UPDATE users SET status='ACTIVE' WHERE id=$1",[uid]);}
  const old=cookie,actorBefore=a;await req('/session/logout',{},201);cookie=old;await req('/session',undefined,401);await assert.rejects(()=>tenant(actorBefore.tenant,tx=>permission(tx,actorBefore,'purchase.write')),e=>e.getStatus?.()===401);await login();
  await assert.rejects(()=>tenant(a.tenant,tx=>permission(tx,{...a,session:''},'purchase.write')),e=>e.getStatus?.()===401);
 });
 await check('S9-05','Origin, CSRF and expired private helper access fail closed',async()=>{
  await req('/applications',{},403,{Origin:'https://untrusted.invalid'});await req('/applications',{},403,{'X-CSRF-Token':'invalid'});await req('/session/login',{username,password},403,{Origin:'null'});
  const m=(await req('/masters')).data,d=(await req('/applications',{scenarioId:m.scenarios.find(x=>x.scenario_code==='SC01').id,key:randomUUID()},201)).data;
  await req(`/applications/${d.id}/actions/profile-consent`,{accept:true},201);await req(`/applications/${d.id}/actions/challenge`,{},201);
  const code=(await req(`/applications/${d.id}/actions/code`,{},201)).data;assert.match(code.code,/^\d{6}$/);
  const oldCookie=cookie;cookie='';csrf='';await login();await req(`/applications/${d.id}/actions/code`,{},400);cookie=oldCookie;csrf=cookie.match(/dm_csrf=([^;]+)/)[1];
  // Re-login without supplying the old cookie created an independent role-play context.
  await admin.query("UPDATE otp_challenges SET expires_at=now()-interval '1 second' WHERE id=$1",[code.challengeId]);await req(`/applications/${d.id}/actions/code`,{},400);await login();
 });
 await check('S9-06','Worker resolves its own tenant record before opening bytes',async()=>{
  const foreign=(await rows('SELECT v.* FROM document_versions v WHERE tenant_id<>$1 LIMIT 1',[a.tenant]))[0];assert.ok(foreign);
  const before=(await rows('SELECT count(*) FROM document_scan_runs WHERE document_version_id=$1',[foreign.id]))[0].count;
  await tenant(a.tenant,tx=>processDocument(tx,a.tenant,foreign));assert.equal((await rows('SELECT count(*) FROM document_scan_runs WHERE document_version_id=$1',[foreign.id]))[0].count,before);
  const sentinel=new Error('ROLLBACK');await assert.rejects(()=>ownerDb.transaction().execute(async tx=>{
   await sql`SELECT set_config('app.tenant_id',${a.tenant},true)`.execute(tx);
   await tx.updateTable('finance_applications').set({salesperson_id:uid}).where('id','=',fixture.application).execute();
   await tx.updateTable('user_role_assignments').set({active:false}).where('id','=',assignment).execute();
   await tx.updateTable('document_versions').set({scan_status:'PENDING'}).where('id','=',fixture.document).execute();
   await processDocument(tx,a.tenant,{id:fixture.document});
   assert.equal((await tx.selectFrom('document_versions').select('scan_status').where('id','=',fixture.document).executeTakeFirst()).scan_status,'BLOCKED');throw sentinel;
  }),e=>e===sentinel);
 });
 await check('S9-07','API and worker reject production/live modes; malformed keys and endpoint configuration',async()=>{
  for(const entry of ['dist/main.js','dist/worker.js'])for(const flags of [{DM_MODE:'PRODUCTION'},{BUSINESS_PROVIDER:'LIVE'},{CANONICAL_ORIGIN:'https://real-provider.invalid'}]){
   const canary='canary-secret-'+randomUUID(),child=spawnSync(process.execPath,[entry],{env:{...process.env,...flags,TEST_SECRET:canary},encoding:'utf8',timeout:10000});assert.notEqual(child.status,0);assert.ok(!child.error,'Process must fail before listening');assert.ok(!(child.stdout+child.stderr).includes(canary));
  }
  const canary='canary-secret-'+randomUUID(),file='/tmp/security-settings-'+randomUUID()+'.json';fs.writeFileSync(file,JSON.stringify({key:canary,dbPassword:canary}),{mode:0o600});try{const r=spawnSync(process.execPath,['dist/main.js'],{env:{...process.env,SETTINGS_FILE:file},encoding:'utf8',timeout:10000});assert.notEqual(r.status,0);assert.ok(!(r.stdout+r.stderr).includes(canary));}finally{fs.unlinkSync(file);}
  const endpoint=(await rows("SELECT * FROM integration_endpoints WHERE tenant_id=$1 AND target='CRM' LIMIT 1",[a.tenant]))[0];for(const change of [{url:'https://live.invalid'},{environment:'PRODUCTION'},{auth_type:'BEARER',secret_ref:'business-secret'},{max_retry:99}])assert.throws(()=>endpointContract({...endpoint,...change},'CRM',endpoint.branch_id));
 });
 await check('S9-08','Audit allowlist excludes canary credentials, OTP, links and financial details',async()=>{
  const canary='canary-'+randomUUID();await tenant(a.tenant,tx=>audit(tx,a,'SECURITY_BOUNDARY_TEST',fixture.application,{password:canary,otp:canary,documentUrl:canary,net_income:canary,target:'CRM',purpose:'BANK_SHARE'}));
  const data=(await rows("SELECT after_redacted FROM audit_events WHERE actor_id=$1 AND action='SECURITY_BOUNDARY_TEST' ORDER BY created_at DESC LIMIT 1",[uid]))[0];assert.ok(!JSON.stringify(data).includes(canary));assert.deepEqual(typeof data.after_redacted==='string'?JSON.parse(data.after_redacted):data.after_redacted,{target:'CRM',purpose:'BANK_SHARE'});
 });
} catch(e) {console.error(e.message);process.exitCode=1;} finally {
 if(source){await admin.query("UPDATE users SET status='DISABLED' WHERE id=$1",[uid]);await admin.query('UPDATE staff_sessions SET revoked_at=now() WHERE user_id=$1',[uid]);}
 fs.writeFileSync('/evidence/security-results.json',JSON.stringify({at:new Date().toISOString(),mode:'DEMO/LOCAL_SIMULATOR',scope:'Fresh boundary fixture and newly provisioned test identity; rolled-back worker faults',results},null,2));await db.destroy();await ownerDb.destroy();
}
