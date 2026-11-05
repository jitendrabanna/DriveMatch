import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
import {Pool} from 'pg';
const cfg=JSON.parse(readFileSync('/run/bootstrap.json','utf8'));
const admin=new Pool({host:'postgres',user:'postgres',password:cfg.adminPassword,database:'drivematch'}),results=[];
class Client {
  cookie='';csrf='';
  async req(path,body,status){const r=await fetch('http://api:3001/api/v1'+path,{method:body===undefined?'GET':'POST',headers:{Origin:'http://localhost:7180',Cookie:this.cookie,'X-CSRF-Token':this.csrf,'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body)});if(r.headers.getSetCookie().length){this.cookie=r.headers.getSetCookie().map(s=>s.split(';')[0]).join('; ');this.csrf=this.cookie.match(/dm_csrf=([^;]+)/)?.[1]||'';}const value=await r.json();assert.ok(status?r.status===status:r.ok,`${path}: unexpected HTTP ${r.status}`);return value;}
  login(){return this.req('/session/login',{username:'boundary',password:cfg.boundaryPassword});}
}
const c=new Client(),second=new Client();let masters,app,state,baseVersion,checkId,reference;
const action=(id,kind,body={},status)=>c.req(`/applications/${id}/actions/${kind}`,body,status);
const detail=id=>c.req('/applications/'+id);
const input={principal:'650000.00',downPayment:'170000.00',tenure:60};
async function create(scenario='SC01',customerId){return (await c.req('/applications',{key:randomUUID(),scenarioId:masters.scenarios.find(s=>s.scenario_code===scenario).id,customerId})).id;}
async function prepare(id){await action(id,'profile-consent',{accept:true});await action(id,'challenge');const {code}=await action(id,'code');await action(id,'verify',{code});await action(id,'retrieve');await action(id,'quote',{priceId:masters.prices[0].id});}
async function test(id,name,fn){try{await fn();results.push({id,name,status:'PASS'});console.log('PASS',id,name);}catch(e){results.push({id,name,status:'FAIL',error:e.message});throw e;}}
async function main(){await c.login();await second.login();masters=await c.req('/masters');
await test('S6-01','Visible code is session/permission bound; contact does not imply identity/sharing',async()=>{
 app=await create();await action(app,'profile-consent',{accept:false});await action(app,'challenge',{},400);await action(app,'profile-consent',{accept:true});await action(app,'challenge');const active=await action(app,'code');assert.match(active.code,/^\d{6}$/);assert.ok(active.challengeId&&active.expiresAt);
 await second.req(`/applications/${app}/actions/code`,{},400);await second.req(`/applications/${app}/actions/verify`,{code:active.code},400);
 await action(app,'verify',{code:active.code});await action(app,'code',{},400);state=await detail(app);assert.ok(!state.financialProfile);assert.ok(!state.verifications.some(v=>v.verification_type==='IDENTITY'));assert.ok(!state.consents.some(v=>['BANK_SHARE','DEALER_SHARE'].includes(v.purpose)&&v.status==='GRANTED'));
 const ch=(await admin.query('select row_to_json(o) as row from otp_challenges o where id=$1',[active.challengeId])).rows[0].row;assert.equal(ch.otp_hmac.length,64);assert.ok(!Object.values(ch).includes(active.code));
 const audit=(await admin.query('select row_to_json(a)::text as row from audit_events a where application_id=$1',[app])).rows.map(x=>x.row).join('');assert.ok(!audit.includes(active.code));
 await action(app,'retrieve');await action(app,'quote',{priceId:masters.prices[0].id});state=await detail(app);baseVersion=state.app.row_version;
});
await test('S6-02','Concurrent finance saves persist one comparison and one set of outcomes',async()=>{
 const replies=await Promise.all(Array.from({length:4},()=>action(app,'evaluate',{...input,version:baseVersion})));assert.equal(new Set(replies.map(x=>x.checkId)).size,1);checkId=replies[0].checkId;state=await detail(app);assert.equal(state.results.length,3);assert.equal(state.results.filter(r=>r.outcome==='INDICATIVE_MATCH').length,2);assert.ok(state.results.some(r=>r.outcome==='UNAVAILABLE'));
 assert.equal((await admin.query('select count(*) from eligibility_checks where application_id=$1',[app])).rows[0].count,'1');assert.equal((await admin.query("select count(*) from audit_events where application_id=$1 and action='COMPARISON_SAVED'",[app])).rows[0].count,'1');
 const a=state.results.find(r=>r.bank_name==='Demo Bank A');for(const [k,v] of Object.entries({loan_amount:'650000.00',emi:'13241.96',final_instalment:'13241.97',total_repayment:'794517.61',processing_fee:'2000.00',fee_tax:'360.00',cash_outflow:'796877.61'}))assert.equal(a[k],v);
 assert.equal(state.deliveries.length,0);assert.equal(state.app.dm_reference,null);
});
await test('S6-03','Changed stale inputs denied; concurrent selection is one atomic permanent lead',async()=>{
 await action(app,'evaluate',{principal:'600000.00',downPayment:'220000.00',tenure:60,version:baseVersion},409);
 const result=state.results.find(r=>r.outcome==='INDICATIVE_MATCH');baseVersion=state.app.row_version;
 const selected=await Promise.all(Array.from({length:4},()=>action(app,'select',{resultId:result.id,version:baseVersion})));assert.equal(new Set(selected.map(x=>x.reference)).size,1);reference=selected[0].reference;assert.match(reference,/^DM-\d{4}-\d{6,}$/);state=await detail(app);assert.equal(state.requirements.length,3);assert.equal(state.timeline.filter(t=>t.to_status==='LEAD_CREATED').length,1);assert.equal(state.deliveries.length,0);
 for(const table of ['application_offer_selections','eligibility_checks'])assert.equal((await admin.query(`select count(*) from ${table} where application_id=$1`,[app])).rows[0].count,'1');
 assert.equal((await admin.query('select count(*) from outbound_events where application_id=$1',[app])).rows[0].count,'0');
 const v=state.app.row_version;const repeated=await action(app,'evaluate',{...input,version:baseVersion});assert.equal(repeated.checkId,checkId);state=await detail(app);assert.equal(state.app.row_version,v);assert.equal(state.selection.result_id,result.id);
 const another=state.results.find(r=>r.outcome==='INDICATIVE_MATCH'&&r.id!==result.id);await action(app,'select',{resultId:another.id,version:baseVersion},409);
});
await test('S6-04','Separate purchases keep separate references; stale comparison cannot select',async()=>{
 const other=await create('SC07',state.customer.id);await prepare(other);await action(other,'evaluate',input);const d=await detail(other);const chosen=await action(other,'select',{resultId:d.results.find(r=>r.outcome==='INDICATIVE_MATCH').id,version:d.app.row_version});assert.notEqual(chosen.reference,reference);
 const old=state.selection.result_id;await action(app,'quote',{priceId:masters.prices[0].id,version:state.app.row_version});await action(app,'select',{resultId:old},400);state=await detail(app);assert.equal(state.app.dm_reference,reference);assert.ok(!state.selection);
 await action(app,'evaluate',{...input,version:state.app.row_version});state=await detail(app);await action(app,'select',{resultId:state.results.find(r=>r.bank_name==='Demo Bank B').id,version:state.app.row_version});state=await detail(app);assert.equal(state.app.dm_reference,reference);assert.equal(state.deliveries.length,0);
});
await test('S6-05','Expired result and changed stored input cannot create a selection',async()=>{
 const id=await create();await prepare(id);await action(id,'evaluate',input);const d=await detail(id),r=d.results.find(r=>r.outcome==='INDICATIVE_MATCH');
 await admin.query("update finance_applications set requested_loan='600000' where id=$1",[id]);await action(id,'select',{resultId:r.id},400);await admin.query("update finance_applications set requested_loan='650000' where id=$1",[id]);
 await admin.query("update eligibility_checks set expires_at=now()-interval '1 second' where id=$1",[d.check.id]);await action(id,'select',{resultId:r.id},400);assert.equal((await detail(id)).app.dm_reference,null);
 const renewed=await action(id,'evaluate',input);assert.notEqual(renewed.checkId,d.check.id);
});
await test('S6-06','New permission cannot reuse an older contact verification',async()=>{
 const id=await create();await prepare(id);await action(id,'profile-consent',{accept:false});await action(id,'retrieve',{},400);await action(id,'profile-consent',{accept:true});await action(id,'retrieve',{},400);await action(id,'code',{},400);
});
await test('S6-07','Existing profiles cannot bypass this purchase handoff or current permission',async()=>{
 const prior=await detail(app);await action(app,'profile-consent',{accept:false});await action(app,'profile-consent',{accept:true});
 await action(app,'select',{resultId:prior.selection.result_id},400);await action(app,'evaluate',input,400);
 assert.ok((await c.req(`/applications/${app}/preflight`)).blockers.some(x=>x.step===0));
 const other=await create('SC07',prior.customer.id);await action(other,'profile-consent',{accept:true});await action(other,'quote',{priceId:masters.prices[0].id},400);await action(other,'evaluate',input,400);assert.equal((await detail(other)).app.dm_reference,null);
});
}
main().catch(e=>{console.error(e.message);process.exitCode=1}).finally(async()=>{writeFileSync('/evidence/finance-results.json',JSON.stringify({at:new Date().toISOString(),mode:'DEMO/LOCAL_SIMULATOR',scope:'New isolated boundary-tenant synthetic purchases only; no existing application mutations',results},null,2));await admin.end();});
