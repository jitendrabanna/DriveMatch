import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {mkdirSync,writeFileSync} from 'node:fs';
import {Client} from './integration.js';
import {saveLookup} from './lookup-save-helper.js';
import {financeContext} from '../web/app/finance-inputs.js';
const root=process.env.DM_TEST_EVIDENCE_DIR||'test-results/finance-autosave-20261110/api-snapshot';mkdirSync(root,{recursive:true});
const c=new Client(),results:any[]=[];
async function check(id:string,fn:()=>Promise<void>){try{await fn();results.push({id,status:'PASS'});console.log('PASS '+id);}catch(e){results.push({id,status:'FAIL',message:(e as Error).message});throw e;}}
try{
 await c.login();const m=await c.request('/catalogue'),city=m.prices.find((p:any)=>p.model==='City'),tour=m.prices.find((p:any)=>p.model==='Tourer'),id=(await saveLookup(c,'0000000001')).id;
 await c.request(`/applications/${id}/quotes`,{priceId:city.id});let saved=await c.request('/applications/'+id);
 const input={principal:'650000.00',downPayment:'170000.00',tenure:60};
 const evaluate=(body:any)=>c.request(`/applications/${id}/evaluations`,body);
 await check('AUTO_API01_EXACT_CONTEXT_AND_REUSE',async()=>{const a=await evaluate({...input,context:financeContext(saved),version:saved.app.row_version});saved=await c.request('/applications/'+id);assert.equal(saved.check.id,a.checkId);const b=await evaluate({...input,context:financeContext(saved),version:saved.app.row_version});assert.equal(b.reused,true);assert.deepEqual(await c.request('/applications/'+id),saved);assert.equal(saved.app.dm_reference,null);});
 await check('AUTO_API02_WRONG_CONTEXT_WRITES_NOTHING',async()=>{for(const change of [{applicationId:randomUUID()},{customerId:randomUUID()},{profileId:randomUUID()},{quoteId:randomUUID()},{quoteVersion:saved.quote.version+1},{onRoadTotal:'1.00'}]){await c.request(`/applications/${id}/evaluations`,{...input,context:{...financeContext(saved),...change},version:saved.app.row_version},{status:400});assert.deepEqual(await c.request('/applications/'+id),saved);}});
 await check('AUTO_API03_QUOTE_CHANGE_REJECTS_OLD_CONTEXT',async()=>{
  const old=financeContext(saved),oldCheck=saved.check.id,oldResult=saved.results.find((r:any)=>r.outcome==='INDICATIVE_MATCH').id;
  await c.request(`/applications/${id}/quotes`,{priceId:tour.id,version:saved.app.row_version});saved=await c.request('/applications/'+id);
  const currentInput={...input,downPayment:'370000.00'};
  await c.request(`/applications/${id}/evaluations`,{...currentInput,context:old,version:saved.app.row_version},{status:400});
  await c.request(`/applications/${id}/selection`,{resultId:oldResult,version:saved.app.row_version},{status:400});
  assert.deepEqual(await c.request('/applications/'+id),saved);
  await evaluate({...currentInput,context:financeContext(saved),version:saved.app.row_version});saved=await c.request('/applications/'+id);
  await c.request(`/applications/${id}/selection`,{resultId:oldResult,version:saved.app.row_version},{status:400});
  assert.deepEqual(await c.request('/applications/'+id),saved);assert.notEqual(saved.check.id,oldCheck);assert.equal(saved.check.vehicle_quote_id,saved.quote.id);assert.equal(saved.quote.on_road_total,'1020000.00');assert.equal(saved.app.dm_reference,null);assert.deepEqual(saved.deliveries,[]);
 });
 await check('AUTO_API04_ZERO_DOWN_PAYMENT_IS_VALID_INPUT',async()=>{await c.request(`/applications/${id}/quotes`,{priceId:city.id,version:saved.app.row_version});saved=await c.request('/applications/'+id);await evaluate({principal:'820000.00',downPayment:'0.00',tenure:60,context:financeContext(saved),version:saved.app.row_version});saved=await c.request('/applications/'+id);assert.equal(saved.app.down_payment,'0.00');assert.equal(saved.app.requested_loan,'820000.00');assert.equal(saved.results.length,3);assert.ok(saved.results.some((r:any)=>r.outcome!=='INDICATIVE_MATCH'),'Existing LTV rules must still apply to zero-down evaluations');assert.equal(saved.app.dm_reference,null);});
}catch(e){console.error((e as Error).message);process.exitCode=1;}finally{await c.request('/session/logout',{}).catch(()=>{});writeFileSync(root+'/results.json',JSON.stringify({at:new Date().toISOString(),mode:'LOCAL_SIMULATOR',results},null,2));}
