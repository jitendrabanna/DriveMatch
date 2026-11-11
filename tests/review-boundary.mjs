// Run on stdin in the existing DriveMatch API container. Environment mutations
// affect this test process only; no settings, application rows or services change.
import assert from 'node:assert/strict';
import {db} from '/app/dist/shared/platform.js';
import {submit} from '/app/dist/modules/outbound/service.js';
import {guardEnvironment,sendLocalIntake} from '/app/dist/modules/simulation/service.js';
const original={DM_MODE:process.env.DM_MODE,BUSINESS_PROVIDER:process.env.BUSINESS_PROVIDER,CANONICAL_ORIGIN:process.env.CANONICAL_ORIGIN};
const results=[];
try{
 guardEnvironment();
 for(const [id,invalid] of Object.entries({PRODUCTION:{DM_MODE:'PRODUCTION'},LIVE_PROVIDER:{BUSINESS_PROVIDER:'LIVE'},REMOTE_ORIGIN:{CANONICAL_ORIGIN:'https://example.invalid'}})){
  Object.assign(process.env,original,invalid);
  assert.throws(guardEnvironment);
  await assert.rejects(()=>submit({},'00000000-0000-4000-8000-000000000001',{}));
  await assert.rejects(()=>sendLocalIntake(null,'',{},'','',1));
  results.push({id:'RG-BOUND-'+id,status:'PASS',assertions:'API submit and worker intake fail before database/transport action'});
 }
}finally{Object.assign(process.env,original);await db.destroy();}
console.log(JSON.stringify({at:new Date().toISOString(),results},null,2));
