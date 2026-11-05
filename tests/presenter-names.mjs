// Additive acceptance for the owner's naming request. Uses configured private
// credentials; never embeds passwords or changes existing submitted purchases.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { runtime } from '../scripts/local-runtime.mjs';
const origin=runtime().origin,cfg=JSON.parse(fs.readFileSync('.local/bootstrap.json','utf8'));
const results=[],clients=[];
async function check(id,fn){await fn();results.push({id,status:'PASS'});console.log('PASS '+id);}
async function login(username,password){
 const r=await fetch(origin+'/api/v1/session/login',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify({username,password})});
 const cookie=r.headers.getSetCookie().map(c=>c.split(';')[0]).join('; '),csrf=cookie.match(/dm_csrf=([^;]+)/)?.[1];
 return {status:r.status,request:async(path,body,status=200,omitCsrf=false)=>{
  const response=await fetch(origin+'/api/v1'+path,{method:body===undefined?'GET':'POST',headers:{Origin:origin,Cookie:cookie,'X-CSRF-Token':omitCsrf?'':csrf||'','Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body)});
  assert.equal(response.status,status,path);return response.json();
 }};
}
let main,boundary,m,first;
try {
 await check('NAME01-new-logins',async()=>{main=await login('riya',cfg.demoPassword);boundary=await login('boundary',cfg.boundaryPassword);assert.equal(main.status,201);assert.equal(boundary.status,201);clients.push(main,boundary);});
 await check('NAME02-old-logins-denied',async()=>{assert.equal((await login('riya.demo',cfg.demoPassword)).status,401);assert.equal((await login('boundary.demo',cfg.boundaryPassword)).status,401);});
 await check('NAME03-scenario-and-existing-customer-names',async()=>{
  m=await main.request('/masters');const names=['Asha','Bela','Chitra','Dev','Esha','Farah','Gita','Hari','Isha','Jai','Kiran'];
  assert.deepEqual(m.scenarios.map(s=>s.full_name).sort(),names.sort());assert.ok(m.customers.length>0);assert.ok(m.customers.every(c=>!c.full_name.endsWith(' Demo')));
  const session=await main.request('/session');assert.equal(session.mode,'DEMO');
 });
 await check('NAME04-new-purchase-and-idempotent-save',async()=>{
  const payload={scenarioId:m.scenarios.find(s=>s.scenario_code==='SC01').id,key:randomUUID()};
  const a=await main.request('/applications',payload,201),repeat=await main.request('/applications',payload,201);assert.equal(a.id,repeat.id);
  first=await main.request('/applications/'+a.id);assert.equal(first.customer.name,'Asha');assert.equal(first.deliveries.length,0);
 });
 await check('NAME05-existing-customer-separate-purchase',async()=>{
  const a=await main.request('/applications',{scenarioId:m.scenarios.find(s=>s.scenario_code==='SC01').id,customerId:first.customer.id,key:randomUUID()},201);
  const second=await main.request('/applications/'+a.id);assert.notEqual(second.app.id,first.app.id);assert.equal(second.customer.id,first.customer.id);assert.equal(second.customer.name,'Asha');
 });
 await check('NAME06-tenant-and-csrf-boundaries',async()=>{await boundary.request('/applications/'+first.app.id,undefined,404);
  await main.request('/session/logout',{},403,true);
 });
} catch(e){results.push({id:'execution',status:'FAIL',reason:e.message});process.exitCode=1;}
finally {for(const client of clients)await client.request('/session/logout',{},201);fs.mkdirSync('test-results/name-update-20261023',{recursive:true});fs.writeFileSync('test-results/name-update-20261023/api-results.json',JSON.stringify({at:new Date().toISOString(),mode:'DEMO/LOCAL_SIMULATOR',origin,results},null,2));}
