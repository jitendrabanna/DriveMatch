// New synthetic purchases only. No mutation of pre-existing presenter documents.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {randomUUID} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {Pool} from 'pg';
import {PDFDocument} from 'pdf-lib';
import {hash,privateRead,objectRead,db} from '../dist/shared/platform.js';
import {projectRecipient,policySchema} from '../dist/recipient-policy.js';
const cfg=JSON.parse(fs.readFileSync('/run/bootstrap.json','utf8'));
const admin=new Pool({host:'postgres',user:'postgres',password:cfg.adminPassword,database:'drivematch'}),results=[];
class Client {
 cookie='';csrf='';
 async req(path,body,options={}){
  const r=await fetch('http://api:3001/api/v1'+path,{method:options.method||(body===undefined?'GET':'POST'),headers:{Origin:'http://localhost:7180',Cookie:this.cookie,'X-CSRF-Token':this.csrf,'Content-Type':Buffer.isBuffer(body)?'application/octet-stream':'application/json'},body:body===undefined?undefined:Buffer.isBuffer(body)?body:JSON.stringify(body)});
  if(r.headers.getSetCookie().length){this.cookie=r.headers.getSetCookie().map(v=>v.split(';')[0]).join('; ');this.csrf=this.cookie.match(/dm_csrf=([^;]+)/)?.[1]||'';}
  assert.ok(options.status?r.status===options.status:r.ok,path+': unexpected HTTP '+r.status);
  return options.bytes?Buffer.from(await r.arrayBuffer()):r.json();
 }
 login(boundary=true){return this.req('/session/login',{username:boundary?'boundary':'riya',password:boundary?cfg.boundaryPassword:cfg.demoPassword});}
}
const c=new Client(),other=new Client();let masters,first,samples,booking;
const detail=id=>c.req('/applications/'+id),action=(id,k,b={})=>c.req(`/applications/${id}/actions/${k}`,b);
async function prepare(customerId){
 const {id}=await c.req('/applications',{key:randomUUID(),scenarioId:masters.scenarios.find(s=>s.scenario_code==='SC01').id,customerId});
 await action(id,'profile-consent',{accept:true});await action(id,'challenge');const {code}=await action(id,'code');await action(id,'verify',{code});await action(id,'retrieve');await action(id,'quote',{priceId:masters.prices[0].id});await action(id,'evaluate',{principal:'650000.00',downPayment:'170000.00',tenure:60});const d=await detail(id);await action(id,'select',{resultId:d.results.find(r=>r.outcome==='INDICATIVE_MATCH').id});return detail(id);
}
async function reserve(d,typeId,bytes,name='sample.pdf',key=randomUUID()){return c.req(`/applications/${d.app.id}/uploads`,{key,typeId,name,size:bytes.length,mime:'application/pdf',sha256:hash(bytes)});}
async function upload(d,typeId,bytes,name){const r=await reserve(d,typeId,bytes,name);await c.req(`/uploads/${r.id}/bytes`,bytes,{method:'PUT'});return (await c.req(`/uploads/${r.id}/finalize`,{})).versionId;}
async function waitDoc(id,v){for(let i=0;i<60;i++){const d=(await detail(id)).documents.find(d=>d.id===v);if(d?.scan_status!=='PENDING')return d;await new Promise(r=>setTimeout(r,500));}throw Error('Document worker did not finish');}
async function review(d,app,fields){return c.req(`/documents/${d.id}/review`,{fields:fields||Object.fromEntries(d.fields.map(f=>[f.field_code,f.value])),reason:'Compared the exact original and this synthetic purchase.'});}
async function complete(d){const ss=await c.req(`/applications/${d.app.id}/samples`,{});for(const s of ss){const bytes=await c.req('/samples/'+s.id,undefined,{bytes:true});const v=await upload(d,s.typeId,bytes,s.name);const doc=await waitDoc(d.app.id,v);assert.equal(doc.scan_status,'CLEAN');assert.equal((await review(doc,d)).decision,'APPROVED');}return detail(d.app.id);}
async function test(id,name,fn){try{await fn();results.push({id,name,status:'PASS'});console.log('PASS',id,name);}catch(e){results.push({id,name,status:'FAIL',error:e.message});throw e;}}
async function main(){await c.login();await other.login(false);masters=await c.req('/masters');first=await prepare();
await test('S7-01','Generated samples bind actual customer, vehicle, quote and reference; no review bypass',async()=>{
 samples=await c.req(`/applications/${first.app.id}/samples`,{});assert.equal(samples.length,3);assert.equal((await detail(first.app.id)).documents.length,0);
 for(const sample of samples){const f=(await admin.query('SELECT * FROM document_fixtures WHERE id=$1',[sample.id])).rows[0];const bytes=await c.req('/samples/'+sample.id,undefined,{bytes:true});assert.equal(hash(bytes),f.sha256);assert.equal(f.fixture_version,'pdf-fixture-v2');assert.equal(f.quote_id,first.quote.id);assert.equal(f.expected_reference,first.app.dm_reference);assert.equal(f.expected_customer,first.customer.code);assert.ok(f.expected_vehicle.includes(masters.prices[0].model));assert.ok(f.created_by);
 const text=execFileSync('pdftotext',['/app/storage/'+f.object_key,'-'],{encoding:'utf8'});for(const value of [first.app.dm_reference,first.customer.name,f.expected_vehicle,'FICTIONAL DEMONSTRATION'])assert.ok(text.includes(value));await other.req('/samples/'+sample.id,undefined,{status:404});
 if(sample.name.startsWith('booking'))booking={...sample,bytes,fixture:f};}
});
await test('S7-02','Interrupted/repeated/concurrent finalize makes one version per reservation in one document',async()=>{
 const key=randomUUID(),r=await reserve(first,booking.typeId,booking.bytes,booking.name,key);assert.equal((await reserve(first,booking.typeId,booking.bytes,booking.name,key)).id,r.id);
 await c.req(`/applications/${first.app.id}/uploads`,{typeId:booking.typeId,name:booking.name,key,size:booking.bytes.length,mime:'image/png',sha256:hash(booking.bytes)},{status:400});
 await c.req(`/uploads/${r.id}/finalize`,{},{status:400});await c.req(`/uploads/${r.id}/bytes`,Buffer.from('wrong'),{method:'PUT',status:400});await c.req(`/uploads/${r.id}/bytes`,booking.bytes,{method:'PUT'});
 const r2=await reserve(first,booking.typeId,booking.bytes,booking.name);await c.req(`/uploads/${r2.id}/bytes`,booking.bytes,{method:'PUT'});
 const replies=await Promise.all([r.id,r.id,r2.id,r2.id].map(id=>c.req(`/uploads/${id}/finalize`,{})));assert.equal(replies[0].versionId,replies[1].versionId);assert.equal(replies[2].versionId,replies[3].versionId);assert.notEqual(replies[0].versionId,replies[2].versionId);
 const rows=(await admin.query('SELECT d.id,v.version,v.sha256 FROM documents d JOIN document_versions v ON v.document_id=d.id WHERE d.application_id=$1 ORDER BY v.version',[first.app.id])).rows;assert.equal(new Set(rows.map(r=>r.id)).size,1);assert.deepEqual(rows.map(r=>r.version),[1,2]);assert.ok(rows.every(r=>r.sha256===hash(booking.bytes)));
 assert.deepEqual((await detail(first.app.id)).documents.map(d=>d.version),[2,1],'The screen must choose the newest version after concurrent finalize, regardless of transaction start timestamps.');
});
await test('S7-03','Exact-hash OCR provenance, scan signatures and immutable originals/reviews',async()=>{
 const latest=(await detail(first.app.id)).documents[0];const d=await waitDoc(first.app.id,latest.id);assert.equal(d.scan_status,'CLEAN');assert.equal(d.extraction.input_sha256,d.sha256);assert.equal(d.extraction.fixture_id,booking.id);assert.equal(d.extraction.engine_version,'pdf-fixture-v2');assert.ok(d.fields.every(f=>f.confidence===null&&f.bounding_box===null&&f.page===1));assert.ok(d.scan.engine_version&&d.scan.signature_version&&d.scan.scanned_at);assert.equal((await review(d,first)).decision,'APPROVED');
 const updated=(await detail(first.app.id)).documents.find(x=>x.id===d.id);assert.ok(updated.review.reviewer&&updated.review.assigned_user_id&&updated.review.completed_at&&updated.review.notes);
 for(const [q,params] of [['UPDATE document_versions SET sha256=$1 WHERE id=$2',['0'.repeat(64),d.id]],['UPDATE document_reviews SET notes=$1 WHERE id=$2',['replace history',updated.review.id]],['UPDATE document_fixtures SET expected_reference=$1 WHERE id=$2',['other',booking.id]],['UPDATE ocr_jobs SET engine_version=$1 WHERE id=$2',['invented',d.extraction.id]]])await assert.rejects(()=>admin.query(q,params),/immutable|Immutable/);
 await other.req(`/documents/${d.id}/original`,undefined,{status:404});
});
await test('S7-04','Unknown hash with a fixture filename requires manual transcription; corrections remain separate',async()=>{
 const pdf=await PDFDocument.load(booking.bytes);pdf.setSubject('Unknown scanned specimen '+randomUUID());const bytes=Buffer.from(await pdf.save());const v=await upload(first,booking.typeId,bytes,booking.name);const d=await waitDoc(first.app.id,v);assert.equal(d.extraction.engine,'MANUAL_TRANSCRIPTION_REQUIRED');assert.equal(d.extraction.fixture_id,null);assert.ok(d.fields.every(f=>!f.value&&f.page===null&&f.confidence===null&&f.bounding_box===null));
 const fields={reference:first.app.dm_reference,customer:first.customer.code,amount:'650000.00',date:'2026-02-30'};await c.req(`/documents/${v}/review`,{fields,reason:'Manual transcription from exact original.'},{status:400});fields.date='2026-10-22';assert.equal((await review(d,first,fields)).decision,'APPROVED');const next=(await detail(first.app.id)).documents.find(x=>x.id===v);assert.ok(next.fields.every(f=>!f.value));assert.equal(next.reviewedFields.find(f=>f.field==='reference').value,first.app.dm_reference);
});
await test('S7-05','Wrong document type or second purchase cannot override known critical source mismatch',async()=>{
 const type=first.requirements.find(r=>r.code==='APPLICATION').document_type_id;let v=await upload(first,type,booking.bytes,'application.pdf');let d=await waitDoc(first.app.id,v);assert.equal((await review(d,first)).decision,'CRITICAL_MISMATCH');
 const second=await prepare(first.customer.id);assert.notEqual(second.app.dm_reference,first.app.dm_reference);v=await upload(second,booking.typeId,booking.bytes,'booking.pdf');d=await waitDoc(second.app.id,v);const fields=Object.fromEntries(d.fields.map(f=>[f.field_code,f.value]));fields.reference=second.app.dm_reference;assert.equal((await review(d,second,fields)).decision,'CRITICAL_MISMATCH');assert.equal((await detail(second.app.id)).documents[0].match.status,'BLOCKED');assert.equal((await c.req(`/applications/${second.app.id}/preflight`)).ready,false);
});
await test('S7-06','Replacement preserves earlier bytes and invalidates exact-version review and sharing permission',async()=>{
 first=await complete(first);const p=await c.req(`/applications/${first.app.id}/preflight`);for(const purpose of ['DEALER_SHARE','BANK_SHARE'])await c.req(`/applications/${first.app.id}/sharing`,{purpose,accept:true,scopeHash:p.scopeHash});assert.equal((await c.req(`/applications/${first.app.id}/preflight`)).ready,true);
 const old=first.documents.find(d=>d.document_type_id===booking.typeId);const object=(await admin.query('SELECT object_key,sha256 FROM document_versions WHERE id=$1',[old.id])).rows[0];const before=hash(objectRead(object.object_key));const v=await upload(first,booking.typeId,booking.bytes,booking.name);await waitDoc(first.app.id,v);await c.req(`/documents/${old.id}/review`,{fields:Object.fromEntries(old.fields.map(f=>[f.field_code,f.value])),reason:'Old version must not approve a replacement.'},{status:400});assert.equal(hash(objectRead(object.object_key)),before);assert.equal((await c.req(`/applications/${first.app.id}/preflight`)).ready,false);assert.ok(!(await detail(first.app.id)).consents.some(c=>['BANK_SHARE','DEALER_SHARE'].includes(c.purpose)&&c.status==='GRANTED'));
});
await test('S7-07','Separate recipient grants; exact field/document projections include dealer only where allowed',async()=>{
 first=await complete(first);let p=await c.req(`/applications/${first.app.id}/preflight`);await c.req(`/applications/${first.app.id}/sharing`,{purpose:'DEALER_SHARE',accept:true,scopeHash:p.scopeHash});await c.req(`/applications/${first.app.id}/submit`,{key:randomUUID(),scopeHash:p.scopeHash},{status:409});await c.req(`/applications/${first.app.id}/sharing`,{purpose:'BANK_SHARE',accept:true,scopeHash:p.scopeHash});await c.req(`/applications/${first.app.id}/submit`,{key:randomUUID(),scopeHash:p.scopeHash});
 const snap=(await admin.query('SELECT * FROM application_submission_snapshots WHERE application_id=$1',[first.app.id])).rows[0],content=privateRead(snap.object_key,snap.sha256);const rows=(await admin.query('SELECT s.* FROM outbound_submissions s JOIN outbound_events e ON e.id=s.event_id WHERE e.application_id=$1',[first.app.id])).rows;assert.equal(rows.length,2);
 for(const row of rows){const payload=privateRead(row.payload_key,row.payload_hash);assert.equal(row.payload_schema_version,'allowlist-v2');assert.deepEqual(Object.keys(payload.customer).sort(),['code','contact','name']);assert.ok(!payload.vehicle.tenant_id&&!payload.vehicle.created_by&&!payload.selectedBank.id);assert.deepEqual(payload.documents.map(d=>d.type).sort(),row.target==='CRM'?['BOOKING','TOKEN']:['APPLICATION']);if(row.target==='CRM'){assert.equal(payload.financialSummary,undefined);assert.equal(payload.dealer,undefined);}else{assert.equal(payload.dealer.name,'Demo Motors');assert.equal(payload.financialSummary.netIncome,first.financialProfile.net_income);}
 const policy=(await admin.query('SELECT definition FROM recipient_policy_versions WHERE id=$1',[content.scope.recipientPolicies[row.target].id])).rows[0].definition;const poisoned=structuredClone(content);poisoned.customer.otp='DO_NOT_SHARE';poisoned.vehicle.secret='DO_NOT_SHARE';poisoned.financialSummary.rawReport='DO_NOT_SHARE';assert.ok(!JSON.stringify(projectRecipient(poisoned,policy)).includes('DO_NOT_SHARE'));assert.throws(()=>policySchema.parse({...policy,fields:[...policy.fields,'customer.otp']}));
 }
});
await test('S7-09','Regenerated checklist and changed quotation cannot silently reuse old confirmation',async()=>{
 const fresh=await complete(await prepare());await action(fresh.app.id,'quote',{priceId:fresh.quote.price_id});await action(fresh.app.id,'evaluate',{principal:'650000.00',downPayment:'170000.00',tenure:60});const changed=await detail(fresh.app.id);await action(fresh.app.id,'select',{resultId:changed.results.find(r=>r.outcome==='INDICATIVE_MATCH').id});const pre=await c.req(`/applications/${fresh.app.id}/preflight`);assert.equal(pre.ready,false);assert.ok(pre.blockers.some(b=>b.step===3));
 assert.equal((await review(fresh.documents[0],fresh)).decision,'CRITICAL_MISMATCH');await complete(await detail(fresh.app.id));assert.ok((await c.req(`/applications/${fresh.app.id}/preflight`)).blockers.every(b=>b.step===4));
});
await test('S7-08','Changed stored hash fails access and preflight; originals restored after isolated corruption check',async()=>{
 const isolated=await complete(await prepare());const d=isolated.documents[0],v=(await admin.query('SELECT * FROM document_versions WHERE id=$1',[d.id])).rows[0],path='/app/storage/'+v.object_key,original=fs.readFileSync(path);
 try{fs.writeFileSync(path,Buffer.from('ISOLATED HASH TEST'));await c.req(`/documents/${d.id}/original`,undefined,{status:409});const pre=await c.req(`/applications/${isolated.app.id}/preflight`);assert.ok(pre.blockers.some(b=>b.message.includes('integrity')));assert.equal(pre.ready,false);}finally{fs.writeFileSync(path,original);}
 assert.equal(hash(fs.readFileSync(path)),v.sha256);
});
}
main().catch(e=>{console.error(e.message);process.exitCode=1}).finally(async()=>{fs.writeFileSync('/evidence/document-results.json',JSON.stringify({at:new Date().toISOString(),mode:'DEMO/LOCAL_SIMULATOR',scope:'Only newly created boundary-tenant purchases; real ClamAV, fixture/manual OCR; no partner acceptance',results},null,2));await admin.end();await db.destroy();});
