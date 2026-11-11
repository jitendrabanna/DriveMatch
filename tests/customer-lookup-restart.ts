import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {Client} from './integration.js';
const root=(process.env.DM_TEST_EVIDENCE_DIR||'test-results/customer-state-20261105')+'/';
const evidence=JSON.parse(readFileSync(root+'state-api.json','utf8'));
const id=evidence.evidence.find((r:any)=>r.id==='STATE09'&&r.status==='PASS').result.application;
const client=new Client();await client.login();const d=await client.request('/applications/'+id);
const state={application:d.app.id,reference:d.app.dm_reference,customer:d.customer.id,profile:d.financialProfile.id,customerReady:d.customerReady,lookup:d.customerLookup,selection:d.savedSelection,snapshot:d.snapshot.sha256,documents:d.documents.map((r:any)=>({id:r.id,sha256:r.sha256,version:r.version})),deliveries:d.deliveries.map((r:any)=>({id:r.id,state:r.state,attempts:r.attempt_count,receipt:r.receipt_reference})).sort((a:any,b:any)=>a.id.localeCompare(b.id))};
if(process.argv[2]==='capture'){writeFileSync(root+'before-restart.json',JSON.stringify(state,null,2));console.log('Captured lookup purchase and exact evidence for restart comparison.');}
else if(process.argv[2]==='verify'){assert.deepEqual(state,JSON.parse(readFileSync(root+'before-restart.json','utf8')));writeFileSync(root+'restart.json',JSON.stringify({at:new Date().toISOString(),id:'STATE11',status:'PASS',command:'capture; Start-DriveMatch.ps1 -NoBrowser; verify',expected:'same lookup/profile, reference, exact documents, snapshot and successful destination receipts/attempts',actual:state},null,2));console.log('PASS STATE11 restart and idempotent seed reapplication preserve exact evidence.');}
else throw Error('Use capture or verify.');
await client.request('/session/logout',{});
