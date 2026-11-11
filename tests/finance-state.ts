import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {mkdirSync,writeFileSync} from 'node:fs';
import {client as c,Client,completeDocs,approveAndSubmit} from './integration.js';
import {saveLookup} from './lookup-save-helper.js';
import {financeContext} from '../web/app/finance-inputs.js';

const root=process.env.DM_TEST_EVIDENCE_DIR||'test-results/finance-state-20261110/api';
mkdirSync(root,{recursive:true});
const results:any[]=[],other=new Client();
const sql=(q:string)=>execFileSync('docker',['compose','exec','-T','postgres','psql','-U','postgres','-d','drivematch','-At','-v','ON_ERROR_STOP=1','-c',q],{encoding:'utf8',windowsHide:true}).trim();
const rows=(q:string)=>JSON.parse(sql(`select coalesce(json_agg(x),'[]') from (${q}) x`));
const get=(id:string)=>c.request('/applications/'+id);
const inputs={principal:'650000.00',downPayment:'170000.00',tenure:60};
const payload=(d:any,values=inputs)=>({...values,context:financeContext(d),version:d.app.row_version});
const artifacts=(id:string)=>rows(`select (select count(*) from finance_applications) as applications,(select count(*) from customers) as customers,(select last_value from dm_reference_sequence) as sequence,(select count(*) from documents where application_id='${id}') as documents,(select count(*) from outbound_events where application_id='${id}') as events,(select count(*) from application_submission_snapshots where application_id='${id}') as snapshots`);
const history=(id:string)=>rows(`select * from application_status_history where application_id='${id}' order by id`);
const selectionRows=(id:string)=>rows(`select * from application_offer_selections where application_id='${id}' order by id`);
async function check(id:string,fn:()=>Promise<void>){try{await fn();results.push({id,status:'PASS'});console.log('PASS '+id);}catch(e){results.push({id,status:'FAIL',message:(e as Error).message});throw e;}}
async function originals(d:any){const files=[];for(const doc of d.documents){const bytes=await c.request(`/documents/${doc.id}/original`,undefined,{bytes:true});assert.equal(createHash('sha256').update(bytes).digest('hex'),doc.sha256);files.push({id:doc.id,version:doc.version,sha256:doc.sha256,review:doc.review,match:doc.match});}return files;}

