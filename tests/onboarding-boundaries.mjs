// Runs inside an existing DriveMatch container. Its private input is never logged.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {randomUUID} from 'node:crypto';
import {Pool} from 'pg';
import {Kysely,PostgresDialect} from 'kysely';
import {db as runtimeDb} from '/app/dist/shared/platform.js';
import {guardEnvironment,simulationBoundary,sendLocalIntake} from '/app/dist/modules/simulation/service.js';
import {hasCurrentCustomerAssurance} from '/app/dist/shared/customer-assurance.js';
import {lookupCustomer} from '/app/dist/modules/customer/lookup.js';
const input=JSON.parse(fs.readFileSync(0,'utf8')),results=[];
const admin=new Kysely({dialect:new PostgresDialect({pool:new Pool({host:'postgres',user:'postgres',password:input.adminPassword,database:'drivematch'})})});
const rollback=new Error('ROLLBACK_ISOLATED_TEST_ROWS');
try {
 await admin.transaction().execute(async tx=>{
  const source=await tx.selectFrom('simulation_settings').selectAll().where('branch_id','=',input.branch).where('active','=',true).executeTakeFirstOrThrow();
  const owner=await tx.selectFrom('dealer_branches').selectAll().where('id','=',input.branch).executeTakeFirstOrThrow();
  const fixture=async(overrides={})=>{
   const branch=randomUUID();
   await tx.insertInto('dealer_branches').values({...owner,id:branch,code:'ONBOARDING-'+branch,name:'Isolated onboarding check'}).execute();
   await tx.insertInto('simulation_settings').values({...source,id:randomUUID(),branch_id:branch,otp_enabled:false,identity_enabled:false,...overrides}).execute();
   return branch;
  };
  const branch=await fixture();
  await simulationBoundary(tx,branch,source.dataset_id,[]);await simulationBoundary(tx,branch,source.dataset_id);
  results.push({id:'BOUND01',status:'PASS',name:'Lookup and ordinary workflow do not require obsolete OTP/identity capabilities'});
  await assert.rejects(simulationBoundary(tx,branch,source.dataset_id,['otp']),/otp simulator is disabled/);
  await assert.rejects(simulationBoundary(tx,branch,source.dataset_id,['identity']),/identity simulator is disabled/);
  results.push({id:'BOUND02',status:'PASS',name:'Legacy verification capabilities still fail closed when disabled'});
  const financeOff=await fixture({eligibility_enabled:false,offer_enabled:false});
  await simulationBoundary(tx,financeOff,source.dataset_id,[]);
  await assert.rejects(simulationBoundary(tx,financeOff,source.dataset_id),/eligibility simulator is disabled/);
  const inactive=await fixture({active:false});
  await assert.rejects(simulationBoundary(tx,inactive,source.dataset_id,[]),/disabled or does not match/);
  await assert.rejects(simulationBoundary(tx,branch,randomUUID(),[]),/disabled or does not match/);
  results.push({id:'BOUND03',status:'PASS',name:'Finance flags, active dataset and matching branch/dataset remain guarded'});
  throw rollback;
 }).catch(e=>{if(e!==rollback)throw e;});
 const original={DM_MODE:process.env.DM_MODE,BUSINESS_PROVIDER:process.env.BUSINESS_PROVIDER,CANONICAL_ORIGIN:process.env.CANONICAL_ORIGIN};
 try {
  for(const invalid of [{DM_MODE:'PRODUCTION'},{BUSINESS_PROVIDER:'LIVE'},{CANONICAL_ORIGIN:'https://example.invalid'}]){
   Object.assign(process.env,original,invalid);
   assert.throws(()=>guardEnvironment());
   await assert.rejects(()=>lookupCustomer({},{}));
   await assert.rejects(()=>hasCurrentCustomerAssurance(null,randomUUID(),undefined));
   await assert.rejects(()=>sendLocalIntake(null,'',{},'','',1));
  }
 }finally{Object.assign(process.env,original);}
 results.push({id:'BOUND04',status:'PASS',name:'Non-demo, live-provider and non-loopback settings rejected by lookup, assurance and outbound adapter'});
 console.log(JSON.stringify(results));
}finally{await admin.destroy();await runtimeDb.destroy();}
