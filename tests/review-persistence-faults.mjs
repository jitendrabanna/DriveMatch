// Dedicated test process in the existing API container. Faults affect only this
// process and the two fresh synthetic purchases passed on stdin. No runtime
// configuration/endpoint/trigger is changed; workers are never paused.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {syncBuiltinESMExports} from 'node:module';
import {randomUUID} from 'node:crypto';
import {sql} from 'kysely';
import {db,tenant,objectRead,hash,storage} from '/app/dist/shared/platform.js';
import {authenticate} from '/app/dist/modules/identity/service.js';
import {submit,preflight} from '/app/dist/modules/outbound/service.js';
const input=JSON.parse(fs.readFileSync(0,'utf8')),results=[];
assert.ok(input.atomic!==input.uncertain&&[input.atomic,input.uncertain].every(id=>/^[a-f0-9-]{36}$/.test(id)));
const actor=await authenticate(input.token,input.csrf,true);
async function state(id){return tenant(actor.tenant,async tx=>{
 const app=await tx.selectFrom('finance_applications').selectAll().where('id','=',id).where('branch_id','=',actor.branch).executeTakeFirstOrThrow();
 const snapshots=await tx.selectFrom('application_submission_snapshots').selectAll().where('application_id','=',id).execute();
 const events=await tx.selectFrom('outbound_events').selectAll().where('application_id','=',id).execute();
 const deliveries=await tx.selectFrom('outbound_submissions as s').innerJoin('outbound_events as e','e.id','s.event_id').select('s.id').where('e.application_id','=',id).orderBy('s.id').execute();
 const keys=await tx.selectFrom('request_keys').selectAll().where('application_id','=',id).where('operation','=','SUBMIT').execute();
 const history=await tx.selectFrom('application_status_history').selectAll().where('application_id','=',id).where('to_status','=','SUBMITTED').where('source','=','DEMO').execute();
 const audit=await tx.selectFrom('audit_events').selectAll().where('application_id','=',id).where('action','=','SUBMISSION_COMMITTED').execute();
 const docs=await tx.selectFrom('document_versions as v').innerJoin('documents as d','d.id','v.document_id').select(['v.id','v.object_key','v.sha256']).where('d.application_id','=',id).execute();
 const originals=docs.map(d=>{assert.equal(hash(objectRead(d.object_key)),d.sha256);return {id:d.id,sha256:d.sha256};});
 return {app,snapshots,events,deliveries,keys,history,audit,originals};
});}
async function check(id,fn){const started=Date.now();try{const evidence=await fn();results.push({id,status:'PASS',durationMs:Date.now()-started,evidence});}catch(e){results.push({id,status:'FAIL',message:e.message});throw e;}}
async function body(id){const s=await state(id),p=await preflight(actor,id);assert.equal(p.ready,true);return {key:randomUUID(),scopeHash:p.scopeHash,version:Number(s.app.row_version)};}
async function uncertainError(fn){await assert.rejects(fn,e=>e.getStatus?.()===503&&/could not be confirmed.*saved state.*same application/i.test(e.getResponse().message));}
async function transactionFault(mode,fn){
 const original=db.transaction.bind(db);
 Object.defineProperty(db,'transaction',{configurable:true,value:()=>({execute:async callback=>{
  const saved=await original().execute(async tx=>{const value=await callback(tx);if(mode==='ROLLBACK')await sql`select 1 / 0`.execute(tx);return value;});
  if(mode==='COMMIT_RESPONSE_LOST')throw new Error('Injected lost commit acknowledgment');return saved;
 }})});
 try{await fn();}finally{delete db.transaction;}
}
try{
 const baseline=await state(input.atomic);assert.equal(baseline.app.last_submitted_at,null);assert.equal(baseline.snapshots.length,0);
 await check('SAFE-DOMAIN-01_SECOND_OBJECT_WRITE_FAILURE',async()=>{
  const request=await body(input.atomic),original=fs.writeFileSync;let writes=0;
  fs.writeFileSync=function(path,bytes,...args){if(String(path).startsWith(storage+'/')&&++writes===2)throw Object.assign(new Error('Injected write outage'),{code:'EIO'});return original.call(fs,path,bytes,...args);};syncBuiltinESMExports();
  try{await assert.rejects(()=>submit(actor,input.atomic,request),e=>e.getStatus?.()===503&&e.getResponse().blockers?.[0]?.code==='STORAGE_UNAVAILABLE');}finally{fs.writeFileSync=original;syncBuiltinESMExports();}
  assert.deepEqual(await state(input.atomic),baseline);return {application:input.atomic,writes,unchanged:true};
 });
 await check('SAFE-DOMAIN-02_OBJECT_HASH_READBACK_FAILURE',async()=>{
  const request=await body(input.atomic),original=fs.writeFileSync;let writes=0;
  fs.writeFileSync=function(path,bytes,...args){if(String(path).startsWith(storage+'/')&&++writes===1)bytes=Buffer.from('ISOLATED SYNTHETIC READBACK FAULT');return original.call(fs,path,bytes,...args);};syncBuiltinESMExports();
  try{await assert.rejects(()=>submit(actor,input.atomic,request),e=>e.getStatus?.()===503&&e.getResponse().blockers?.[0]?.code==='STORAGE_UNAVAILABLE');}finally{fs.writeFileSync=original;syncBuiltinESMExports();}
  assert.deepEqual(await state(input.atomic),baseline);return {application:input.atomic,unchanged:true};
 });
 await check('SAFE-DOMAIN-03_DATABASE_ROLLBACK_AFTER_PENDING_WRITES',async()=>{
  const request=await body(input.atomic);await transactionFault('ROLLBACK',()=>uncertainError(()=>submit(actor,input.atomic,request)));
  assert.deepEqual(await state(input.atomic),baseline);return {application:input.atomic,noSnapshotEventJobsKeysHistoryOrSubmittedFlag:true};
 });
 await check('SAFE-DOMAIN-04_RETRY_AFTER_FAILURE_USES_SAME_PURCHASE',async()=>{
  const receipt=await submit(actor,input.atomic,await body(input.atomic)),saved=await state(input.atomic);
  assert.equal(receipt.reference,baseline.app.dm_reference);assert.equal(saved.app.customer_id,baseline.app.customer_id);
  for(const field of ['snapshots','events','keys','history','audit'])assert.equal(saved[field].length,1);assert.equal(saved.deliveries.length,2);assert.deepEqual(saved.originals,baseline.originals);
  return {application:input.atomic,reference:receipt.reference,snapshot:receipt.snapshot};
 });
 await check('SAFE-DOMAIN-05_COMMIT_RESPONSE_LOST_REUSES_ACCEPTED_SNAPSHOT',async()=>{
  const before=await state(input.uncertain);assert.equal(before.app.last_submitted_at,null);const request=await body(input.uncertain);
  await transactionFault('COMMIT_RESPONSE_LOST',()=>uncertainError(()=>submit(actor,input.uncertain,request)));
  const accepted=await state(input.uncertain);assert.equal(accepted.app.status,'SUBMITTED');assert.equal(accepted.snapshots.length,1);assert.equal(accepted.deliveries.length,2);
  const retry=await submit(actor,input.uncertain,{...request,key:randomUUID()});assert.equal(retry.repeated,true);assert.equal(retry.snapshot,accepted.snapshots[0].id);assert.equal(retry.reference,before.app.dm_reference);
  const after=await state(input.uncertain);for(const field of ['app','snapshots','events','deliveries','keys','history','audit','originals'])assert.deepEqual(after[field],accepted[field]);
  return {application:input.uncertain,reference:retry.reference,snapshot:retry.snapshot,repeated:true};
 });
}catch(e){process.exitCode=1;console.error('Persistence safety assertion failed: '+e.message);}finally{await db.destroy();console.log(JSON.stringify({at:new Date().toISOString(),results},null,2));}
