import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {mkdirSync,writeFileSync} from 'node:fs';
import {client as c,Client,completeDocs,prepare} from './integration.js';
import {saveLookup} from './lookup-save-helper.js';

const root=process.env.DM_TEST_EVIDENCE_DIR||'test-results/review-repair-20261110/api';
mkdirSync(root,{recursive:true});const results:any[]=[],other=new Client();
const sql=(q:string)=>execFileSync('docker',['compose','exec','-T','postgres','psql','-U','postgres','-d','drivematch','-At','-v','ON_ERROR_STOP=1','-c',q],{encoding:'utf8',windowsHide:true}).trim();
const get=(id:string)=>c.request('/applications/'+id),pre=(id:string)=>c.request(`/applications/${id}/preflight`);
const counts=(id:string)=>JSON.parse(sql(`select json_build_object('snapshots',(select count(*) from application_submission_snapshots where application_id='${id}'),'events',(select count(*) from outbound_events where application_id='${id}'),'deliveries',(select count(*) from outbound_submissions s join outbound_events e on e.id=s.event_id where e.application_id='${id}'),'sharingConsents',(select count(*) from customer_consents where application_id='${id}' and purpose in ('DEALER_SHARE','BANK_SHARE'))) `));
async function check(id:string,fn:()=>Promise<any>){const started=Date.now();try{const evidence=await fn();results.push({id,status:'PASS',durationMs:Date.now()-started,evidence});console.log('PASS '+id);}catch(e){results.push({id,status:'FAIL',message:(e as Error).message});throw e;}}
async function waitFor(id:string,predicate:(d:any)=>boolean){const end=Date.now()+90000;while(Date.now()<end){const d=await get(id);if(predicate(d))return d;await new Promise(r=>setTimeout(r,300));}throw new Error('Timed out waiting for isolated test purchase deliveries');}
async function send(d:any){const ready=await pre(d.app.id);assert.equal(ready.ready,true,JSON.stringify(ready.blockers));return c.request(`/applications/${d.app.id}/submit`,{key:randomUUID(),version:d.app.row_version,scopeHash:ready.scopeHash});}
try {
 await c.login();await other.login(true);
 const legacy=sql("select md5(coalesce(string_agg(to_jsonb(s)::text,'' order by id),'')) from application_submission_snapshots s where schema_version <> 'phase1-v3'");
 const catalog=await c.request('/catalogue'),city=catalog.prices.find((x:any)=>x.model==='City');
 const id=(await saveLookup(c,'0000000001')).id;
 await c.request(`/applications/${id}/quotes`,{priceId:city.id});
 await c.request(`/applications/${id}/evaluations`,{principal:'650000.00',downPayment:'170000.00',tenure:60});
 let d=await get(id);await c.request(`/applications/${id}/selection`,{resultId:d.results.find((r:any)=>r.bank_name==='HDFC Bank').id});d=await get(id);
 await check('REVIEW-API-01_MISSING_DOCUMENTS_BLOCK_WITHOUT_SHARING_CHOICES',async()=>{
  const p=await pre(id);assert.equal(p.ready,false);assert.equal(p.blockers.filter((b:any)=>b.step===3).length,3);assert.ok(p.blockers.every((b:any)=>b.code!=='SHARING_REQUIRED'));
  await c.request(`/applications/${id}/submit`,{key:randomUUID(),scopeHash:p.scopeHash,version:d.app.row_version},{status:409});
  assert.deepEqual(counts(id),{snapshots:0,events:0,deliveries:0,sharingConsents:0});
 });
 d=await completeDocs(d);
 await check('REVIEW-API-02_EXACT_DOCUMENT_PREFLIGHT_NO_CONSENT_OR_WRITE',async()=>{
  const before=counts(id),a=await pre(id),b=await pre(id);assert.equal(a.ready,true);assert.equal(a.documents.length,3);assert.deepEqual(b,a);assert.deepEqual(counts(id),before);
 });
 await check('REVIEW-API-03_AUTH_CSRF_TENANT_SCOPE_DENIAL',async()=>{
  const p=await pre(id),body={key:randomUUID(),scopeHash:p.scopeHash,version:d.app.row_version};
  await new Client().request(`/applications/${id}/submit`,body,{status:401});
  await other.request(`/applications/${id}/preflight`,undefined,{status:404});await other.request(`/applications/${id}/submit`,body,{status:404});
  await c.request(`/applications/${id}/submit`,body,{status:403,headers:{'X-CSRF-Token':'wrong'}});
  await c.request(`/applications/${id}/submit`,body,{status:403,headers:{Origin:'https://untrusted.invalid'}});
  assert.equal(counts(id).snapshots,0);
 });
 await check('REVIEW-API-04_STALE_VERSION_AND_EVIDENCE_DENIED',async()=>{
  const p=await pre(id);await c.request(`/applications/${id}/submit`,{key:randomUUID(),scopeHash:'a'.repeat(64),version:d.app.row_version},{status:409});
  await c.request(`/applications/${id}/submit`,{key:randomUUID(),scopeHash:p.scopeHash,version:d.app.row_version-1},{status:409});
  assert.equal(counts(id).snapshots,0);
 });
 await check('REVIEW-API-05_CONCURRENT_SUBMISSION_ONE_SNAPSHOT_TWO_DELIVERIES',async()=>{
  const p=await pre(id),body={key:randomUUID(),scopeHash:p.scopeHash,version:d.app.row_version};
  const replies=await Promise.all([c.request(`/applications/${id}/submit`,body),c.request(`/applications/${id}/submit`,body)]);
  assert.equal(replies[0].snapshot,replies[1].snapshot);assert.equal(replies[0].reference,d.app.dm_reference);
  const reviewed=d;
  for(const receipt of replies){assert.equal(receipt.applicationId,id);assert.equal(receipt.status,'SUBMITTED');assert.ok(Number.isFinite(Date.parse(receipt.submittedAt)));assert.equal(receipt.applicationVersion,Number(reviewed.app.row_version)+1);assert.deepEqual(receipt.deliveries.map((s:any)=>s.target),['BANK','CRM']);}
  const created=replies.find((r:any)=>!r.repeated);assert.ok(created);assert.ok(created.deliveries.every((s:any)=>s.state==='QUEUED'&&s.attempt_count===0&&s.receipt_reference===null));assert.equal(replies.filter((r:any)=>r.repeated).length,1);
  d=await waitFor(id,x=>x.deliveries.length===2&&x.deliveries.every((s:any)=>s.state==='SIMULATED_SENT'));
  assert.deepEqual(counts(id),{snapshots:1,events:1,deliveries:2,sharingConsents:0});
  const snap=JSON.parse(sql(`select json_build_object('schema',schema_version,'author',created_by,'dealerConsent',dealer_consent_id,'bankConsent',bank_consent_id) from application_submission_snapshots where application_id='${id}'`));
  assert.equal(snap.schema,'phase1-v3');assert.ok(snap.author);assert.equal(snap.dealerConsent,null);assert.equal(snap.bankConsent,null);
  assert.ok(d.deliveries.every((s:any)=>s.attempt_count===1));assert.equal(d.snapshot.documents.length,3);
  const replay=await c.request(`/applications/${id}/submit`,body);assert.equal(replay.repeated,true);assert.equal(replay.snapshot,d.snapshot.id);assert.ok(replay.deliveries.every((s:any)=>s.state==='SIMULATED_SENT'&&s.receipt_reference&&s.attempt_count===1));assert.deepEqual(counts(id),{snapshots:1,events:1,deliveries:2,sharingConsents:0});
  assert.equal(d.customer.id,reviewed.customer.id);assert.equal(d.quote.id,reviewed.quote.id);assert.equal(d.selection.id,reviewed.selection.id);assert.equal(d.app.step,5);assert.equal(d.snapshot.summary.loan.principal,reviewed.app.requested_loan);assert.equal(d.snapshot.summary.loan.tenure,reviewed.app.tenure);assert.equal(d.snapshot.summary.vehicle.id,reviewed.quote.id);
  assert.deepEqual(d.snapshot.documents.map((x:any)=>({id:x.versionId,hash:x.sha256})).sort((a:any,b:any)=>a.id.localeCompare(b.id)),reviewed.documents.map((x:any)=>({id:x.id,hash:x.sha256})).sort((a:any,b:any)=>a.id.localeCompare(b.id)));
  await other.request(`/applications/${id}/submit`,body,{status:404});await new Client().request(`/applications/${id}/submit`,body,{status:401});
  await c.request(`/applications/${id}/quotes`,{priceId:city.id},{status:409});
  return {application:id,reference:d.app.dm_reference,snapshot:d.snapshot.id,deliveries:d.deliveries.map((x:any)=>({target:x.target,state:x.state,attempts:x.attempt_count}))};
 });
 await check('REVIEW-API-06_WITHDRAWAL_BLOCKS_UNSENT_PRESERVES_SUCCESS',async()=>{
  let x=await completeDocs(await prepare('SC05'));await send(x);
  x=await waitFor(x.app.id,x=>x.deliveries.some((s:any)=>s.target==='CRM'&&s.state==='RETRY_WAIT')&&x.deliveries.some((s:any)=>s.target==='BANK'&&s.state==='SIMULATED_SENT'));
  await c.request(`/applications/${x.app.id}/withdraw`,{});
  x=await waitFor(x.app.id,x=>x.deliveries.some((s:any)=>s.target==='CRM'&&s.state==='BLOCKED'));
  assert.equal(x.deliveries.find((s:any)=>s.target==='BANK').attempt_count,1);assert.equal(x.deliveries.find((s:any)=>s.target==='BANK').state,'SIMULATED_SENT');assert.equal(x.deliveries.find((s:any)=>s.target==='CRM').attempt_count,1);
  return {application:x.app.id,reference:x.app.dm_reference};
 });
 for(const scenario of ['SC05','SC05B','SC06'])await check('REVIEW-API-07_RECOVERY_'+scenario,async()=>{
  let x=await completeDocs(await prepare(scenario));await send(x);let peerBefore:any;
  if(scenario!=='SC06'){
   x=await waitFor(x.app.id,x=>x.deliveries.some((s:any)=>s.state==='RETRY_WAIT')&&x.deliveries.some((s:any)=>s.state==='SIMULATED_SENT'));
   const failed=x.deliveries.find((s:any)=>s.state==='RETRY_WAIT');peerBefore=x.deliveries.find((s:any)=>s.state==='SIMULATED_SENT');
   const retry=await c.request(`/deliveries/${failed.id}/retry`,{});assert.equal(new Date(retry.retryAt).toISOString(),new Date(failed.next_retry_at).toISOString());
   await c.request(`/deliveries/${peerBefore.id}/retry`,{},{status:400});
  }
  x=await waitFor(x.app.id,x=>x.deliveries.length===2&&x.deliveries.every((s:any)=>s.state==='SIMULATED_SENT'));
  if(peerBefore){const peerAfter=x.deliveries.find((s:any)=>s.id===peerBefore.id);for(const field of ['id','state','attempt_count','receipt_reference','payload_hash'])assert.equal(peerAfter[field],peerBefore[field]);}
  const crm=x.deliveries.find((s:any)=>s.target==='CRM'),bank=x.deliveries.find((s:any)=>s.target==='BANK');
  assert.equal(crm.attempt_count,scenario==='SC05'?3:1);assert.equal(bank.attempt_count,scenario==='SC05B'?3:1);
  if(scenario==='SC06')assert.ok(bank.attempts.some((s:any)=>s.transport_outcome==='UNKNOWN_RECEIPT'));
  assert.equal(counts(x.app.id).sharingConsents,0);
  return {application:x.app.id,reference:x.app.dm_reference,crmAttempts:crm.attempt_count,bankAttempts:bank.attempt_count};
 });
 await check('REVIEW-API-08_LEGACY_SNAPSHOTS_UNCHANGED',async()=>assert.equal(sql("select md5(coalesce(string_agg(to_jsonb(s)::text,'' order by id),'')) from application_submission_snapshots s where schema_version <> 'phase1-v3'"),legacy));
}catch(e){console.error((e as Error).message);process.exitCode=1;}finally{
 await c.request('/session/logout',{}).catch(()=>{});await other.request('/session/logout',{}).catch(()=>{});
 writeFileSync(root+'/results.json',JSON.stringify({at:new Date().toISOString(),mode:'DEMO/LOCAL_SIMULATOR',dataset:'PHASE1/v1',results},null,2));
}
