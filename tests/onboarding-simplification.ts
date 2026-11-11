import {saveLookup} from './lookup-save-helper.js';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {execFileSync,spawnSync} from 'node:child_process';
import {client,Client,completeDocs,approveAndSubmit} from './integration.js';
const root=process.env.DM_TEST_EVIDENCE_DIR||'test-results/onboarding-simplification-20261105',evidence:any[]=[];
async function check(id:string,name:string,run:()=>Promise<unknown>){try{const result=await run();evidence.push({id,name,status:'PASS',result});console.log('PASS '+id+' '+name);}catch(e){evidence.push({id,name,status:'FAIL',message:(e as Error).message});throw e;}}
async function main(){
 await client.login();const masters=await client.request('/masters');let d:any;
 await check('ONBOARD01','Lookup records simulated retrieval without consent, OTP or verified-identity events',async()=>{
  const found=await saveLookup(client,'0000000001');d=await client.request('/applications/'+found.id);
  assert.equal(d.customerLookup.status,'SIMULATED_PROFILE_RETRIEVED');assert.equal(d.customerLookup.source,'SIMULATED_DATABASE');assert.equal(d.customerReady,true);
  assert.equal(d.challenge,null);assert.equal(d.verifications.length,0);assert.equal(d.consents.length,0);
  assert.ok(d.timeline.some((t:any)=>t.to_status==='PROFILE_READY'));assert.ok(!d.timeline.some((t:any)=>/VERIFIED|KYC/.test(t.to_status)));
  await client.request('/customer-lookups',{identifier:'0000000001',key:randomUUID(),consentGranted:true,identityVerified:true},{status:400});
  return {application:d.app.id,retrieval:d.customerLookup.status};
 });
 await check('ONBOARD02','Quote, evaluation and lead selection have no removed onboarding prerequisites',async()=>{
  await client.request(`/applications/${d.app.id}/actions/quote`,{priceId:masters.prices[0].id});
  await client.request(`/applications/${d.app.id}/actions/evaluate`,{principal:'650000.00',downPayment:'170000.00',tenure:60});
  d=await client.request('/applications/'+d.app.id);await client.request(`/applications/${d.app.id}/actions/select`,{resultId:d.results.find((x:any)=>x.outcome==='INDICATIVE_MATCH').id});
  d=await client.request('/applications/'+d.app.id);const pre=await client.request(`/applications/${d.app.id}/preflight`);
  assert.ok(pre.blockers.every((b:any)=>b.step===3||b.step===4));assert.equal(d.consents.length,0);assert.equal(d.verifications.length,0);
 });
 await check('ONBOARD03','Document review and two deliveries work; separate recipient permissions remain mandatory',async()=>{
  d=await completeDocs(d);const pre=await client.request(`/applications/${d.app.id}/preflight`);assert.equal(pre.ready,false);assert.equal(pre.blockers.length,2);assert.ok(pre.blockers.every((x:any)=>x.code==='SHARING_REQUIRED'));
  await client.request(`/applications/${d.app.id}/submit`,{key:randomUUID(),scopeHash:pre.scopeHash},{status:409});
  d=await approveAndSubmit(d);assert.equal(d.deliveries.length,2);assert.ok(d.deliveries.every((x:any)=>x.state==='SIMULATED_SENT'&&x.attempt_count===1));
  assert.equal(d.consents.filter((c:any)=>c.purpose==='PROFILE').length,0);assert.equal(d.verifications.length,0);assert.equal(d.challenge,null);
  const other=new Client();await other.login(true);await other.request('/applications/'+d.app.id,undefined,{status:404});await other.request('/session/logout',{});
  return {application:d.app.id,reference:d.app.dm_reference};
 });
 await check('ONBOARD04','Disabled legacy capabilities do not block database retrieval; production remains refused',async()=>{
  const cfg=JSON.parse(readFileSync('.local/bootstrap.json','utf8'));
  const result=execFileSync('docker',['compose','exec','-T','api','node','--input-type=module','-e',readFileSync('tests/onboarding-boundaries.mjs','utf8')],{encoding:'utf8',windowsHide:true,input:JSON.stringify({branch:d.app.branch_id,adminPassword:cfg.adminPassword})});
  const checks=JSON.parse(result);assert.equal(checks.length,4);assert.ok(checks.every((x:any)=>x.status==='PASS'));return checks;
 });
 await check('ONBOARD05','Actual API and worker startup reject production before opening services',async()=>{
  for(const [service,file] of [['api','dist/main.js'],['worker','dist/worker.js']]){
   const r=spawnSync('docker',['compose','exec','-T','-e','DM_MODE=PRODUCTION',service,'node',file],{encoding:'utf8',windowsHide:true,timeout:15000});
   assert.equal(r.status,1);assert.match(r.stderr,/Only explicitly isolated DEMO\/LOCAL_SIMULATOR is permitted/);
  }
 });
 await client.request('/session/logout',{});
}
main().catch(e=>{console.error((e as Error).message);process.exitCode=1;}).finally(()=>{mkdirSync(root,{recursive:true});writeFileSync(root+'/api.json',JSON.stringify({at:new Date().toISOString(),command:'npx tsx tests/onboarding-simplification.ts',origin:'http://localhost:7180',dataset:'PHASE1/v1 + CUSTOMER_LOOKUP/v1',migrations:'001–010',evidence},null,2));});
