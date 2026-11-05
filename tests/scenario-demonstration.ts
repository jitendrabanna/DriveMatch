import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash,randomUUID} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {client,Client,prepare,completeDocs,approveAndSubmit} from './integration';
import {environment} from '../scripts/local-runtime.mjs';
const results:any[]=[],cases:any[]=[];
const digest=(v:any)=>createHash('sha256').update(Buffer.isBuffer(v)?v:JSON.stringify(v)).digest('hex');
async function wait(id:string,p:(d:any)=>boolean){const end=Date.now()+90000;while(Date.now()<end){const d=await client.request('/applications/'+id);if(p(d))return d;await new Promise(r=>setTimeout(r,150));}throw Error('Timed out observing the persisted demonstration state');}
function saved(d:any){return {applicationId:d.app.id,reference:d.app.dm_reference,quoteId:d.quote.id,snapshotId:d.snapshot.id,snapshotDigest:digest(d.snapshot),documents:d.documents.map((x:any)=>({id:x.id,sha256:x.sha256})).sort((a:any,b:any)=>a.id.localeCompare(b.id)),deliveries:d.deliveries.map((x:any)=>({id:x.id,target:x.target,state:x.state,attempts:x.attempt_count,receipt:x.receipt_reference,payloadHash:x.payload_hash})).sort((a:any,b:any)=>a.target.localeCompare(b.target))};}
async function assertSaved(expected:any){const d=await client.request('/applications/'+expected.applicationId);assert.deepEqual(saved(d),expected);for(const doc of expected.documents){const bytes=await client.request('/documents/'+doc.id+'/original',undefined,{bytes:true});assert.equal(digest(bytes),doc.sha256);}return d;}
async function check(id:string,scenario:string,expected:string,fn:()=>Promise<any>){const startedAt=new Date().toISOString();try{const actual=await fn();results.push({id,scenario,dataset:'PHASE1/v1',expected,actual,status:'PASS',startedAt,completedAt:new Date().toISOString()});console.log('PASS '+id+' '+scenario+' '+expected);}catch(e){results.push({id,scenario,dataset:'PHASE1/v1',expected,status:'FAIL',actual:(e as Error).message,startedAt,completedAt:new Date().toISOString()});throw e;}}
async function main(){await client.login();
 if(process.argv[2]==='verify'){
  const previous=JSON.parse(fs.readFileSync('test-results/demonstration-results.json','utf8'));assert.ok(previous.results.every((r:any)=>r.status==='PASS'));
  for(const c of previous.cases)await check('S12-DEMO4-'+c.scenario,c.scenario,'After restart/isolated restore: unchanged reference, frozen evidence, original bytes and successful deliveries',async()=>{await assertSaved(c.saved);return {reference:c.saved.reference,documents:c.saved.documents.length,deliveries:c.saved.deliveries};});return;
 }
 await check('S12-DEMO1','SC01','Complete, refresh, log in again and reopen one immutable lead with exact original files',async()=>{
  const d=await approveAndSubmit(await completeDocs(await prepare('SC01'))),s=saved(d);await assertSaved(s);await client.request('/session/logout',{});await client.login();await assertSaved(s);cases.push({scenario:'SC01',saved:s});return {reference:s.reference,documents:s.documents.length,deliveries:s.deliveries};
 });
 for(const scenario of ['SC05','SC05B'])await check(scenario==='SC05'?'S12-DEMO2':'S12-DEMO3',scenario,'Retry only the failed destination; accepted peer identity/receipt/attempts stay unchanged',async()=>{
  const d=await completeDocs(await prepare(scenario)),p=await client.request('/applications/'+d.app.id+'/preflight');for(const purpose of ['DEALER_SHARE','BANK_SHARE'])await client.request('/applications/'+d.app.id+'/sharing',{purpose,accept:true,scopeHash:p.scopeHash});
  await client.request('/applications/'+d.app.id+'/submit',{key:randomUUID(),scopeHash:p.scopeHash});
  const first=await wait(d.app.id,x=>x.deliveries.some((s:any)=>s.state==='RETRY_WAIT')&&x.deliveries.some((s:any)=>s.state==='SIMULATED_SENT'));
  const failed=first.deliveries.find((s:any)=>s.state==='RETRY_WAIT'),peer=first.deliveries.find((s:any)=>s.state==='SIMULATED_SENT');assert.equal(failed.target,scenario==='SC05'?'CRM':'BANK');
  const retry=await client.request('/deliveries/'+failed.id+'/retry',{});assert.equal(new Date(retry.retryAt).toISOString(),new Date(failed.next_retry_at).toISOString());await client.request('/deliveries/'+peer.id+'/retry',{}, {status:400});
  const finished=await wait(d.app.id,x=>x.deliveries.every((s:any)=>s.state==='SIMULATED_SENT')),after=finished.deliveries.find((s:any)=>s.id===peer.id);
  for(const k of ['state','attempt_count','receipt_reference','payload_hash','idempotency_key'])assert.equal(after[k],peer[k]);assert.equal(finished.deliveries.find((s:any)=>s.id===failed.id).attempt_count,3);const s=saved(finished);await assertSaved(s);cases.push({scenario,saved:s});
  return {reference:s.reference,retried:failed.target,scheduledRetry:retry.retryAt,unchangedPeer:peer.target,deliveries:s.deliveries};
 });
 await check('S12-COHORT','SC01/SC05/SC05B','Dashboard and paginated list exactly match the same branch database cohort',async()=>{
  const session=await client.request('/session');assert.match(session.branch,/^[a-f0-9-]{36}$/);
  const rows=JSON.parse(execFileSync('docker',['compose','exec','-T','postgres','psql','-U','postgres','-d','drivematch','-At','-c',`SELECT coalesce(json_agg(x),'[]') FROM (SELECT id,status FROM finance_applications WHERE branch_id='${session.branch}' ORDER BY id)x`],{encoding:'utf8',windowsHide:true,env:environment()}));
  const expected=rows.reduce((a:any,r:any)=>(a[r.status]=(a[r.status]||0)+1,a),{}),normalized=(v:any)=>Object.fromEntries(v.map((r:any)=>[r.status,Number(r.count)]));
  const dashboard=await client.request('/dashboard'),ids:string[]=[];assert.deepEqual(normalized(dashboard.counts),expected);
  for(let page=0;page<1000;page++){const list=await client.request('/applications?page='+page);assert.deepEqual(normalized(list.counts),expected);ids.push(...list.rows.map((r:any)=>r.id));if(!list.hasMore)break;}
  assert.deepEqual(ids.sort(),rows.map((r:any)=>r.id).sort());assert.equal(new Set(ids).size,ids.length);return {branch:session.branch,counts:expected,total:ids.length};
 });
 await check('S12-SC09','SC09','Named boundary scenario stays private to its tenant',async()=>{
  const other=new Client();await other.login(true);const masters=await other.request('/masters'),s=masters.scenarios.find((s:any)=>s.scenario_code==='SC09');assert.ok(s);const d=await other.request('/applications',{scenarioId:s.id});await client.request('/applications/'+d.id,undefined,{status:404});await other.request('/applications/'+cases[0].saved.applicationId,undefined,{status:404});return {crossTenantReadsDenied:2,scenario:'SC09'};
 });
}
main().catch(e=>{console.error((e as Error).message);process.exitCode=1}).finally(()=>fs.writeFileSync('test-results/'+(process.argv[2]==='verify'?'demonstration-restart-results.json':'demonstration-results.json'),JSON.stringify({at:new Date().toISOString(),dataset:'PHASE1/v1',mode:'DEMO/LOCAL_SIMULATOR',results,cases},null,2)));
