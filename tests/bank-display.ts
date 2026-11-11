import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
import {Client} from './integration.js';
import {saveLookup} from './lookup-save-helper.js';
import {seedId} from '../api/src/seed.js';
const root=process.env.DM_TEST_EVIDENCE_DIR||'test-results/bank-names-20261110/api-names',results:any[]=[],c=new Client(),other=new Client();mkdirSync(root,{recursive:true});
const names=[['A','HDFC Bank','8.2000'],['B','ICICI Bank','8.6000'],['C','State Bank of India','9.0000']];
async function check(id:string,fn:()=>Promise<void>){await fn();results.push({id,status:'PASS'});console.log('PASS '+id);}
try{
 await c.login();await other.login(true);const m=await c.request('/catalogue');
 await check('BANK_API01_MASTER_NAMES_AND_TENANT_IDS',async()=>{const boundary=await other.request('/catalogue');for(const [key,name] of names){assert.equal(m.banks.find((b:any)=>b.id===seedId('primary'+key)).name,name);assert.equal(boundary.banks.find((b:any)=>b.id===seedId('boundary'+key)).name,name);}assert.ok(boundary.banks.every((b:any)=>!m.banks.some((a:any)=>a.id===b.id)));});
 for(const [key,name,rate] of names)await check('BANK_API_'+key+'_SELECTION_AND_REOPEN',async()=>{
  const id=(await saveLookup(c,'0000000001')).id;await c.request(`/applications/${id}/quotes`,{priceId:m.prices.find((p:any)=>p.model==='City').id});await c.request(`/applications/${id}/evaluations`,{principal:'650000.00',downPayment:'170000.00',tenure:60});const before=await c.request('/applications/'+id),offer=before.results.find((r:any)=>r.bank_id===seedId('primary'+key));assert.equal(offer.bank_name,name);assert.equal(offer.annual_rate,rate);assert.equal(offer.outcome,'INDICATIVE_MATCH');
  await c.request(`/applications/${id}/selection`,{resultId:offer.id,version:before.app.row_version});const saved=await c.request('/applications/'+id),preflight=await c.request(`/applications/${id}/preflight`);assert.equal(preflight.bankName,name);assert.equal(saved.results.find((r:any)=>r.id===saved.selection.result_id).bank_name,name);assert.equal(saved.customer.id,before.customer.id);assert.equal(saved.quote.id,before.quote.id);assert.deepEqual(saved.results,before.results);assert.deepEqual(saved.deliveries,[]);await other.request(`/applications/${id}`,undefined,{status:404});assert.deepEqual(await c.request('/applications/'+id),saved);
 });
}catch(e){console.error((e as Error).message);results.push({id:'UNEXPECTED',status:'FAIL',message:(e as Error).message});process.exitCode=1;}
finally{await c.request('/session/logout',{}).catch(()=>{});await other.request('/session/logout',{}).catch(()=>{});writeFileSync(root+'/results.json',JSON.stringify({at:new Date().toISOString(),mode:'LOCAL_SIMULATOR',results},null,2));}
