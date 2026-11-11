import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {Client} from './integration.js';
const root=process.env.DM_TEST_EVIDENCE_DIR||'test-results/presenter-seed-20261105',evidence:any[]=[],client=new Client();
const previous=JSON.parse(readFileSync('seeds/customer-lookup-v1.json','utf8')),added=JSON.parse(readFileSync('seeds/customer-lookup-v2.json','utf8')),all=[...previous.customers,...added.customers];
const sql=(query:string)=>execFileSync('docker',['compose','exec','-T','postgres','psql','-U','postgres','-d','drivematch','-At','-v','ON_ERROR_STOP=1','-c',query],{encoding:'utf8',windowsHide:true}).trim();
const counts=()=>sql("select json_build_array((select count(*) from customers),(select count(*) from finance_applications),(select count(*) from customer_financial_profiles),(select count(*) from application_customer_lookups),(select count(*) from customer_draft_commits),(select count(*) from outbound_events),(select count(*) from outbound_submissions),(select last_value from dm_reference_sequence))");
async function check(id:string,name:string,fn:()=>Promise<unknown>){try{const result=await fn();evidence.push({id,name,status:'PASS',result});console.log('PASS '+id+' '+name);}catch(e){evidence.push({id,name,status:'FAIL',reason:(e as Error).message});throw e;}}
async function main(){
 await client.login();let previews:any[]=[];
 await check('SEED01','Fifteen authorized customers have three distinct identifiers each, all stored in PostgreSQL',async()=>{
  const masters=await client.request('/masters');assert.equal(masters.lookupExamples.length,all.length);
  assert.equal(sql('select count(*) from simulation_customer_identifiers'),String(all.length*3*2));
  assert.equal(sql("select count(*) from seed_installations where code='CUSTOMER_LOOKUP' and version in (1,2)"),'4');
  assert.equal(sql("select count(*) from (select tenant_id,branch_id,profile_id,count(*) n,count(distinct identifier_type) kinds from simulation_customer_identifiers where active group by tenant_id,branch_id,profile_id) x where n<>3 or kinds<>3"),'0');
  return {customersPerWorkspace:all.length,identifiersPerWorkspace:all.length*3};
 });
 await check('SEED02','All 45 identifier lookups return their matching source/profile without writing business state',async()=>{
  const before=counts(),sources=new Set(),financial=new Set();
  for(const sample of all){
   const views=[];for(const identifier of [sample.mobile,sample.aadhaar,sample.pan.toLowerCase()])views.push(await client.request('/customer-lookups',{identifier}));
   const p=views[0];assert.equal(views[1].sourceProfileId,p.sourceProfileId);assert.equal(views[2].sourceProfileId,p.sourceProfileId);assert.deepEqual(views[1].financialProfile,p.financialProfile);assert.deepEqual(views[2].financialProfile,p.financialProfile);
   const source=JSON.parse(sql(`select json_build_object('name',full_name,'code',scenario_code) from simulation_customer_profiles where id='${p.sourceProfileId}'`));assert.equal(source.code,sample.profileCode);assert.equal(p.customer.name,source.name.replace(/ Demo$/,''));assert.equal(p.customer.mobile,sample.mobile);assert.equal(p.app,undefined);assert.equal(p.id,undefined);
   sources.add(p.sourceProfileId);financial.add(JSON.stringify([p.financialProfile.net_income,p.financialProfile.other_income,p.financialProfile.other_obligations,p.financialProfile.total_existing_emi,p.financialProfile.score]));previews.push(p);
  }
  assert.equal(sources.size,15);assert.ok(financial.size>=5);assert.equal(counts(),before);return {lookups:45,sourceProfiles:sources.size,distinctFinancialSummaries:financial.size,before,after:counts()};
 });
 await check('SEED03','Four added profiles retain distinct exact money, employment and unknown-versus-zero values',async()=>{
  for(const sample of added.customers){const p=previews.find(p=>p.customer.name===sample.profile.full_name);for(const field of ['net_income','other_income','other_obligations','total_existing_emi','score'])assert.equal(p.financialProfile[field],sample.profile[field]);assert.equal(p.employment.employment_type,sample.profile.employment_type);assert.equal(p.customer.dateOfBirth.slice(0,10),sample.profile.date_of_birth);}
  const ravi=previews.find(p=>p.customer.name==='Ravi');assert.equal(ravi.financialProfile.other_income,null);assert.equal(ravi.financialProfile.total_existing_emi,'0.00');assert.equal(ravi.financialProfile.score,null);
  return added.customers.map((s:any)=>({name:s.profile.full_name,mobile:s.mobile,aadhaar:s.aadhaar,pan:s.pan,...s.profile}));
 });
 await check('SEED04','Lookup accepts numbers directly, rejects aliases and never defaults an unknown identifier',async()=>{
  await client.request('/customer-lookups',{identifier:'DEMO-MOB-012'},{status:400});await client.request('/customer-lookups',{identifier:'0000000099'},{status:404});
  const normalized=await client.request('/customer-lookups',{identifier:'  +91 (00000)-00012  '});assert.equal(normalized.customer.name,'Neha');
 });
 await check('SEED05','Separate tenant gets its own source; unauthenticated and forged-scope requests stay denied',async()=>{
  await new Client().request('/customer-lookups',{identifier:added.customers[0].mobile},{status:401});
  await client.request('/customer-lookups',{identifier:added.customers[0].mobile,branchId:'forged'},{status:400});
  const other=new Client();await other.login(true);const p=await other.request('/customer-lookups',{identifier:added.customers[0].mobile});assert.equal(p.customer.name,'Neha');assert.notEqual(p.sourceProfileId,previews.find(p=>p.customer.name==='Neha').sourceProfileId);await other.request('/session/logout',{});
 });
 await client.request('/session/logout',{});
}
main().catch(e=>{console.error((e as Error).message);process.exitCode=1;}).finally(()=>{mkdirSync(root,{recursive:true});writeFileSync(root+'/presenter-customers.json',JSON.stringify({at:new Date().toISOString(),command:'npx tsx tests/presenter-customers.ts',dataset:'PHASE1/v1 + CUSTOMER_LOOKUP/v1,v2',migrations:'001-010',evidence},null,2));});
