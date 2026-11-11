// Read-only evidence check in the DriveMatch API container, using exact IDs
// created by this run's Review API suite. Never prints private payload content.
import assert from 'node:assert/strict';
import {privateRead,db,pool} from '/app/dist/shared/platform.js';
import {projectRecipient,policySchema,policyHash} from '/app/dist/recipient-policy.js';
const tenantId=process.argv[2],ids=process.argv.slice(3);
assert.match(tenantId,/^[a-f0-9-]{36}$/);
assert.ok(ids.length>0&&ids.length<=10&&ids.every(id=>/^[a-f0-9-]{36}$/.test(id)));
const client=await pool.connect(),results=[];
try{
 await client.query('BEGIN READ ONLY');
 await client.query("SELECT set_config('app.tenant_id',$1,true)",[tenantId]);
 for(const id of ids){
  const app=(await client.query('SELECT dm_reference FROM finance_applications WHERE id=$1',[id])).rows[0];assert.ok(app?.dm_reference);
  const snap=(await client.query('SELECT object_key,sha256 FROM application_submission_snapshots WHERE application_id=$1',[id])).rows[0];
  const content=privateRead(snap.object_key,snap.sha256);
  const rows=(await client.query('SELECT s.*,e.snapshot_id FROM outbound_submissions s JOIN outbound_events e ON e.id=s.event_id WHERE e.application_id=$1 ORDER BY target',[id])).rows;
  assert.deepEqual(rows.map(r=>r.target),['BANK','CRM']);const destinations=[];
  for(const row of rows){
   const payload=privateRead(row.payload_key,row.payload_hash);assert.equal(payload.reference,app.dm_reference);assert.equal(content.reference,app.dm_reference);assert.equal(row.payload_schema_version,'allowlist-v2');
   const binding=content.scope.recipientPolicies[row.target];
   const policy=(await client.query('SELECT * FROM recipient_policy_versions WHERE id=$1',[binding.id])).rows[0];
   assert.equal(policy.sha256,binding.sha256);assert.equal(policyHash(policySchema.parse(policy.definition)),binding.sha256);assert.ok(JSON.stringify(payload)===JSON.stringify(projectRecipient(content,policy.definition)),'Stored payload must match its exact recipient projection');
   assert.deepEqual(Object.keys(payload.customer).sort(),['code','contact','name']);
   assert.deepEqual(Object.keys(payload).sort(),(row.target==='CRM'?['reference','customer','vehicle','loan','selectedBank','documents']:['reference','customer','vehicle','loan','selectedBank','documents','dealer','financialSummary']).sort());
   const documentTypes=payload.documents.map(d=>d.type).sort();assert.deepEqual(documentTypes,row.target==='CRM'?['BOOKING','TOKEN']:['APPLICATION']);
   if(row.target==='CRM'){assert.ok(payload.financialSummary===undefined&&payload.dealer===undefined,'CRM excludes bank financial summary and dealer-only bank fields');}else assert.ok(JSON.stringify(payload.financialSummary)===JSON.stringify(content.financialSummary),'Bank receives the approved aggregate summary');
   const linked=(await client.query('SELECT document_version_id FROM outbound_submission_documents WHERE submission_id=$1',[row.id])).rows.map(r=>r.document_version_id).sort();
   assert.deepEqual(linked,payload.documents.map(d=>d.version).sort());
   assert.equal(content.scope.destinations[row.target].url,`simulator://${row.target.toLowerCase()}`);
   if(row.target==='BANK')assert.equal(content.scope.destinations.BANK.bank,content.selectedBank.id);
   // Unknown/private leaves must not broaden a recipient projection.
   const poisoned=structuredClone(content),canary='PRIVATE_CANARY_DO_NOT_SHARE';
   poisoned.customer.aadhaar=canary;poisoned.customer.pan=canary;poisoned.customer.otp=canary;poisoned.financialSummary.rawReport=canary;poisoned.secret=canary;
   assert.ok(!JSON.stringify(projectRecipient(poisoned,policy.definition)).includes(canary));
   assert.throws(()=>policySchema.parse({...policy.definition,fields:[...policy.definition.fields,'customer.otp']}));
   const receipts=(await client.query('SELECT payload_hash,submission_id,receipt_reference FROM simulator_receipts WHERE idempotency_key=$1',[row.idempotency_key])).rows;
   if(row.state==='SIMULATED_SENT'){assert.equal(receipts.length,1);assert.equal(receipts[0].submission_id,row.id);assert.equal(receipts[0].payload_hash,row.payload_hash);assert.equal(receipts[0].receipt_reference,row.receipt_reference);}
   destinations.push({target:row.target,documentTypes,state:row.state,attempts:row.attempt_count,receiptCount:receipts.length,policyVersion:policy.version});
  }
  results.push({id:'RD-PAYLOAD-'+(results.length+1),status:'PASS',application:id,reference:app.dm_reference,destinations});
 }
 await client.query('COMMIT');
}finally{await client.query('ROLLBACK').catch(()=>{});client.release();await db.destroy();}
console.log(JSON.stringify({at:new Date().toISOString(),mode:'DEMO/LOCAL_SIMULATOR',checks:'Exact stored payload projection, field/document allowlists, same reference, selected bank, private-field canaries, receipt identity and no duplicate simulator receipts',results},null,2));
