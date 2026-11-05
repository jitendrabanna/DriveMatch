import fs from 'node:fs';import assert from 'node:assert/strict';import {randomUUID} from 'node:crypto';
import {runtime} from '../scripts/local-runtime.mjs';
const origin=runtime().origin,results=[],cfg=JSON.parse(fs.readFileSync('.local/bootstrap.json','utf8'));let cookie='',csrf='';
async function request(path,body,options={}){const r=await fetch(origin+'/api/v1'+path,{method:options.method||(body===undefined?'GET':'POST'),headers:{Origin:origin,Cookie:cookie,'X-CSRF-Token':csrf,'Content-Type':'application/json',...options.headers},body:body===undefined?undefined:JSON.stringify(body)});const c=r.headers.getSetCookie();if(c.length){cookie=c.map(s=>s.split(';')[0]).join('; ');csrf=cookie.match(/dm_csrf=([^;]+)/)?.[1]||'';}assert.equal(r.status,options.status??(body===undefined?200:201),path+' HTTP outcome');return r.json();}
async function check(id,name,fn){await fn();results.push({id,name,status:'PASS'});console.log('PASS '+id+' '+name);}
try{
 const response=await fetch(origin+'/api/docs-json'),spec=await response.json();assert.equal(response.status,200);
 await check('S11-C1','Every actual route retains its request, auth and recovery contract',()=>{
  const expected=JSON.parse(fs.readFileSync('tests/contracts/phase1-routes.json')),actual=[];
  for(const [path,item] of Object.entries(spec.paths))for(const [method,op] of Object.entries(item)){if(!['get','post','put','patch','delete'].includes(method))continue;const route=method.toUpperCase()+' '+path;actual.push(route);const publicRoute=['GET /api/v1/health','POST /api/v1/session','POST /api/v1/session/login'].includes(route),write=method!=='get';assert.deepEqual(op.security,publicRoute?[]:[write?{staffSession:[],csrfToken:[]}:{staffSession:[]}]);if(write){assert.ok(op.requestBody?.content,route);assert.ok(op.parameters.some(p=>p.name==='Origin'&&p.required));}if(path.includes('{action}'))assert.equal(Object.keys(op['x-action-bodies']).length,9);}
  assert.deepEqual(actual.sort(),expected);assert.equal(spec.servers[0].url,'/');
  const s=spec.components.schemas;assert.deepEqual(s.FinanceRequest.required,['principal','downPayment','tenure']);assert.equal(s.FinanceRequest.properties.principal.type,'string');assert.ok(!new RegExp(s.FinanceRequest.properties.principal.pattern).test('1.234'));assert.ok(new RegExp(s.FinanceRequest.properties.principal.pattern).test('650000.00'));assert.equal(s.FinanceRequest.properties.tenure.maximum,84);assert.ok(s.ProfileRequest.properties.other_income.anyOf.some(x=>x.enum?.includes('')));assert.equal(s.UploadRequest.properties.size.maximum,10485760);
  assert.ok(spec.paths['/api/v1/uploads/{id}/bytes'].put.requestBody.content['application/octet-stream']);assert.ok(spec.paths['/api/v1/applications/{id}/preflight'].get.responses['200'].content['application/json'].schema.$ref.endsWith('/Preflight'));assert.ok(spec.paths['/api/v1/applications'].post.parameters.some(p=>p.name==='Idempotency-Key'));assert.ok(spec.paths['/api/v1/applications/{id}'].patch.parameters.some(p=>p.name==='If-Match'));
  assert.equal(spec.paths['/api/v1/applications/{id}/profile-retrieval'].post.requestBody.required,true);
 });
 let id,master,quote;
 await check('S11-C2','Documented header idempotency and required draft inputs match the API',async()=>{
  await request('/session/login',{username:'boundary',password:cfg.boundaryPassword});master=await request('/masters');
  await request('/applications',{key:randomUUID()},{status:400});const body={scenarioId:master.scenarios.find(s=>s.scenario_code==='SC01').id},key=randomUUID();const first=await request('/applications',body,{headers:{'Idempotency-Key':key}}),again=await request('/applications',body,{headers:{'Idempotency-Key':key}});assert.equal(first.id,again.id);id=first.id;
  const details=await request('/applications/'+id);assert.equal(details.deliveries.length,0);assert.equal(details.app.dm_reference,null);
 });
 await check('S11-C3','Documented consent, money and stale-version constraints match real workflow',async()=>{
  const action='/applications/'+id+'/actions/';await request(action+'profile-consent',{}, {status:400});await request(action+'profile-consent',{accept:true});const v=await request('/verifications',{applicationId:id});const current=await request(action+'code',{});await request('/verifications/'+v.verificationId+'/check',{code:current.code});await request('/applications/'+id+'/profile-retrieval',{});await request('/applications/'+id+'/quotes',{priceId:master.prices[0].id});const d=await request('/applications/'+id);quote=d.quote;
  for(const body of [{principal:650000,downPayment:'170000',tenure:60},{principal:'650000.001',downPayment:'170000',tenure:60},{principal:'650000',downPayment:'170000',tenure:12.5}])await request('/applications/'+id+'/loan-requirements',body,{method:'PUT',status:400});
  await request('/applications/'+id+'/evaluations',{principal:'650000',downPayment:'170000',tenure:60,version:d.app.row_version});const pre=await request('/applications/'+id+'/preflight');assert.equal(pre.ready,false);assert.match(pre.scopeHash,/^[a-f0-9]{64}$/);assert.ok(pre.blockers.every(b=>b.code&&b.message&&Number.isInteger(b.step)&&b.href.startsWith('/applications/'+id)));
  await request('/applications/'+id,{reason:'Contract test stale version'},{method:'PATCH',headers:{'If-Match':'0'},status:409});assert.equal((await request('/applications/'+id)).quote.id,quote.id);
 });
 await check('S11-C4','Published docs do not bypass auth, CSRF, safety or preflight',async()=>{
  await request('/applications/'+id+'/selection',{resultId:randomUUID()},{headers:{'X-CSRF-Token':'invalid'},status:403});
  await request('/applications/'+id+'/sharing',{purpose:'BANK_SHARE',accept:true,scopeHash:'0'.repeat(64)},{status:409});await request('/applications/'+id+'/submissions',{key:randomUUID(),scopeHash:'0'.repeat(64)},{status:409});
  const d=await request('/applications/'+id);assert.equal(d.deliveries.length,0);assert.equal(d.snapshot,null);
  await request('/session/logout',{});cookie='';csrf='';await request('/applications/'+id,undefined,{status:401});
 });
}catch(e){results.push({id:'S11-CONTRACT-FAILURE',status:'FAIL',reason:e.message});console.error(e.message);process.exitCode=1;}
finally{fs.writeFileSync('test-results/openapi-results.json',JSON.stringify({at:new Date().toISOString(),origin,results},null,2));}
