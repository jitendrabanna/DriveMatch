// Run only after prepare-submission.ts, with the project worker paused by the
// wrapper. All destructive fault probes affect new test purchases/objects only.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {syncBuiltinESMExports} from 'node:module';
import {randomUUID} from 'node:crypto';
import {join} from 'node:path';
import {Pool} from 'pg';
import {Kysely,PostgresDialect,sql} from 'kysely';
import {tenant,db,storage,privateRead,hash} from '../dist/shared/platform.js';
import {evidence,submit,deliver} from '../dist/modules/outbound/service.js';
const cfg=JSON.parse(fs.readFileSync('/run/bootstrap.json','utf8'));
const admin=new Pool({host:'postgres',user:'postgres',password:cfg.adminPassword,database:'drivematch'});
const ownerDb=new Kysely({dialect:new PostgresDialect({pool:admin})});
const {fixtures}=JSON.parse(fs.readFileSync('/evidence/submission-fixtures.json','utf8')),results=[];
let cookie='',csrf='',activeSession='';
async function req(path,body,options={}){
 const r=await fetch('http://api:3001/api/v1'+path,{method:options.method||(body===undefined?'GET':'POST'),headers:{Origin:'http://localhost:7180',Cookie:cookie,'X-CSRF-Token':csrf,'Content-Type':'application/json',...options.headers},body:body===undefined?undefined:JSON.stringify(body)});
 if(r.headers.getSetCookie().length){cookie=r.headers.getSetCookie().map(v=>v.split(';')[0]).join('; ');csrf=cookie.match(/dm_csrf=([^;]+)/)?.[1]||'';}
 const b=await r.json();assert.equal(r.status,options.status||200,path+': '+JSON.stringify(b));return b;
}
const rows=async(q,p=[])=>(await admin.query(q,p)).rows;
const app=async id=>(await rows('SELECT * FROM finance_applications WHERE id=$1',[id]))[0];
const actor=v=>({tenant:v.tenant_id,user:v.salesperson_id,branch:v.branch_id,session:activeSession,csrf:'',name:'Synthetic submission test'});
const subs=id=>rows('SELECT s.* FROM outbound_submissions s JOIN outbound_events e ON e.id=s.event_id WHERE e.application_id=$1 ORDER BY s.target',[id]);
const roll=async(id,fn,owner=false)=>{const v=await app(id),sentinel=new Error('rollback-test');const body=async tx=>{await sql`select set_config('app.tenant_id',${v.tenant_id},true)`.execute(tx);await fn(tx,actor(v),v);throw sentinel;};await assert.rejects(()=>owner?ownerDb.transaction().execute(body):tenant(v.tenant_id,body),e=>e===sentinel);};
async function freeze(id){const p=await req(`/applications/${id}/preflight`);assert.equal(p.ready,true,JSON.stringify(p.blockers));return req(`/applications/${id}/submissions`,{scopeHash:p.scopeHash},{headers:{'Idempotency-Key':randomUUID()},status:201});}
async function run(sub,options={}){
 const token=randomUUID();const c=(await rows("UPDATE outbound_submissions SET state='IN_PROGRESS',lease_token=$2,lease_until=now()+interval '30 seconds' WHERE id=$1 RETURNING *",[sub.id,token]))[0];
 await tenant(c.tenant_id,tx=>deliver(tx,c.tenant_id,{...c,...options}));return (await rows('SELECT * FROM outbound_submissions WHERE id=$1',[c.id]))[0];
}
async function check(id,name,fn){const start=Date.now();try{await fn();results.push({id,name,status:'PASS',durationMs:Date.now()-start});console.log('PASS',id,name);}catch(e){results.push({id,name,status:'FAIL',error:e.message});throw e;}}
try{
await req('/session/login',{username:'boundary',password:cfg.boundaryPassword},{status:201});
activeSession=(await rows('SELECT id FROM staff_sessions WHERE token_hash=$1',[hash(cookie.match(/dm_session=([^;]+)/)[1])]))[0].id;
await check('S8-01','Current input, expiry, participation and simulation checks return linked blockers',async()=>{
 const id=fixtures.atomic;
 for(const sql of ["UPDATE finance_applications SET requested_loan=requested_loan+1 WHERE id=$1", "UPDATE eligibility_checks SET expires_at=now()-interval '1 second' WHERE application_id=$1", "UPDATE dealer_bank_participations SET valid_from=now()+interval '1 day' WHERE branch_id=(SELECT branch_id FROM finance_applications WHERE id=$1)", "UPDATE simulation_settings SET active=false WHERE branch_id=(SELECT branch_id FROM finance_applications WHERE id=$1)"]){
  await roll(id,async(tx,a,v)=>{const {sql:Ksql}=await import('kysely');await Ksql.raw(sql.replace('$1',`'${id}'`)).execute(tx);v=(await tx.selectFrom('finance_applications').selectAll().where('id','=',id).executeTakeFirst());const e=await evidence(tx,a,v);assert.ok(e.blockers.some(b=>b.code!=='SHARING_REQUIRED'));assert.ok(e.blockers.every(b=>b.code&&b.href===`/applications/${id}?step=${b.step}`));});
 }
 await roll(id,async(tx,a,v)=>{await tx.updateTable('integration_endpoints').set({active:false}).where('branch_id','=',v.branch_id).where('target','=','CRM').execute();const e=await evidence(tx,a,v);assert.ok(e.blockers.some(b=>b.code==='DESTINATION_CONFIGURATION'));});
});
await check('S8-02','Destination/version change invalidates approval; unsafe retry policy fails closed',async()=>{
 const id=fixtures.atomic,pre=await req(`/applications/${id}/preflight`);
 await roll(id,async(tx,a,v)=>{await tx.updateTable('integration_endpoints').set({config_version:2}).where('branch_id','=',v.branch_id).execute();const e=await evidence(tx,a,v);assert.notEqual(e.scopeHash,pre.scopeHash);assert.ok(!e.permissions.DEALER_SHARE);assert.ok(e.blockers.some(b=>b.code==='SHARING_REQUIRED'));});
 await roll(id,async(tx,a,v)=>{await tx.updateTable('integration_endpoints').set({max_retry:20}).where('branch_id','=',v.branch_id).execute();assert.ok((await evidence(tx,a,v)).blockers.some(b=>b.code==='DESTINATION_CONFIGURATION'));});
});
await check('S8-03','Storage outage and readback hash failure commit no snapshot/event/delivery/history',async()=>{
 const id=fixtures.atomic,v=await app(id),a=actor(v),pre=await req(`/applications/${id}/preflight`);
 const before=(await rows("SELECT count(*) AS n FROM application_status_history WHERE application_id=$1 AND to_status='SUBMITTED'",[id]))[0].n;
 for(const fault of ['second-write','corrupt-write']){
  const original=fs.writeFileSync;let n=0;
  fs.writeFileSync=function(p,b,...args){if(String(p).startsWith(storage)){n++;if(fault==='second-write'&&n===2)throw Object.assign(new Error('test EIO'),{code:'EIO'});if(fault==='corrupt-write'&&n===1)b=Buffer.from('synthetic corrupted readback');}return original.call(fs,p,b,...args);};syncBuiltinESMExports();
  try{await assert.rejects(()=>submit(a,id,{key:randomUUID(),scopeHash:pre.scopeHash}),e=>e.getStatus?.()===503&&e.getResponse().blockers[0].code==='STORAGE_UNAVAILABLE');}finally{fs.writeFileSync=original;syncBuiltinESMExports();}
  for(const table of ['application_submission_snapshots','outbound_events'])assert.equal((await rows(`SELECT count(*) AS n FROM ${table} WHERE application_id=$1`,[id]))[0].n,'0');assert.equal((await subs(id)).length,0);
 }
 assert.equal((await rows("SELECT count(*) AS n FROM application_status_history WHERE application_id=$1 AND to_status='SUBMITTED'",[id]))[0].n,before);
});
await check('S8-04','Stale If-Match denied; concurrent tabs/lost response use exactly one snapshot and two jobs',async()=>{
 const id=fixtures.atomic,p=await req(`/applications/${id}/preflight`),v=await app(id),key=randomUUID();
 await req(`/applications/${id}/submissions`,{scopeHash:p.scopeHash},{headers:{'Idempotency-Key':key,'If-Match':String(v.row_version-1)},status:409});
 const replies=await Promise.all(Array.from({length:6},()=>req(`/applications/${id}/submissions`,{scopeHash:p.scopeHash},{headers:{'Idempotency-Key':key,'If-Match':String(v.row_version)},status:201})));
 assert.equal(new Set(replies.map(r=>r.snapshot)).size,1);assert.equal((await subs(id)).length,2);
 assert.equal((await rows('SELECT count(*) AS n FROM application_submission_snapshots WHERE application_id=$1',[id]))[0].n,'1');
 assert.equal((await rows('SELECT count(*) AS n FROM outbound_events WHERE application_id=$1',[id]))[0].n,'1');
 assert.equal((await req(`/applications/${id}/submit`,{key:randomUUID(),scopeHash:p.scopeHash},{status:201})).snapshot,replies[0].snapshot);
 for(const sub of await subs(id))assert.equal((await run(sub)).state,'SIMULATED_SENT');
 await assert.rejects(async()=>admin.query("UPDATE outbound_submissions SET payload_hash='changed' WHERE id=$1",[(await subs(id))[0].id]),/immutable/);
});
await check('S8-05','Corrupt queued payload blocks only that destination; original evidence restored after probe',async()=>{
 const id=fixtures.corrupt;await freeze(id);const jobs=await subs(id),crm=jobs.find(s=>s.target==='CRM'),p=join(storage,crm.payload_key),bytes=fs.readFileSync(p);
 try{fs.writeFileSync(p,Buffer.from('synthetic changed bytes'));const result=await run(crm);assert.equal(result.state,'BLOCKED');assert.match(result.last_error,/integrity/);assert.equal(result.attempt_count,0);}finally{fs.writeFileSync(p,bytes);}
 assert.equal((await run(jobs.find(s=>s.target==='BANK'))).state,'SIMULATED_SENT');
 assert.equal(hash(fs.readFileSync(p)),crm.payload_hash);
 const snapshot=(await rows('SELECT * FROM application_submission_snapshots WHERE application_id=$1',[id]))[0],original=fs.readFileSync(join(storage,snapshot.object_key));
 try{fs.writeFileSync(join(storage,snapshot.object_key),Buffer.from('synthetic unreadable snapshot'));const visible=await req(`/applications/${id}`);assert.equal(visible.snapshot,null);assert.match(visible.snapshotProblem,/integrity/);assert.equal(visible.deliveries.length,2);}finally{fs.writeFileSync(join(storage,snapshot.object_key),original);}
});
await check('S8-06','Withdraw while queued preserves known acceptance and blocks unsent CRM',async()=>{
 const id=fixtures.withdraw;await freeze(id);const jobs=await subs(id),bank=jobs.find(s=>s.target==='BANK');
 assert.equal((await run(bank)).state,'UNKNOWN_RECEIPT');await req(`/applications/${id}/withdraw`,{},{status:201});await req(`/applications/${id}/withdraw`,{},{status:201});
 const known=await run(bank);assert.equal(known.state,'SIMULATED_SENT');assert.equal(known.attempt_count,1);
 assert.equal((await run(jobs.find(s=>s.target==='CRM'))).state,'BLOCKED');
 assert.equal((await rows("SELECT count(*) AS n FROM application_status_history WHERE application_id=$1 AND source='CUSTOMER_DEMO_ROLEPLAY' AND to_status='WITHDRAWN'",[id]))[0].n,'1');
});
await check('S8-07','Persisted pending fixture remains pending, not success; stale lease cannot send',async()=>{
 const id=fixtures.pending;await freeze(id);const [job,other]=await subs(id);
 await admin.query("INSERT INTO simulator_receipts(tenant_id,submission_id,idempotency_key,payload_hash,receipt_reference,received_at,acceptance_state) VALUES($1,$2,$3,$4,$5,now(),'PENDING')",[job.tenant_id,job.id,job.idempotency_key,job.payload_hash,'SIM-PENDING-'+randomUUID()]);
 const pending=await run(job);assert.equal(pending.state,'SIMULATED_PENDING');assert.equal(pending.attempt_count,0);assert.equal(pending.next_retry_at,null);
 const stale=await run(other,{lease_token:randomUUID()});assert.equal(stale.state,'IN_PROGRESS');assert.equal(stale.attempt_count,0);assert.equal((await rows('SELECT count(*) AS n FROM simulator_receipts WHERE submission_id=$1',[other.id]))[0].n,'0');assert.equal((await run(other)).state,'SIMULATED_SENT');
 await req(`/submissions/${job.id}/retry`,{},{status:400});
});
await check('S8-08','Queued job rechecks role permission without altering any existing staff',async()=>{
 const id=fixtures.staff;await freeze(id);const job=(await subs(id))[0];
 const role=(await rows('SELECT role_id FROM user_role_assignments WHERE user_id=$1',[(await app(id)).salesperson_id]))[0].role_id;
 await admin.query("UPDATE outbound_submissions SET state='IN_PROGRESS',lease_token=$2,lease_until=now()+interval '30 seconds' WHERE id=$1",[job.id,randomUUID()]);const claimed=(await subs(id))[0];
 await roll(id,async(tx)=>{await tx.deleteFrom('role_permissions').where('role_id','=',role).where('permission_id','in',tx.selectFrom('permissions').select('id').where('code','=','submission.send')).execute();await deliver(tx,job.tenant_id,claimed);const blocked=await tx.selectFrom('outbound_submissions').selectAll().where('id','=',job.id).executeTakeFirst();assert.equal(blocked.state,'BLOCKED');assert.match(blocked.last_error,/permission/);},true);
 for(const sub of await subs(id))await run(sub);
});
await check('S8-09','Approved endpoint changes after freeze block unsent delivery',async()=>{
 const id=fixtures.configuration;await freeze(id);const job=(await subs(id))[0];
 await admin.query("UPDATE outbound_submissions SET state='IN_PROGRESS',lease_token=$2,lease_until=now()+interval '30 seconds' WHERE id=$1",[job.id,randomUUID()]);const claimed=(await subs(id))[0];
 await roll(id,async tx=>{await tx.updateTable('integration_endpoints').set({config_version:2}).where('id','=',job.endpoint_id).execute();await deliver(tx,job.tenant_id,claimed);assert.equal((await tx.selectFrom('outbound_submissions').selectAll().where('id','=',job.id).executeTakeFirst()).state,'BLOCKED');});
 for(const sub of await subs(id))await run(sub);
});
await check('S8-10','CRM/bank independent 5s/30s retries preserve success; manual action cannot bypass backoff',async()=>{
 const ids=[fixtures.crmFail,fixtures.bankFail];for(const id of ids){await freeze(id);for(const sub of await subs(id))await run(sub);}
 for(let round=1;round<=2;round++){
  let pending=(await Promise.all(ids.map(subs))).flat().filter(s=>s.state==='RETRY_WAIT');
  for(const sub of pending){const delay=new Date(sub.next_retry_at)-new Date(sub.last_attempt_at);assert.ok(delay>=(round===1?5000:30000)&&delay<=(round===1?5500:30500));await req(`/submissions/${sub.id}/retry`,{},{status:201});assert.equal((await rows('SELECT next_retry_at FROM outbound_submissions WHERE id=$1',[sub.id]))[0].next_retry_at.toISOString(),sub.next_retry_at.toISOString());}
  await new Promise(r=>setTimeout(r,Math.max(...pending.map(s=>new Date(s.next_retry_at)-Date.now()),0)+20));for(const sub of pending)await run(sub);
 }
 for(const id of ids){const jobs=await subs(id);assert.ok(jobs.every(s=>s.state==='SIMULATED_SENT'));assert.deepEqual(jobs.map(s=>s.attempt_count).sort(),[1,3]);assert.equal((await rows('SELECT count(*) AS n FROM simulator_receipts WHERE submission_id=ANY($1::uuid[])',[jobs.map(s=>s.id)]))[0].n,'2');for(const job of jobs)await req(`/submissions/${job.id}/retry`,{},{status:400});}
});
await check('S8-11','Scoped API/CSRF denial and immutable history; database refuses a one-destination commit',async()=>{
 const id=fixtures.atomic;await req(`/applications/${id}/submit`,{key:randomUUID()},{headers:{'X-CSRF-Token':'invalid'},status:403});
 await req('/session/login',{username:'riya',password:cfg.demoPassword},{status:201});await req(`/applications/${id}/preflight`,undefined,{status:404});await req(`/submissions/${(await subs(id))[0].id}/retry`,{},{status:404});
 const v=await app(id);await assert.rejects(()=>admin.query("UPDATE application_status_history SET reason='changed' WHERE application_id=$1",[id]),/Immutable/);
 const fresh=fixtures.configuration;await assert.rejects(()=>tenant(v.tenant_id,tx=>tx.insertInto('outbound_events').values({id:randomUUID(),tenant_id:v.tenant_id,event_type:'INCOMPLETE_TEST',event_key:randomUUID()}).execute()),/exactly one CRM/);
});
await check('S8-12','Canonical verification API binds the path ID to the exact active challenge',async()=>{
 const masters=await req('/masters');const {id}=await req('/applications',{key:randomUUID(),scenarioId:masters.scenarios.find(s=>s.scenario_code==='SC01').id},{status:201});
 await req(`/applications/${id}/consents`,{purpose:'PROFILE',accept:true},{status:201});
 const old=await req('/verifications',{applicationId:id},{status:201});assert.ok(old.verificationId);
 await admin.query("UPDATE otp_challenges SET resend_after=now()-interval '1 second' WHERE verification_id=$1",[old.verificationId]);
 const current=await req('/verifications',{applicationId:id},{status:201}),{code}=await req(`/applications/${id}/actions/code`,{},{status:201});
 await req(`/verifications/${old.verificationId}/check`,{code},{status:400});
 await req(`/verifications/${current.verificationId}/check`,{code},{status:201});
 await req(`/applications/${id}/profile-retrieval`,{},{status:201});
});
}finally{await ownerDb.destroy();await db.destroy();fs.writeFileSync('/evidence/submission-results.json',JSON.stringify({at:new Date().toISOString(),environment:'DEMO/LOCAL_SIMULATOR; new boundary-tenant fixtures; worker paused for controlled claims; pending receipt is an explicitly injected local fixture; role revocation is a rolled-back owner transaction, never a committed change to existing staff',results},null,2));}
