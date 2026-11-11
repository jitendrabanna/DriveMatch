import assert from 'node:assert/strict';
import {randomUUID,createHmac} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {Client,completeDocs,approveAndSubmit,client} from './integration.js';
import {saveLookup} from './lookup-save-helper.js';
const root=process.env.DM_TEST_EVIDENCE_DIR||'test-results/customer-state-20261105',evidence:any[]=[];
const sql=(query:string)=>execFileSync('docker',['compose','exec','-T','postgres','psql','-U','postgres','-d','drivematch','-At','-v','ON_ERROR_STOP=1','-c',query],{encoding:'utf8',windowsHide:true}).trim();
const counts=()=>sql("select json_build_array((select count(*) from customers),(select count(*) from customer_financial_profiles),(select count(*) from finance_applications),(select count(*) from application_customer_lookups),(select count(*) from customer_draft_commits),(select count(*) from audit_events),(select count(*) from outbound_events),(select count(*) from outbound_submissions),(select last_value from dm_reference_sequence))");
const preview=(identifier:string,id?:string,version?:number)=>client.request(id?`/applications/${id}/customer-lookup`:'/customer-lookups',{identifier,...(version?{version}:{})});
const save=(p:any,key=randomUUID(),id?:string,options?:any)=>client.request((id?`/applications/${id}/customer-lookup`:'/customer-lookups')+'/continue',{selection:p.selection,key},options);
async function check(id:string,name:string,run:()=>Promise<unknown>){const start=Date.now();try{const result=await run();evidence.push({id,name,status:'PASS',durationMs:Date.now()-start,result});console.log('PASS '+id+' '+name);}catch(e){evidence.push({id,name,status:'FAIL',message:(e as Error).message});throw e;}}
async function main(){
 await client.login();const masters=await client.request('/masters');let first:any;
 await check('STATE01','Read-only lookup across all three identifiers preserves every business count and reference sequence',async()=>{
  const before=counts(),results=[];for(const identifier of ['0000000001','000000000001','demoa0001a','0000000001']){const p=await preview(identifier);assert.equal(p.id,undefined);assert.equal(p.app,undefined);assert.equal(p.customer.name,'Asha');results.push(p);}
  assert.equal(new Set(results.map(p=>p.sourceProfileId)).size,1);assert.deepEqual(results[0].financialProfile,results[2].financialProfile);assert.equal(counts(),before);return {before,after:counts()};
 });
 await check('STATE02','Concurrent Continue and response-loss retry commit one draft without allocating final reference or outbound',async()=>{
  const p=await preview('0000000001'),key=randomUUID(),saved=await Promise.all([save(p,key),save(p,key),save(p,key)]);assert.equal(new Set(saved.map(x=>x.id)).size,1);
  first=await client.request('/applications/'+saved[0].id);assert.equal(first.app.dm_reference,null);assert.equal(first.app.step,1);assert.equal(first.customerReady,true);assert.deepEqual(first.deliveries,[]);assert.deepEqual(first.consents,[]);assert.deepEqual(first.verifications,[]);
  assert.equal(sql(`select count(*) from finance_applications where draft_operation_key='${key}'`),'1');assert.equal(sql(`select count(*) from customer_draft_commits where operation_key='${key}'`),'1');
  assert.equal((await save(p,key)).id,first.app.id);return {application:first.app.id,draft:first.app.draft_reference};
 });
 await check('STATE03','Two intentional purchases share customer/profile but have distinct internal drafts',async()=>{
  const second=await saveLookup(client,'DEMOA0001A');const d=await client.request('/applications/'+second.id);assert.notEqual(d.app.id,first.app.id);assert.equal(d.customer.id,first.customer.id);assert.equal(d.financialProfile.id,first.financialProfile.id);assert.equal(d.app.dm_reference,null);
 });
 await check('STATE04','Resumed lookup is read-only; Continue preserves quote and updates identifier choice only on save',async()=>{
  const id=first.app.id;await client.request(`/applications/${id}/actions/quote`,{priceId:masters.prices.find((x:any)=>x.ex_showroom==='700000.00')?.id||masters.prices[0].id});let d=await client.request('/applications/'+id);const before=counts(),p=await preview('DEMOA0001A',id,d.app.row_version);
  assert.equal(counts(),before);assert.equal((await client.request('/applications/'+id)).savedSelection.identifier,'0000000001');const result=await save(p,randomUUID(),id);assert.equal(result.id,id);const after=await client.request('/applications/'+id);assert.equal(after.savedSelection.identifier,'DEMOA0001A');assert.deepEqual(after.quote,d.quote);assert.deepEqual(after.financialProfile,d.financialProfile);assert.equal(after.app.dm_reference,null);first=after;
 });
 await check('STATE05','Wrong customer, stale application version and tampered selection do not mutate work',async()=>{
  const before=counts();await client.request(`/applications/${first.app.id}/customer-lookup`,{identifier:'0000000005'},{status:400});await client.request(`/applications/${first.app.id}/customer-lookup`,{identifier:'0000000001',version:first.app.row_version+1},{status:409});
  const p=await preview('0000000001');await save({...p,selection:p.selection+'x'},randomUUID(),undefined,{status:400});assert.equal(counts(),before);
 });
 await check('STATE06','New-profile preview creates no canonical customer; concurrent purchases serialize first persistence',async()=>{
  // Use the boundary tenant's unclaimed canonical source, or an existing source if
  // already exercised. No customer/source is deleted to manufacture a clean state.
  const other=new Client();await other.login(true);const before=counts(),p=await other.request('/customer-lookups',{identifier:'0000000010'});assert.equal(counts(),before);
  const saved=await Promise.all([other.request('/customer-lookups/continue',{selection:p.selection,key:randomUUID()}),other.request('/customer-lookups/continue',{selection:p.selection,key:randomUUID()})]);
  const a=await other.request('/applications/'+saved[0].id),b=await other.request('/applications/'+saved[1].id);assert.equal(a.customer.id,b.customer.id);assert.equal(a.financialProfile.id,b.financialProfile.id);assert.notEqual(a.app.id,b.app.id);await other.request('/session/logout',{});
 });
 await check('STATE07','Expired selection and cross-session/cross-tenant/CSRF saves fail before writes',async()=>{
  const p=await preview('0000000001');const [body]=p.selection.split('.'),payload=JSON.parse(Buffer.from(body,'base64url').toString());payload.expires=Date.now()-1000;
  const cfg=JSON.parse(readFileSync('.local/bootstrap.json','utf8')),expired=Buffer.from(JSON.stringify(payload)).toString('base64url');
  const selection=expired+'.'+createHmac('sha256',cfg.key).update('customer-selection-v1:'+expired).digest('hex'),before=counts();
  await save({selection},randomUUID(),undefined,{status:400});await save(p,randomUUID(),undefined,{headers:{'X-CSRF-Token':'bad'},status:403});await new Client().request('/customer-lookups/continue',{selection:p.selection,key:randomUUID()},{status:401});
  const other=new Client();await other.login(true);await other.request('/customer-lookups/continue',{selection:p.selection,key:randomUUID()},{status:400});await other.request(`/applications/${first.app.id}/customer-lookup`,{identifier:'0000000001'},{status:404});await other.request('/session/logout',{});
  // Login/logout audit is expected; verify save receipts/apps did not change.
  assert.equal(JSON.parse(counts())[4],JSON.parse(before)[4]);assert.equal(JSON.parse(counts())[2],JSON.parse(before)[2]);
 });
 await check('STATE08','Changed financial profile invalidates preview and preserves source / existing draft data',async()=>{
  const draft=await client.request('/applications',{scenarioId:masters.scenarios[0].id});await saveLookup(client,'0000000001',draft.id);let d=await client.request('/applications/'+draft.id);const p=await preview('0000000001',draft.id,d.app.row_version);
  await client.request(`/applications/${draft.id}/actions/profile`,{net_income:'81234.56',other_income:'',total_existing_emi:'10000.00',other_obligations:'2000.00',address:'State test residence',city:'Test City',state:'Test State',employment_type:'SALARIED',employer:'Test Employer',occupation:'Test occupation',reason:'Isolated state version regression'});
  await save(p,randomUUID(),draft.id,{status:409});d=await client.request('/applications/'+draft.id);assert.equal(d.financialProfile.net_income,'81234.56');assert.equal(d.financialProfile.other_income,null);const fresh=await preview('000000000001',draft.id);await save(fresh,randomUUID(),draft.id);const final=await client.request('/applications/'+draft.id);assert.equal(final.financialProfile.id,d.financialProfile.id);assert.equal(final.profileHistory.length,2);
 });
 await check('STATE09','Final reference allocation, documents, permissions and exactly two independent deliveries remain intact',async()=>{
  const id=first.app.id;await client.request(`/applications/${id}/actions/evaluate`,{principal:'650000.00',downPayment:'170000.00',tenure:60});let d=await client.request('/applications/'+id);assert.equal(d.app.dm_reference,null);const selected=d.results.find((r:any)=>r.outcome==='INDICATIVE_MATCH');await client.request(`/applications/${id}/actions/select`,{resultId:selected.id});d=await client.request('/applications/'+id);assert.match(d.app.dm_reference,/^DM-\d{4}-\d+$/);const ref=d.app.dm_reference;
  d=await completeDocs(d);d=await approveAndSubmit(d);assert.equal(d.app.dm_reference,ref);assert.equal(d.deliveries.length,2);assert.ok(d.deliveries.every((x:any)=>x.state==='SIMULATED_SENT'&&x.attempt_count===1));
  await client.request(`/applications/${id}/customer-lookup`,{identifier:'0000000001'},{status:409});const reopened=await client.request('/applications/'+id);assert.equal(reopened.snapshot.sha256,d.snapshot.sha256);assert.equal(reopened.savedSelection.identifier,'DEMOA0001A');return {application:id,reference:ref,snapshot:d.snapshot.sha256,documents:d.snapshot.documents};
 });
 await check('STATE10','Save receipts have tenant RLS and cannot be modified by runtime',async()=>{
  assert.equal(sql("select count(*) from pg_class where relname='customer_draft_commits' and relrowsecurity and relforcerowsecurity"),'1');assert.equal(sql("select has_table_privilege('drivematch_runtime','customer_draft_commits','UPDATE')"),'f');
 });
 await client.request('/session/logout',{});
}
main().catch(e=>{console.error((e as Error).message);process.exitCode=1;}).finally(()=>{mkdirSync(root,{recursive:true});writeFileSync(root+'/state-api.json',JSON.stringify({at:new Date().toISOString(),command:'npx tsx tests/customer-state.ts',origin:'http://localhost:7180',dataset:'PHASE1/v1 + CUSTOMER_LOOKUP/v1',migrations:'001–010',evidence},null,2));});
