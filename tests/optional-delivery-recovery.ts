import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {mkdirSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {client as c,prepare} from './integration';
import {pdf,upload,until} from './optional-attachment-helper';
const root=process.env.DM_TEST_EVIDENCE_DIR||'test-results/documents-layout-20261128/recovery';mkdirSync(root,{recursive:true});const results:any[]=[];
async function check(id:string,fn:()=>Promise<any>){try{const detail=await fn();results.push({id,status:'PASS',detail});console.log('PASS '+id);}catch(e){results.push({id,status:'FAIL',message:(e as Error).message});throw e;}}
const apps:string[]=[];
try{await c.login();
 for(const scenario of ['SC05','SC05B'])await check('DOC_RECOVERY_'+scenario,async()=>{
  const d=await prepare(scenario),id=d.app.id;apps.push(id);await upload(c,id,await pdf('DELIVERY RECOVERY'));
  await until(()=>c.request(`/applications/${id}/attachment`),x=>!!x.active&&!x.pending);
  const p=await c.request(`/applications/${id}/preflight`);assert.equal(p.ready,true);await c.request(`/applications/${id}/submit`,{key:randomUUID(),version:p.applicationVersion,scopeHash:p.scopeHash});
  const failedTarget=scenario==='SC05'?'CRM':'BANK',successTarget=scenario==='SC05'?'BANK':'CRM';
  const partial=await until(()=>c.request('/applications/'+id),x=>x.deliveries.some((s:any)=>s.target===failedTarget&&s.state==='RETRY_WAIT')&&x.deliveries.some((s:any)=>s.target===successTarget&&s.state==='SIMULATED_SENT'));
  const success=partial.deliveries.find((x:any)=>x.target===successTarget),retry=partial.deliveries.find((x:any)=>x.target===failedTarget);
  await c.request(`/deliveries/${success.id}/retry`,{},{status:400});await c.request(`/deliveries/${retry.id}/retry`,{});
  const final=await until(()=>c.request('/applications/'+id),x=>x.deliveries.every((s:any)=>s.state==='SIMULATED_SENT'),90000);assert.equal(final.deliveries.find((x:any)=>x.target===successTarget).attempt_count,1);assert.equal(final.deliveries.find((x:any)=>x.target===failedTarget).attempt_count,3);assert.equal(final.app.dm_reference,d.app.dm_reference);return {id,reference:d.app.dm_reference,failedTarget,successfulTargetAttempts:1,retriedTargetAttempts:3};
 });
 await check('DOC_RECOVERY_RESTART_PRESERVES_NEW_AND_LEGACY_SNAPSHOTS',async()=>{
  const old=execFileSync('docker',['compose','exec','-T','postgres','psql','-U','postgres','-d','drivematch','-At','-c',"select s.application_id from application_submission_snapshots s join finance_applications a on a.id=s.application_id join tenants t on t.id=a.tenant_id where s.schema_version='phase1-v3' and t.code='primary' order by s.created_at limit 1"],{encoding:'utf8',windowsHide:true}).trim();assert.match(old,/^[a-f0-9-]{36}$/);apps.push(old);
  const capture=async()=>Promise.all(apps.map(async id=>{const d=await c.request('/applications/'+id);return {id,reference:d.app.dm_reference,attachment:d.attachment,snapshot:d.snapshot,deliveries:d.deliveries,documents:d.documents,profile:d.financialProfile,customer:d.customer,quote:d.quote};}));
  const before=await capture();execFileSync('docker',['compose','restart','api','worker','web'],{encoding:'utf8',windowsHide:true});
  await until(async()=>{try{const r=await fetch('http://localhost:7180/api/v1/health');return r.ok;}catch{return false;}},x=>x,60000);
  assert.deepEqual(await capture(),before);return {applications:apps,unchanged:['reference','files','snapshots','deliveries','customer','profile','quote']};
 });
}catch(e){console.error(e);process.exitCode=1;}finally{await c.request('/session/logout',{}).catch(()=>{});writeFileSync(root+'/results.json',JSON.stringify({at:new Date().toISOString(),dataset:'PHASE1/v1 SC05 SC05B',migration:'001-014',results},null,2));}
