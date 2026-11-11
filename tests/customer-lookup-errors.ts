import {saveLookup} from './lookup-save-helper.js';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {mkdirSync,writeFileSync} from 'node:fs';
import {Client} from './integration.js';
import {customerNotFoundMessage,customerLookupUnavailableMessage} from '../api/src/modules/customer/identifier.js';
const root=process.env.DM_TEST_EVIDENCE_DIR||'test-results/customer-errors-20261105',evidence:any[]=[],client=new Client(),since=new Date().toISOString();
const sql=(query:string)=>execFileSync('docker',['compose','exec','-T','postgres','psql','-U','postgres','-d','drivematch','-At','-v','ON_ERROR_STOP=1','-c',query],{encoding:'utf8',windowsHide:true}).trim();
const counts=()=>sql("select json_build_array((select count(*) from customers),(select count(*) from finance_applications),(select count(*) from customer_financial_profiles),(select count(*) from application_customer_lookups),(select count(*) from audit_events))");
async function check(id:string,name:string,fn:()=>Promise<unknown>){try{const result=await fn();evidence.push({id,name,status:'PASS',result});console.log('PASS '+id+' '+name);}catch(e){evidence.push({id,name,status:'FAIL',message:(e as Error).message});throw e;}}
async function main(){
 await client.login();
 await check('ERROR01','Rejected inputs create no customer, application, profile, lookup or audit records',async()=>{
  const before=counts();
  for(const identifier of ['bad','00000O0001','DEMOA-0001A']){const r=await client.request('/customer-lookups',{identifier,key:randomUUID()},{status:400});assert.equal(r.fieldErrors[0].field,'identifier');assert.ok(!JSON.stringify(r).includes(identifier));}
  for(const identifier of ['0000987654','000098765431','DEMOZ9999Z']){const r=await client.request('/customer-lookups',{identifier,key:randomUUID()},{status:404});assert.equal(r.message,customerNotFoundMessage);assert.ok(!JSON.stringify(r).includes(identifier));}
  assert.equal(counts(),before);
 });
 let id:string;
 await check('ERROR02','Profile responses mask Aadhaar/PAN; no raw lookup identifier in saved evidence',async()=>{
  const found=await saveLookup(client,'DEMOA0001A');id=found.id;
  const d=await client.request('/applications/'+id);assert.equal(d.customer.aadhaarMasked,'•••• •••• 0001');assert.equal(d.customer.panMasked,'••••••001A');
  assert.ok(!JSON.stringify(d.customer).includes('DEMOA0001A'));assert.ok(!JSON.stringify(d.customer).includes('000000000001'));assert.equal(d.savedSelection.identifier,'DEMOA0001A');assert.equal(d.customer.name,'Asha');
  assert.equal(sql(`select count(*) from audit_events where after_redacted::text like '%DEMOA0001A%' or after_redacted::text like '%000098765431%' or after_redacted::text like '%DEMOZ9999Z%'`),'0');
  return {application:id};
 });
 await check('ERROR03','Session, CSRF and tenant/branch access remain server enforced',async()=>{
  await new Client().request('/customer-lookups',{identifier:'DEMOA0001A',key:randomUUID()},{status:401});
  await client.request('/customer-lookups',{identifier:'DEMOA0001A',key:randomUUID()},{headers:{'X-CSRF-Token':'invalid'},status:403});
  await client.request('/customer-lookups',{identifier:'DEMOA0001A',key:randomUUID(),branchId:randomUUID()},{status:400});
  const other=new Client();await other.login(true);await other.request('/applications/'+id,undefined,{status:404});await other.request(`/applications/${id}/customer-lookup`,{identifier:'DEMOA0001A'},{status:404});await other.request('/session/logout',{});
 });
 await check('ERROR04','Database prevents ambiguous branch identifiers without changing any stored row',async()=>{
  const result=sql(`DO $$ BEGIN BEGIN INSERT INTO simulation_customer_identifiers(id,tenant_id,branch_id,profile_id,identifier_type,lookup_digest,sample_value,seed_version,active) SELECT gen_random_uuid(),tenant_id,branch_id,profile_id,identifier_type,lookup_digest,sample_value,seed_version,active FROM simulation_customer_identifiers LIMIT 1; RAISE EXCEPTION 'Duplicate identifier was incorrectly permitted'; EXCEPTION WHEN unique_violation THEN NULL; END; END $$;`);
  assert.equal(result,'DO');
 });
 await check('ERROR05','Actual connection refusal returns a safe retryable service error; working database untouched',async()=>{
  const before=counts();
  const script="import assert from 'node:assert/strict';import {randomUUID} from 'node:crypto';import {lookupCustomer} from './dist/modules/customer/lookup.js';import {db} from './dist/shared/platform.js';try{await assert.rejects(()=>lookupCustomer({tenant:randomUUID(),user:randomUUID(),branch:randomUUID(),session:randomUUID(),csrf:'test',name:'test'},{identifier:'DEMOZ9999Z',key:randomUUID()}),e=>e.getStatus()===503&&!JSON.stringify(e.getResponse()).includes('DEMOZ9999Z'));console.log('SAFE_503');}finally{await db.destroy();}";
  const result=execFileSync('docker',['compose','exec','-T','-e','DB_HOST=127.0.0.1','-e','DB_PORT=1','api','node','--input-type=module','-e',script],{encoding:'utf8',windowsHide:true,timeout:15000});assert.equal(result.trim(),'SAFE_503');assert.equal(counts(),before);
  return {failure:'Isolated child process loopback connection refusal',expectedMessage:customerLookupUnavailableMessage};
 });
 await check('ERROR06','Failed-lookup canaries absent from local API/web/worker logs',async()=>{
  const logs=execFileSync('docker',['compose','logs','--no-color','--since',since,'api','web','worker'],{encoding:'utf8',windowsHide:true});
  for(const canary of ['0000987654','000098765431','DEMOZ9999Z'])assert.ok(!logs.includes(canary));
 });
 await client.request('/session/logout',{});
}
main().catch(e=>{console.error((e as Error).message);process.exitCode=1;}).finally(()=>{mkdirSync(root,{recursive:true});writeFileSync(root+'/api.json',JSON.stringify({at:new Date().toISOString(),command:'npx tsx tests/customer-lookup-errors.ts',origin:'http://localhost:7180',dataset:'PHASE1/v1 + CUSTOMER_LOOKUP/v1',migrations:'001–009',evidence},null,2));});
