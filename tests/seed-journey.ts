import assert from 'node:assert/strict';import {readFileSync,writeFileSync} from 'node:fs';import {randomUUID} from 'node:crypto';import {execFileSync} from 'node:child_process';
import {Client,client,prepare} from './integration.js';
const sql=(query:string)=>execFileSync('docker',['compose','exec','-T','postgres','psql','-U','postgres','-d','drivematch','-At','-c',query],{encoding:'utf8',windowsHide:true}).trim();
const results:any[]=[];
async function check(id:string,description:string,fn:()=>Promise<void>){await fn();results.push({id,description,status:'PASS'});console.log('PASS '+id);}
try {
 await client.login();const m=await client.request('/masters');
 await check('SEED09','Minimum context before durable creation; retry is one purchase; existing customer gets another purchase',async()=>{
  const before=sql('SELECT count(*) FROM customers');await client.request('/applications',{scenarioId:randomUUID()},{status:400});assert.equal(sql('SELECT count(*) FROM customers'),before);
  const key=randomUUID(),payload={key,scenarioId:m.scenarios.find((s:any)=>s.scenario_code==='SC01').id};
  const [a,b]=await Promise.all([client.request('/applications',payload),client.request('/applications',payload)]);assert.equal(a.id,b.id);
  const d=await client.request('/applications/'+a.id);assert.ok(d.customer.id);assert.equal(d.financialProfile,undefined);
  const second=await client.request('/applications',{scenarioId:m.scenarios.find((s:any)=>s.scenario_code==='SC07').id,customerId:d.customer.id});
  assert.notEqual(second.id,a.id);const next=await client.request('/applications/'+second.id);assert.equal(next.customer.id,d.customer.id);assert.notEqual(next.app.draft_reference,d.app.draft_reference);
  assert.equal(sql(`SELECT count(*) FROM finance_applications WHERE customer_id='${d.customer.id}'`),'2');
 });
 await check('SEED10','Concurrent declared-income edits create two audited profile versions and never change the master',async()=>{
  const a=await prepare('SC01'),b=await prepare('SC07',a.customer.id);
  const master=sql(`SELECT to_jsonb(s)::text FROM simulation_customer_profiles s JOIN customers c ON c.simulation_profile_id=s.id WHERE c.id='${a.customer.id}'`);
  const body={net_income:'90000',other_income:'',total_existing_emi:'10000',other_obligations:'2000',reason:'Isolated concurrent synthetic profile revision',address:'Fictional road',city:'Demo City',state:'Demo State',employer:'Fictional Employer',occupation:'Demo professional',employment_type:'SALARIED'};
  await Promise.all([client.request(`/applications/${a.app.id}/actions/profile`,body),client.request(`/applications/${b.app.id}/actions/profile`,{...body,net_income:'95000'})]);
  const latest=await client.request('/applications/'+a.app.id);assert.equal(latest.profileHistory.length,3);assert.equal(latest.financialProfile.version,3);assert.equal(latest.financialProfile.other_income,null);
  assert.equal(sql(`SELECT count(*) FROM customer_financial_profiles WHERE customer_id='${a.customer.id}' AND is_current`),'1');
  assert.equal(sql(`SELECT to_jsonb(s)::text FROM simulation_customer_profiles s JOIN customers c ON c.simulation_profile_id=s.id WHERE c.id='${a.customer.id}'`),master);
  assert.equal(sql(`SELECT count(*) FROM audit_events WHERE action='PROFILE_VERSION_SAVED' AND application_id IN ('${a.app.id}','${b.app.id}')`),'2');
 });
 await check('SEED11','Persisted evaluations and both accepted destination receipts identify exact scenario behavior',async()=>{
  const {presenterApplication:id}=JSON.parse(readFileSync('test-results/api-results.json','utf8'));
  assert.match(id,/^[a-f0-9-]{36}$/);
  assert.equal(sql(`SELECT count(*) FROM simulator_receipts r JOIN outbound_submissions s ON s.id=r.submission_id JOIN outbound_events e ON e.id=s.event_id JOIN simulation_scenario_behaviors b ON b.id=r.simulation_behavior_id JOIN simulation_customer_profiles p ON p.id=b.profile_id WHERE e.application_id='${id}' AND p.scenario_code='SC01' AND b.version=1`),'2');
  assert.equal(sql(`SELECT count(*) FROM eligibility_bank_results r JOIN eligibility_checks c ON c.id=r.check_id JOIN simulation_scenario_behaviors b ON b.id=r.simulation_behavior_id WHERE c.application_id='${id}'`),'3');
 });
 await check('SEED12','Inactive branch configuration exposes no scenarios and cannot create a draft; no fallback',async()=>{
  const boundary=new Client();await boundary.login(true);const bm=await boundary.request('/masters');
  const id=sql("SELECT s.id FROM simulation_settings s JOIN tenants t ON t.id=s.tenant_id WHERE t.code='boundary' AND s.active");assert.match(id,/^[a-f0-9-]{36}$/);
  sql(`UPDATE simulation_settings SET active=false WHERE id='${id}'`);
  try{assert.equal((await boundary.request('/masters')).scenarios.length,0);await boundary.request('/applications',{scenarioId:bm.scenarios[0].id},{status:400});}
  finally{sql(`UPDATE simulation_settings SET active=true WHERE id='${id}'`);}
 });
}catch(e){results.push({status:'FAIL',error:(e as Error).message});process.exitCode=1;console.error((e as Error).message);}
finally{writeFileSync('test-results/seed-journey-results.json',JSON.stringify({at:new Date().toISOString(),environment:'DEMO/LOCAL_SIMULATOR; new synthetic purchases only',results},null,2));}
