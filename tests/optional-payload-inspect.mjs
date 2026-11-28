// Read-only container check: no credentials or document/customer content are printed.
import assert from 'node:assert/strict';
import {db,tenant,privateRead} from './dist/shared/platform.js';
import {projectRecipient} from './dist/recipient-policy.js';
const input=JSON.parse(await new Promise(resolve=>{let data='';process.stdin.on('data',c=>data+=c);process.stdin.on('end',()=>resolve(data));}));
try{await tenant(input.tenant,async tx=>{
 const snapshot=await tx.selectFrom('application_submission_snapshots').selectAll().where('application_id','=',input.id).executeTakeFirstOrThrow(),content=privateRead(snapshot.object_key,snapshot.sha256);
 const rows=await tx.selectFrom('outbound_submissions as s').innerJoin('outbound_events as e','e.id','s.event_id').selectAll('s').where('e.application_id','=',input.id).execute();
 assert.ok(['phase1-v4','phase1-v5'].includes(content.schema));assert.equal(content.documents.length,input.count);assert.equal(rows.length,2);
 for(const row of rows){const policy=await tx.selectFrom('recipient_policy_versions').selectAll().where('id','=',content.scope.recipientPolicies[row.target].id).executeTakeFirstOrThrow();const payload=privateRead(row.payload_key,row.payload_hash);assert.deepEqual(payload,projectRecipient(content,policy.definition));assert.equal(row.payload_schema_version,'allowlist-v3');assert.equal(payload.documents.length,row.target==='CRM'?input.count:0);assert.deepEqual(Object.keys(payload.customer).sort(),['code','contact','name']);
  if(row.target==='CRM')assert.equal(payload.financialSummary,undefined);else assert.deepEqual(payload.financialSummary,content.financialSummary);
  const canary=structuredClone(content);canary.customer.aadhaar='PRIVATE_CANARY';canary.customer.pan='PRIVATE_CANARY';canary.customer.otp='PRIVATE_CANARY';canary.secret='PRIVATE_CANARY';canary.financialSummary.rawReport='PRIVATE_CANARY';assert.ok(!JSON.stringify(projectRecipient(canary,policy.definition)).includes('PRIVATE_CANARY'));
 }
 console.log(JSON.stringify({application:input.id,status:'PASS',destinations:rows.map(x=>x.target),genericFiles:input.count,crmExcludesFinancialSummary:true,privateLeavesExcluded:true}));
});}finally{await db.destroy();}