try{
 await c.login();await other.login(true);
 const id=(await saveLookup(c,'0000000001')).id,price=(await c.request('/catalogue')).prices.find((p:any)=>p.model==='City');
 await c.request(`/applications/${id}/quotes`,{priceId:price.id});let d=await get(id);
 const identity={customer:d.customer.id,profile:d.financialProfile.id,quote:d.quote.id};
 await check('FINSTATE01_COMPARISON_SAVES_ONLY_FINANCE_ON_EXISTING_PURCHASE',async()=>{
  const counts=artifacts(id),beforeHistory=history(id),body=payload(d);
  const [a,b]=await Promise.all([c.request(`/applications/${id}/evaluations`,body),c.request(`/applications/${id}/evaluations`,body)]);
  assert.equal(a.checkId,b.checkId);d=await get(id);assert.equal(d.app.dm_reference,null);assert.equal(d.selection,undefined);
  assert.deepEqual(artifacts(id),counts);assert.deepEqual(history(id),beforeHistory);assert.equal(d.check.vehicle_quote_id,identity.quote);assert.equal(d.check.financial_profile_id,identity.profile);assert.equal(d.app.customer_id,identity.customer);
  assert.equal(sql(`select count(*) from eligibility_checks where application_id='${id}'`),'1');
  assert.equal(d.app.requested_loan,inputs.principal);assert.equal(d.app.down_payment,inputs.downPayment);assert.equal(d.app.tenure,inputs.tenure);
 });
 await check('FINSTATE02_EXPLICIT_CONCURRENT_SELECTION_AND_COMPARISON_RETRY_ARE_IDEMPOTENT',async()=>{
  const r=d.results[0],body={resultId:r.id,version:d.app.row_version},oldSequence=Number(sql('select last_value from dm_reference_sequence'));
  const replies=await Promise.all([c.request(`/applications/${id}/selection`,body),c.request(`/applications/${id}/selection`,body)]);
  assert.equal(replies[0].reference,replies[1].reference);d=await get(id);assert.match(d.app.dm_reference,/^DM-\d{4}-\d+$/);assert.equal(Number(sql('select last_value from dm_reference_sequence')),oldSequence+1);
  assert.equal(selectionRows(id).length,1);assert.equal(d.selection.result_id,r.id);assert.equal(d.requirements.length,3);
  const selected=d;await c.request(`/applications/${id}/selection`,body);await c.request(`/applications/${id}/evaluations`,payload(d));
  assert.deepEqual(await get(id),selected);assert.deepEqual(d.deliveries,[]);assert.equal(d.snapshot,null);
 });
 await check('FINSTATE03_RECONFIRMATION_NEVER_RESTAMPS_PRIOR_SELECTION_HISTORY',async()=>{
  const reference=d.app.dm_reference,created=d.app.lead_created_at,events=history(id),first=d.selection.id;
  await c.request(`/applications/${id}/selection`,{resultId:d.results[1].id,version:d.app.row_version});d=await get(id);
  const replaced=selectionRows(id).find((s:any)=>s.id===first);assert.equal(replaced.is_current,false);assert.ok(replaced.superseded_at);
  await c.request(`/applications/${id}/selection`,{resultId:d.results[2].id,version:d.app.row_version});d=await get(id);
  const after=selectionRows(id).find((s:any)=>s.id===first);
  writeFileSync(root+'/history-observation.json',JSON.stringify({application:id,reference,before:replaced,after},null,2));
  assert.deepEqual(after,replaced,'Later confirmations must not change an older selection or its original superseded timestamp.');
  assert.equal(d.app.dm_reference,reference);assert.equal(d.app.lead_created_at,created);assert.equal(d.app.status,'LEAD_CREATED');assert.equal(selectionRows(id).filter((s:any)=>s.is_current).length,1);
  for(const event of events)assert.deepEqual(history(id).find((x:any)=>x.id===event.id),event);
 });
 await check('FINSTATE04_EXPIRY_AND_MATERIAL_EDITS_REQUIRE_EXPLICIT_RECONFIRMATION_WITH_SAME_REFERENCE',async()=>{
  const old=d,counts=artifacts(id),events=history(id);
  // Only this test purchase expires; shared fixture dates and presenter work stay untouched.
  sql(`update eligibility_checks set expires_at=now()-interval '1 second' where id='${old.check.id}' and application_id='${id}'`);
  const resultDigest=sql(`select md5(string_agg(to_jsonb(r)::text,'' order by r.id)) from eligibility_bank_results r where check_id='${old.check.id}'`);
  await c.request(`/applications/${id}/evaluations`,payload(d));d=await get(id);
  assert.notEqual(d.check.id,old.check.id);assert.equal(d.selection,undefined);assert.deepEqual(artifacts(id),counts);assert.deepEqual(history(id),events);
  assert.equal(d.app.dm_reference,old.app.dm_reference);assert.equal(d.app.status,'LEAD_CREATED');assert.equal(d.app.lead_created_at,old.app.lead_created_at);
  const replaced=selectionRows(id).find((s:any)=>s.id===old.selection.id);assert.equal(replaced.result_id,old.selection.result_id);assert.ok(replaced.superseded_at);
  await c.request(`/applications/${id}/selection`,{resultId:old.selection.result_id},{status:400});assert.deepEqual(await get(id),d);
  await c.request(`/applications/${id}/selection`,{resultId:d.results[2].id,version:d.app.row_version});d=await get(id);
  assert.deepEqual(selectionRows(id).find((s:any)=>s.id===replaced.id),replaced);
  assert.equal(sql(`select md5(string_agg(to_jsonb(r)::text,'' order by r.id)) from eligibility_bank_results r where check_id='${old.check.id}'`),resultDigest);
  await c.request(`/applications/${id}/evaluations`,payload(d,{...inputs,tenure:48}));d=await get(id);assert.equal(d.selection,undefined);assert.equal(d.app.tenure,48);assert.equal(d.app.dm_reference,old.app.dm_reference);
  await c.request(`/applications/${id}/selection`,{resultId:d.results[2].id,version:d.app.row_version});d=await get(id);assert.deepEqual(artifacts(id),counts);
 });
 await check('FINSTATE05_SECOND_PURCHASE_AND_ACCESS_BOUNDARIES_STAY_SEPARATE',async()=>{
  const secondId=(await saveLookup(c,'0000000001')).id,before=d,second=await get(secondId);assert.notEqual(secondId,id);assert.equal(second.customer.id,identity.customer);assert.equal(second.app.dm_reference,null);
  await c.request(`/applications/${secondId}/quotes`,{priceId:price.id});const q=await get(secondId);await c.request(`/applications/${secondId}/evaluations`,payload(q));
  assert.deepEqual(await get(id),before);
  await new Client().request(`/applications/${id}/evaluations`,inputs,{status:401});await other.request(`/applications/${id}/evaluations`,inputs,{status:404});await other.request(`/applications/${id}/selection`,{resultId:d.selection.result_id},{status:404});await c.request(`/applications/${id}/evaluations`,payload(d),{status:403,headers:{'X-CSRF-Token':'wrong'}});
  assert.deepEqual(await get(id),before);
 });
 await check('FINSTATE06_CURRENT_COMPARISON_REUSE_PRESERVES_EXACT_DOCUMENTS_AND_SHARING',async()=>{
  d=await completeDocs(d);const pre=await c.request(`/applications/${id}/preflight`);
  for(const purpose of ['DEALER_SHARE','BANK_SHARE'])await c.request(`/applications/${id}/sharing`,{purpose,accept:true,scopeHash:pre.scopeHash});d=await get(id);
  assert.equal((await c.request(`/applications/${id}/preflight`)).ready,true);
  const before=d,files=await originals(d),counts=artifacts(id);await c.request(`/applications/${id}/evaluations`,payload(d,{...inputs,tenure:48}));
  assert.deepEqual(await get(id),before);assert.deepEqual(await originals(await get(id)),files);assert.deepEqual(artifacts(id),counts);
  writeFileSync(root+'/originals-before.json',JSON.stringify({application:id,files},null,2));
 });
 await check('FINSTATE07_SUBMITTED_PURCHASE_CANNOT_BE_CHANGED_BY_AUTOCOMPARE_OR_SELECTION',async()=>{
  d=await approveAndSubmit(d);const before=d,counts=artifacts(id),files=await originals(d),selections=selectionRows(id),events=history(id);
  assert.equal(d.deliveries.length,2);assert.ok(d.deliveries.every((x:any)=>x.state==='SIMULATED_SENT'));
  for(const values of [{...inputs,tenure:48},inputs])await c.request(`/applications/${id}/evaluations`,payload(d,values),{status:409});
  for(const r of d.results)await c.request(`/applications/${id}/selection`,{resultId:r.id,version:d.app.row_version},{status:409});
  await c.request('/session/logout',{});await c.login();d=await get(id);
  assert.deepEqual(d,before);assert.deepEqual(artifacts(id),counts);assert.deepEqual(selectionRows(id),selections);assert.deepEqual(history(id),events);assert.deepEqual(await originals(d),files);
  writeFileSync(root+'/originals-after.json',JSON.stringify({application:id,files},null,2));
  writeFileSync(root+'/saved-purchase.json',JSON.stringify({application:id,reference:d.app.dm_reference,quote:d.quote.id,profile:d.financialProfile.id,check:d.check.id,selection:d.selection.id,snapshot:d.snapshot.id,snapshotHash:d.snapshot.sha256,deliveries:d.deliveries.map((x:any)=>({id:x.id,target:x.target,state:x.state,attempts:x.attempt_count,payloadHash:x.payload_hash}))},null,2));
 });
}catch(e){console.error((e as Error).message);process.exitCode=1;}finally{
 await c.request('/session/logout',{}).catch(()=>{});await other.request('/session/logout',{}).catch(()=>{});
 writeFileSync(root+'/results.json',JSON.stringify({at:new Date().toISOString(),mode:'LOCAL_SIMULATOR',fixtures:'PHASE1/v1; CUSTOMER_LOOKUP/v2; FINANCE_OFFERS/v1',note:'Fresh test purchases only. No external delivery or shared fixture expiry changes.',results},null,2));
}
