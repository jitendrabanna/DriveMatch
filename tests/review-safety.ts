import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {client as c} from './integration.js';
import {setup,get,pre,sql} from './review-gates-helper.js';
const root=process.env.DM_TEST_EVIDENCE_DIR||'test-results/review-safety-20261111/api';mkdirSync(root,{recursive:true});const results:any[]=[];
async function check(id:string,fn:()=>Promise<any>){try{const evidence=await fn();results.push({id,status:'PASS',evidence});console.log('PASS '+id);}catch(e){results.push({id,status:'FAIL',message:(e as Error).message});throw e;}}
const digest=(table:string,where:string)=>sql(`select md5(coalesce(string_agg(to_jsonb(t)::text,'' order by id),'')) from ${table} t where ${where}`);
const cutoff=sql('select clock_timestamp()');assert.match(cutoff,/^[0-9 :.+-]+$/);
const historical=Object.fromEntries(['finance_applications','customer_consents','application_submission_snapshots','audit_events'].map(t=>[t,digest(t,`created_at <= '${cutoff}'`)]));
try{
 const atomic=await setup(),uncertain=await setup();
 await check('SAFE-API-01_REAL_STORAGE_AND_DATABASE_FAULTS',async()=>{
  const token=c.cookie.match(/dm_session=([^;]+)/)?.[1];assert.ok(token);
  let output:string;
  try{output=execFileSync('docker',['compose','exec','-T','api','node','--input-type=module','-e',readFileSync('tests/review-persistence-faults.mjs','utf8')],{input:JSON.stringify({atomic:atomic.app.id,uncertain:uncertain.app.id,token,csrf:c.csrf}),encoding:'utf8',windowsHide:true});}
  catch(e:any){writeFileSync(root+'/faults-failed.log',String(e.stdout||'')+'\n'+String(e.stderr||''));throw new Error('Fault-injection assertions failed; see faults-failed.log.');}
  const data=JSON.parse(output);writeFileSync(root+'/faults.json',JSON.stringify(data,null,2));assert.equal(data.results.length,5);assert.ok(data.results.every((r:any)=>r.status==='PASS'));return {applications:[atomic.app.id,uncertain.app.id]};
 });
 for(const legacy of ['NONE','GRANTED','DECLINED'])await check('SAFE-API-02_SHARING_HISTORY_'+legacy,async()=>{
  let d=await setup();const id=d.app.id;
  if(legacy!=='NONE')for(const purpose of ['DEALER_SHARE','BANK_SHARE'])await c.request(`/applications/${id}/sharing`,{purpose,accept:legacy==='GRANTED',scopeHash:(await pre(id)).scopeHash});
  d=await get(id);const originalConsents=JSON.stringify(d.consents),originalAudit=digest('audit_events',`application_id='${id}' and action in ('RECIPIENT_PERMISSION_ACCEPTED','RECIPIENT_PERMISSION_DECLINED')`),p=await pre(id);assert.equal(p.ready,true);
  const replies=await Promise.all(Array.from({length:6},()=>c.request(`/applications/${id}/submit`,{key:randomUUID(),version:d.app.row_version,scopeHash:p.scopeHash})));
  assert.equal(new Set(replies.map(r=>r.snapshot)).size,1);assert.equal(replies.filter(r=>!r.repeated).length,1);
  const after=await get(id);assert.equal(after.app.status,'SUBMITTED');assert.equal(after.app.dm_reference,d.app.dm_reference);assert.equal(JSON.stringify(after.consents),originalConsents);assert.equal(digest('audit_events',`application_id='${id}' and action in ('RECIPIENT_PERMISSION_ACCEPTED','RECIPIENT_PERMISSION_DECLINED')`),originalAudit);
  assert.equal(after.deliveries.length,2);assert.equal(sql(`select count(*) from application_submission_snapshots where application_id='${id}'`),'1');assert.equal(sql(`select count(*) from outbound_events where application_id='${id}'`),'1');
  return {application:id,reference:after.app.dm_reference,snapshot:after.snapshot.id,sharingRecordsPreserved:after.consents.length,concurrentRequests:6};
 });
 await check('SAFE-API-03_PREEXISTING_RECORDS_AND_AUDITS_UNCHANGED',async()=>{
  for(const [table,before] of Object.entries(historical))assert.equal(digest(table,`created_at <= '${cutoff}'`),before,table+' changed');return {cutoff,tables:Object.keys(historical)};
 });
}catch(e){console.error((e as Error).message);process.exitCode=1;}finally{await c.request('/session/logout',{}).catch(()=>{});writeFileSync(root+'/results.json',JSON.stringify({at:new Date().toISOString(),dataset:'PHASE1/v1',environment:'DEMO/LOCAL_SIMULATOR localhost:7180',results},null,2));}
