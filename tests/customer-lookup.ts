import {saveLookup} from './lookup-save-helper.js';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {writeFileSync,mkdirSync,readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {client,Client,completeDocs,approveAndSubmit} from './integration.js';

const evidence:any[]=[],root=process.env.DM_TEST_EVIDENCE_DIR||'test-results/customer-lookup-race-20261105';
const origin='http://localhost:7180';
const seedCount=['seeds/customer-lookup-v1.json','seeds/customer-lookup-v2.json'].reduce((sum,p)=>sum+JSON.parse(readFileSync(p,'utf8')).customers.length,0);
const get=(id:string)=>client.request('/applications/'+id);
const lookup=(identifier:string,key=randomUUID())=>saveLookup(client,identifier,undefined,undefined,key);
const sql=(query:string)=>execFileSync('docker',['compose','exec','-T','postgres','psql','-U','postgres','-d','drivematch','-At','-v','ON_ERROR_STOP=1','-c',query],{encoding:'utf8',windowsHide:true}).trim();
async function check(id:string,name:string,run:()=>Promise<any>){const started=Date.now();try{const result=await run();evidence.push({id,name,status:'PASS',durationMs:Date.now()-started,result});console.log('PASS '+id+' '+name);}catch(e){evidence.push({id,name,status:'FAIL',message:(e as Error).message});throw e;}}
async function main(){
 await client.login();const masters=await client.request('/masters');let first:any;
 await check('LOOKUP01','Mobile / Aadhaar / PAN retrieve one customer, with separate purchases',async()=>{
  assert.equal(masters.lookupExamples.length,seedCount);
  const records=[];for(const value of ['+91 (00000)-00001','0000\u00a00000\u20110001',' demoa0001a ']){const created=await lookup(value);const d=await get(created.id);assert.equal(d.customer.name,'Asha');assert.equal(d.customerReady,true);assert.equal(d.customerLookup.source,'SIMULATED_DATABASE');assert.ok(d.financialProfile);assert.equal(d.verifications.length,0);assert.equal(d.consents.length,0);records.push(d);}
  assert.equal(new Set(records.map(x=>x.customer.id)).size,1);assert.equal(new Set(records.map(x=>x.financialProfile.id)).size,1);assert.equal(new Set(records.map(x=>x.app.id)).size,3);first=records[0];return {applications:records.map(x=>x.app.id),customer:first.customer.id};
 });
 await check('LOOKUP02','Concurrent response-loss retry creates exactly one draft and proof',async()=>{
  const key=randomUUID(),preview=await client.request('/customer-lookups',{identifier:'0000000002'}),body={selection:preview.selection,key},results=await Promise.all([client.request('/customer-lookups/continue',body),client.request('/customer-lookups/continue',body)]);assert.equal(results[0].id,results[1].id);
  assert.equal(sql(`select count(*) from finance_applications where draft_operation_key='${key}'`),'1');assert.equal(sql(`select count(*) from application_customer_lookups where application_id='${results[0].id}'`),'1');
  const other=await client.request('/customer-lookups',{identifier:'0000000003'});await client.request('/customer-lookups/continue',{selection:other.selection,key},{status:400});return {application:results[0].id};
 });
 await check('LOOKUP03','Unknown/malformed lookup does not save records or echo the submitted identifier',async()=>{
  for(const [identifier,status] of [['0000000099',404],['no-such-person',400],['00000/00001',400],['DEMOA 0001A',400]] as const){const key=randomUUID();const error=await client.request('/customer-lookups',{identifier,key},{status});assert.ok(!JSON.stringify(error).includes(identifier));assert.equal(sql(`select count(*) from finance_applications where draft_operation_key='${key}'`),'0');}
  await client.request('/customer-lookups',{identifier:1,key:randomUUID()},{status:400});
  assert.equal(sql("select count(*) from audit_events where after_redacted::text like '%0000000099%'"),'0');
 });
 await check('LOOKUP04','Session, CSRF and tenant/branch payload cannot grant access',async()=>{
  await new Client().request('/customer-lookups',{identifier:'0000000001',key:randomUUID()},{status:401});
  await client.request('/customer-lookups',{identifier:'0000000001',key:randomUUID()},{headers:{'X-CSRF-Token':'invalid'},status:403});
  await client.request('/customer-lookups',{identifier:'0000000001',key:randomUUID(),branchId:randomUUID(),tenantId:randomUUID()},{status:400});
  const other=new Client();await other.login(true);await other.request('/applications/'+first.app.id,undefined,{status:404});await other.request(`/applications/${first.app.id}/customer-lookup`,{identifier:'0000000001'},{status:404});
  const separate=await saveLookup(other,'0000000001');const d=await other.request('/applications/'+separate.id);assert.notEqual(d.customer.id,first.customer.id);await other.request('/session/logout',{});
 });
 await check('LOOKUP05','Older unfinished draft is repaired only for its existing customer; stale version rejected',async()=>{
  const draft=await client.request('/applications',{scenarioId:masters.scenarios.find((x:any)=>x.scenario_code==='SC03').id});let d=await get(draft.id);assert.equal(d.customerReady,false);
  await client.request(`/applications/${d.app.id}/actions/quote`,{priceId:masters.prices[0].id},{status:400});
  await client.request(`/applications/${d.app.id}/customer-lookup`,{identifier:'0000000001',version:d.app.row_version},{status:400});
  await client.request(`/applications/${d.app.id}/customer-lookup`,{identifier:'0000000003',version:d.app.row_version+1},{status:409});
  await saveLookup(client,'0000000003',d.app.id,d.app.row_version);const current=await get(d.app.id);assert.equal(current.customer.id,d.customer.id);assert.equal(current.customerReady,true);assert.equal(current.consents.length,0);
  // Profile edits remain versioned and are not replaced by another retrieval.
  const body={net_income:'81000.00',other_income:'',total_existing_emi:'10000.00',other_obligations:'2000.00',address:'Synthetic test residence',city:'Test City',state:'Test State',employment_type:'SALARIED',employer:'Test Employer',occupation:'Test occupation',reason:'Lookup regression declared correction'};
  await client.request(`/applications/${d.app.id}/actions/profile`,body);await client.request(`/applications/${d.app.id}/customer-lookup`,{identifier:'DEMOA0003A'});d=await get(d.app.id);assert.equal(d.financialProfile.version,2);assert.equal(d.financialProfile.net_income,'81000.00');assert.equal(d.financialProfile.other_income,null);assert.equal(d.profileHistory.length,2);
  return {application:d.app.id};
 });
 await check('LOOKUP06','Existing profile refusal and submitted purchase remain protected',async()=>{
  const draft=await client.request('/applications',{scenarioId:masters.scenarios[0].id});await client.request(`/applications/${draft.id}/actions/profile-consent`,{accept:false});await client.request(`/applications/${draft.id}/customer-lookup`,{identifier:'0000000001'},{status:409});assert.equal((await get(draft.id)).customerReady,false);
 });
 await check('LOOKUP07','Lookup journey reaches exact document review, separate permission and two deliveries',async()=>{
  const id=first.app.id;await client.request(`/applications/${id}/actions/quote`,{priceId:masters.prices.find((x:any)=>x.ex_showroom==='700000.00')?.id || masters.prices[0].id});
  await client.request(`/applications/${id}/actions/evaluate`,{principal:'650000.00',downPayment:'170000.00',tenure:60});let d=await get(id);assert.equal(d.results.filter((x:any)=>x.outcome==='INDICATIVE_MATCH').length,2);
  await client.request(`/applications/${id}/actions/select`,{resultId:d.results.find((x:any)=>x.outcome==='INDICATIVE_MATCH').id});d=await completeDocs(await get(id));const pre=await client.request(`/applications/${id}/preflight`);assert.ok(pre.blockers.every((x:any)=>x.code==='SHARING_REQUIRED'));assert.equal(pre.blockers.length,2);
  await client.request(`/applications/${id}/submit`,{key:randomUUID(),scopeHash:pre.scopeHash},{status:409});d=await approveAndSubmit(d);assert.equal(d.deliveries.length,2);assert.ok(d.deliveries.every((x:any)=>x.state==='SIMULATED_SENT'&&x.attempt_count===1));assert.equal(d.snapshot.documents.length,3);
  await client.request(`/applications/${id}/customer-lookup`,{identifier:'0000000001'},{status:409});assert.equal((await get(id)).snapshot.sha256,d.snapshot.sha256);
  return {application:id,reference:d.app.dm_reference,snapshot:d.snapshot.sha256};
 });
 await check('LOOKUP08','Additive mappings retain RLS, private responses and idempotent seed ledger',async()=>{
  assert.equal(sql("select count(*) from pg_class where relname in ('application_customer_lookups','simulation_customer_identifiers') and relrowsecurity and relforcerowsecurity"),'2');
  assert.equal(sql("select count(*) from simulation_customer_identifiers"),String(seedCount*3*2));assert.equal(sql("select count(*) from seed_installations where code='CUSTOMER_LOOKUP' and version=1"),'2');
  assert.equal(sql("select has_table_privilege('drivematch_runtime','simulation_customer_identifiers','UPDATE')"),'f');
  const r=await fetch(origin+'/api/v1/applications/'+first.app.id,{headers:{Cookie:client.cookie}});assert.match(r.headers.get('cache-control')||'',/no-store/);
 });
 await client.request('/session/logout',{});
}
main().catch(e=>{console.error((e as Error).message);process.exitCode=1;}).finally(()=>{mkdirSync(root,{recursive:true});writeFileSync(root+'/lookup-api.json',JSON.stringify({at:new Date().toISOString(),origin,dataset:'PHASE1/v1 + CUSTOMER_LOOKUP/v1',migration:'001–010',command:'npx tsx tests/customer-lookup.ts',evidence},null,2));});
