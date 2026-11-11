import {saveLookup} from './lookup-save-helper.js';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {Client} from './integration.js';

const client=new Client(),evidence:any[]=[],root=process.env.DM_TEST_EVIDENCE_DIR||'test-results/customer-profile-20261105';
const seed=JSON.parse(readFileSync('seeds/phase1-v1.json','utf8'));
const lookupSeed=JSON.parse(readFileSync('seeds/customer-lookup-v1.json','utf8'));
const sql=(query:string)=>execFileSync('docker',['compose','exec','-T','postgres','psql','-U','postgres','-d','drivematch','-At','-v','ON_ERROR_STOP=1','-c',query],{encoding:'utf8',windowsHide:true}).trim();
async function check(id:string,name:string,run:()=>Promise<unknown>){try{const result=await run();evidence.push({id,name,status:'PASS',result});console.log('PASS '+id+' '+name);}catch(e){evidence.push({id,name,status:'FAIL',message:(e as Error).message});throw e;}}
async function main(){
 await client.login();const masters=await client.request('/masters');
 await check('PROFILE01','Each identifier resolves its own persisted customer and associated financial profile',async()=>{
  const customerIds=new Set(),financialIds=new Set();
  for(const sample of lookupSeed.customers){
   const results=[];
   for(const identifier of [sample.mobile,sample.aadhaar,sample.pan]){
    const found=await saveLookup(client,identifier);
    results.push(await client.request('/applications/'+found.id));
   }
   const first=results[0],source=seed.records.find((x:any)=>x.table==='simulation_customer_profiles'&&x.values.scenario_code===sample.profileCode).values;
   assert.equal(first.customer.name,source.full_name.replace(/ Demo$/,''));
   assert.equal(first.customer.mobile,sample.mobile);assert.equal(first.customer.dateOfBirth,source.date_of_birth);
   assert.equal(new Set(results.map(x=>x.customer.id)).size,1);assert.equal(new Set(results.map(x=>x.financialProfile.id)).size,1);
   assert.equal(first.financialProfile.customer_id,first.customer.id);
   assert.deepEqual(results.map(x=>x.financialProfile),[first.financialProfile,first.financialProfile,first.financialProfile]);
   const stored=JSON.parse(sql(`select json_build_object('income',net_income::text,'other',other_income::text,'emi',total_existing_emi::text,'obligations',other_obligations::text,'score',score) from customer_financial_profiles where id='${first.financialProfile.id}'`));
   assert.deepEqual({income:first.financialProfile.net_income,other:first.financialProfile.other_income,emi:first.financialProfile.total_existing_emi,obligations:first.financialProfile.other_obligations,score:first.financialProfile.score},stored);
   customerIds.add(first.customer.id);financialIds.add(first.financialProfile.id);
  }
  assert.equal(customerIds.size,lookupSeed.customers.length);assert.equal(financialIds.size,lookupSeed.customers.length);
  return {customers:customerIds.size,profiles:financialIds.size,identifiers:lookupSeed.customers.length*3};
 });
 const draft=await client.request('/applications',{scenarioId:masters.scenarios.find((s:any)=>s.scenario_code==='SC01').id});
 await saveLookup(client,'0000000001',draft.id);
 let d=await client.request('/applications/'+draft.id);
 await check('PROFILE02','Missing fields are null; Asha source values and genuine zero are preserved',async()=>{
  assert.equal(d.customer.dateOfBirth,'1990-01-01');assert.equal(d.customer.mobile,'0000000001');assert.equal(d.customer.email,null);assert.equal(d.address,null);
  assert.equal(d.employment.employment_type,'SALARIED');assert.equal(d.employment.employer,null);assert.equal(d.employment.occupation,null);
  assert.deepEqual([d.financialProfile.net_income,d.financialProfile.other_income,d.financialProfile.other_obligations,d.financialProfile.total_existing_emi,d.financialProfile.score],['80000.00','0.00','2000.00','10000.00',760]);
  return {application:draft.id,source:'PHASE1/v1',profileVersion:d.financialProfile.version};
 });
 await check('PROFILE03','Stored contact details and declared corrections survive retrieval without master mutation',async()=>{
  const master=sql(`select to_jsonb(s)::text from simulation_customer_profiles s join customers c on c.simulation_profile_id=s.id where c.id='${d.customer.id}'`);
  // Only the fresh test customer's existing private fields are set. No source master or presenter record is edited.
  const script="import fs from 'node:fs';import {db,tenant,encrypt} from './dist/shared/platform.js';const x=JSON.parse(fs.readFileSync(0,'utf8'));await tenant(x.tenant,async tx=>{const a=await tx.selectFrom('finance_applications').select('customer_id').where('id','=',x.application).executeTakeFirstOrThrow();if(a.customer_id!==x.customer)throw Error('Test binding changed');await tx.updateTable('customers').set({email_cipher:encrypt('profile-check@example.invalid'),date_of_birth:'1991-02-03'}).where('id','=',x.customer).execute();});await db.destroy();";
  execFileSync('docker',['compose','exec','-T','api','node','--input-type=module','-e',script],{encoding:'utf8',windowsHide:true,input:JSON.stringify({tenant:d.app.tenant_id,application:d.app.id,customer:d.customer.id})});
  await client.request(`/applications/${draft.id}/actions/profile`,{net_income:'91234.56',other_income:'',total_existing_emi:'0.00',other_obligations:'2300.00',address:'Profile test residence',city:'Profile City',state:'Profile State',employment_type:'SELF_EMPLOYED',employer:'Profile test business',occupation:'Profile test occupation',reason:'Isolated stored profile field regression'});
  const revised=await client.request('/applications/'+draft.id);
  await saveLookup(client,'DEMOA0001A',draft.id);d=await client.request('/applications/'+draft.id);
  assert.equal(d.customer.email,'profile-check@example.invalid');assert.equal(d.customer.dateOfBirth,'1991-02-03');
  assert.equal(d.financialProfile.id,revised.financialProfile.id);assert.equal(d.financialProfile.net_income,'91234.56');assert.equal(d.financialProfile.other_income,null);assert.equal(d.financialProfile.total_existing_emi,'0.00');assert.equal(d.profileHistory.length,2);
  assert.equal(d.address.address,'Profile test residence');assert.equal(d.employment.employer,'Profile test business');
  assert.equal(sql(`select to_jsonb(s)::text from simulation_customer_profiles s join customers c on c.simulation_profile_id=s.id where c.id='${d.customer.id}'`),master);
  return {application:draft.id,profileVersion:d.financialProfile.version};
 });
 await check('PROFILE04','Profile read remains authenticated and tenant scoped',async()=>{
  await new Client().request('/applications/'+draft.id,undefined,{status:401});const boundary=new Client();await boundary.login(true);await boundary.request('/applications/'+draft.id,undefined,{status:404});await boundary.request('/session/logout',{});
  assert.equal(JSON.stringify(d).includes('email_cipher'),false);assert.equal(JSON.stringify(d.customer).includes('mobile_cipher'),false);
 });
 await client.request('/session/logout',{});
}
main().catch(e=>{console.error((e as Error).message);process.exitCode=1;}).finally(()=>{mkdirSync(root,{recursive:true});writeFileSync(root+'/api.json',JSON.stringify({at:new Date().toISOString(),command:'npx tsx tests/customer-profile.ts',origin:'http://localhost:7180',dataset:'PHASE1/v1 + CUSTOMER_LOOKUP/v1',migrations:'001–010',evidence},null,2));});
