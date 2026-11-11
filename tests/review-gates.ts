import assert from 'node:assert/strict';
import {createHash,randomUUID} from 'node:crypto';
import {mkdirSync,writeFileSync} from 'node:fs';
import {client as c,completeDocs} from './integration.js';
import {saveLookup} from './lookup-save-helper.js';
import {setup,get,pre,sql,changeQuote,uploadSample,waitDocument} from './review-gates-helper.js';
const root=process.env.DM_TEST_EVIDENCE_DIR||'test-results/review-gates-20261111/api';
mkdirSync(root,{recursive:true});const results:any[]=[];
async function check(id:string,fn:()=>Promise<any>){try{const evidence=await fn();results.push({id,status:'PASS',evidence});console.log('PASS '+id);}catch(e){results.push({id,status:'FAIL',message:(e as Error).message});throw e;}}
async function deny(id:string,part:RegExp){const d=await get(id),p=await pre(id);assert.equal(p.ready,false);assert.ok(p.blockers.some((b:any)=>part.test(b.message)),JSON.stringify(p));assert.ok(p.blockers.every((b:any)=>b.code!=='SHARING_REQUIRED'));const rejected=await c.request(`/applications/${id}/submit`,{key:randomUUID(),scopeHash:p.scopeHash,version:d.app.row_version},{status:409});assert.ok(rejected.blockers.some((b:any)=>part.test(b.message)));assert.equal((await get(id)).snapshot,null);}
try{
 await c.login();
 await check('RA-API-01_MISSING_QUOTATION_BLOCKS_WITH_LINKED_MESSAGE',async()=>{
  const missing=(await saveLookup(c,'0000000001')).id;await deny(missing,/current vehicle quotation/);
  const p=await pre(missing);assert.ok(p.blockers.some((b:any)=>b.step===1&&b.href===`/applications/${missing}?step=1`));
  const saved=await get(missing);assert.ok(!saved.quote);assert.equal(saved.app.dm_reference,null);assert.equal(saved.app.last_submitted_at,null);assert.deepEqual(saved.deliveries,[]);
  return {application:missing,noReferenceOrDeliveries:true};
 });
 let d=await setup();const id=d.app.id;
 await check('RG-API-01_BOUND_READ_ONLY_PREFLIGHT',async()=>{
  const a=await pre(id),b=await pre(id);assert.equal(a.ready,true);assert.equal(a.applicationId,id);assert.equal(a.applicationVersion,d.app.row_version);assert.ok(Date.parse(a.validUntil)>Date.now());assert.deepEqual(a,b);assert.deepEqual((await get(id)).consents,[]);assert.equal(d.documents.length,3);
 });
 await check('RG-API-02_EXPIRED_QUOTE_AND_EXPIRED_OR_INCOMPLETE_OFFER_BLOCK_FINAL_SUBMIT',async()=>{
  const expires=d.quote.valid_until;
  try{sql(`update application_vehicle_quotes set valid_until=now()-interval '1 second' where id='${d.quote.id}' and application_id='${id}'`);await deny(id,/current vehicle quotation/);}finally{sql(`update application_vehicle_quotes set valid_until='${expires}' where id='${d.quote.id}' and application_id='${id}'`);}
  const result=d.results.find((r:any)=>r.id===d.selection.result_id);
  try{sql(`update eligibility_bank_results set valid_until=now()-interval '1 second' where id='${result.id}'`);await deny(id,/current, complete offer/);}finally{sql(`update eligibility_bank_results set valid_until='${result.valid_until}' where id='${result.id}'`);}
  try{sql(`update eligibility_bank_results set cash_outflow=null where id='${result.id}'`);await deny(id,/current, complete offer/);}finally{sql(`update eligibility_bank_results set cash_outflow='${result.cash_outflow}' where id='${result.id}'`);}
  assert.equal((await pre(id)).ready,true);
 });
 await check('RG-API-03_EARLIER_QUOTATION_DOCUMENTS_REMAIN_BLOCKED',async()=>{
  const old=d;d=await changeQuote(id);await deny(id,/earlier quotation/);assert.equal(d.app.dm_reference,old.app.dm_reference);
  for(const doc of old.documents){const bytes=await c.request(`/documents/${doc.id}/original`,undefined,{bytes:true});assert.equal(createHash('sha256').update(bytes).digest('hex'),doc.sha256);}
  d=await completeDocs(d);assert.equal((await pre(id)).ready,true);assert.equal(d.documents.length,6);
  return {application:id,reference:d.app.dm_reference,oldQuote:old.quote.id,currentQuote:d.quote.id,preservedOriginals:old.documents.map((v:any)=>({id:v.id,sha256:v.sha256}))};
 });
 await check('RG-API-04_SAFE_REPLACEMENT_REQUIRES_ITS_OWN_REVIEW',async()=>{
  const samples=await c.request(`/applications/${id}/samples`,{}),v=await uploadSample(id,samples[0]);
  await deny(id,/Safety check|Confirm exact version/);const doc=await waitDocument(id,v.versionId);await deny(id,/Confirm exact version/);
  const p=await pre(id);assert.ok(!p.documents.some((f:any)=>f.versionId===doc.id));
  await c.request(`/documents/${doc.id}/review`,{fields:Object.fromEntries(doc.fields.map((f:any)=>[f.field_code,f.value])),reason:'Exact replacement original independently checked in Review gate regression.'});assert.equal((await pre(id)).ready,true);
 });
 await check('RG-API-05_ONE_STAFF_ACTION_NO_CUSTOMER_APPROVAL_EVENTS',async()=>{
  const current=await get(id),p=await pre(id);await c.request(`/applications/${id}/submit`,{key:randomUUID(),scopeHash:p.scopeHash,version:current.app.row_version});
  const audit=JSON.parse(sql(`select json_agg(json_build_object('action',action,'actorType',actor_type,'actor',actor_id,'details',after_redacted)) from audit_events where application_id='${id}' and action in ('SUBMISSION_COMMITTED','RECIPIENT_PERMISSION_ACCEPTED','RECIPIENT_PERMISSION_DECLINED')`));
  assert.equal(audit.length,1);assert.equal(audit[0].action,'SUBMISSION_COMMITTED');assert.equal(audit[0].actorType,'STAFF');assert.ok(audit[0].actor);assert.match(JSON.stringify(audit[0].details),/LOCAL_DEMO_STAFF_SUBMISSION/);
  assert.equal((await get(id)).consents.filter((v:any)=>['DEALER_SHARE','BANK_SHARE'].includes(v.purpose)).length,0);return audit;
 });
 await check('RG-API-06_WITHDRAWN_IS_NOT_MISLABELLED_SHARING_REQUIRED',async()=>{
  const x=await setup(false);await c.request(`/applications/${x.app.id}/withdraw`,{});const p=await pre(x.app.id);assert.ok(p.blockers.some((b:any)=>b.code==='PURCHASE_WITHDRAWN'));assert.ok(p.blockers.every((b:any)=>b.code!=='SHARING_REQUIRED'));assert.equal(p.ready,false);
 });
 await check('RG-API-07_WRONG_PURCHASE_ORIGINAL_CANNOT_PASS',async()=>{
  const source=await setup(false),target=await setup(false),samples=await c.request(`/applications/${source.app.id}/samples`,{});
  const v=await uploadSample(target.app.id,samples[0]),doc=await waitDocument(target.app.id,v.versionId);await deny(target.app.id,/another purchase/);
  const response=await c.request(`/documents/${doc.id}/review`,{fields:{reference:target.app.dm_reference,customer:target.customer.code,amount:doc.code==='TOKEN'?'10000.00':target.app.requested_loan,date:new Date().toISOString().slice(0,10)},reason:'Test wrong-purchase original cannot be repaired by typing a different reference.'});
  assert.equal(response.decision,'CRITICAL_MISMATCH');await deny(target.app.id,/another purchase/);
 });
}catch(e){console.error((e as Error).message);process.exitCode=1;}finally{await c.request('/session/logout',{}).catch(()=>{});writeFileSync(root+'/results.json',JSON.stringify({at:new Date().toISOString(),dataset:'PHASE1/v1',environment:'DEMO/LOCAL_SIMULATOR localhost:7180',results},null,2));}
