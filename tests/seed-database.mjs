// Isolated database only. This script never resets the running demonstration database.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Pool } from 'pg';
import { createHash,randomUUID } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { loadSeed,validateSeed,importSeed,seedId } from '../dist/seed.js';
const cfg=JSON.parse(fs.readFileSync('/run/bootstrap.json','utf8'));
const connection={host:'postgres',user:'postgres',password:cfg.adminPassword};
const owner=new Pool({...connection,database:'drivematch'}),name='drivematch_seed_test_'+randomUUID().replaceAll('-','');
const pool=new Pool({...connection,database:name}),results=[];
const hash=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
const {seed,sha256}=loadSeed();
const boot=()=>{const r=spawnSync(process.execPath,['dist/bootstrap.js'],{env:{...process.env,DB_NAME:name},encoding:'utf8',timeout:120000});assert.equal(r.status,0,'Isolated bootstrap failed (details retained only in private local process)');};
async function check(id,description,fn){await fn();results.push({id,description,status:'PASS'});console.log('PASS '+id);}
async function fingerprint(c){const out={};for(const {tablename} of (await c.query("SELECT tablename FROM pg_tables WHERE schemaname='public' ORDER BY tablename")).rows)out[tablename]=hash((await c.query(`SELECT row_to_json(t) AS value FROM ${tablename} t ORDER BY row_to_json(t)::text`)).rows);out.sequence=(await c.query('SELECT last_value,is_called FROM dm_reference_sequence')).rows;return out;}
let c;
try {
 assert.match(name,/^drivematch_seed_test_[a-f0-9]{32}$/);
 await owner.query('CREATE DATABASE '+name);
 await check('SEED04','Fresh migration and seed install; anchor-relative dates and no fabricated customer',async()=>{
  boot();c=await pool.connect();
  assert.equal((await c.query('SELECT count(*) FROM schema_migrations')).rows[0].count,'7');
  assert.equal((await c.query('SELECT count(*) FROM customers')).rows[0].count,'0');
  assert.equal((await c.query('SELECT count(*) FROM finance_applications')).rows[0].count,'0');
  assert.equal((await c.query('SELECT count(*) FROM seed_installations')).rows[0].count,'4');
  assert.equal((await c.query('SELECT count(*) FROM vehicle_prices p JOIN seed_installations i USING(tenant_id) WHERE i.code=\'PHASE1\' AND p.valid_from=i.effective_anchor AND p.valid_to=i.effective_anchor+interval \'365 days\'')).rows[0].count,'4');
 });
 await check('SEED05','Full database reapplication equality, persisted work, sequence, credentials and intentional expiry',async()=>{
  const t=seedId('primary'),customer=randomUUID(),app=randomUUID();
  await c.query("INSERT INTO customers(id,tenant_id,branch_id,simulation_profile_id,full_name) VALUES($1,$2,$3,$4,'Isolated Demo')",[customer,t,seedId('primary-main'),seedId('primarySC01')]);
  await c.query("INSERT INTO finance_applications(id,tenant_id,draft_reference,dm_reference,customer_id,branch_id,simulation_dataset_id,scenario_code) VALUES($1,$2,'DRAFT-SEED-ISOLATED','DM-ISOLATED-1',$3,$4,$5,'SC01')",[app,t,customer,seedId('primary-main'),seedId('primary-dataset')]);
  await c.query("INSERT INTO customer_financial_profiles(tenant_id,customer_id,version,net_income,other_income,data_source) VALUES($1,$2,1,90000,NULL,'DECLARED_DEMO')",[t,customer]);
  await c.query("UPDATE bank_offers SET valid_to=now()-interval '1 day' WHERE id=$1",[seedId('primaryofferC')]);
  await c.query("SELECT nextval('dm_reference_sequence')");
  const before=await fingerprint(c);boot();boot();const after=await fingerprint(c);assert.deepEqual(after,before);
 });
 await check('SEED06','Same-version content change fails closed and leaves all persisted rows intact',async()=>{
  const before=await fingerprint(c);await c.query('BEGIN');
  await assert.rejects(()=>importSeed(c,'primary',seed,'f'.repeat(64)),/checksum mismatch/);await c.query('ROLLBACK');
  assert.deepEqual(await fingerprint(c),before);
 });
 await check('SEED07','Tenant foreign keys, current/version uniqueness, global references and immutable sources/audit',async()=>{
  const t=seedId('primary'),customer=(await c.query('SELECT id FROM customers LIMIT 1')).rows[0].id;
  const cases=[
   ['23503','INSERT INTO customers(tenant_id,branch_id) VALUES($1,$2)',[t,seedId('boundary-main')]],
   ['23505',"INSERT INTO finance_applications(tenant_id,draft_reference,dm_reference) VALUES($1,'DRAFT-SECOND','DM-ISOLATED-1')",[seedId('boundary')]],
   ['23505','INSERT INTO customer_financial_profiles(tenant_id,customer_id,version) VALUES($1,$2,2)',[t,customer]],
   ['23505','INSERT INTO customer_financial_profiles(tenant_id,customer_id,version,is_current) VALUES($1,$2,1,false)',[t,customer]],
   ['23505',"INSERT INTO simulation_datasets(tenant_id,code,version) VALUES($1,'PHASE1',1)",[t]],
   ['23505','INSERT INTO simulation_settings(tenant_id,branch_id,version,active) VALUES($1,$2,2,true)',[t,seedId('primary-main')]],
   ['P0001','UPDATE simulation_customer_profiles SET net_income=1 WHERE id=$1',[seedId('primarySC01')]],
   ['P0001',"UPDATE simulation_datasets SET name='Edited in place' WHERE id=$1",[seedId('primary-dataset')]],
   ['P0001','UPDATE simulation_settings SET otp_max_attempts=99 WHERE id=$1',[seedId('primary-settings')]],
  ];
  for(const [code,sql,params] of cases){await c.query('BEGIN');await assert.rejects(()=>c.query(sql,params),e=>e.code===code);await c.query('ROLLBACK');}
  const audit=(await c.query("INSERT INTO audit_events(tenant_id,action) VALUES($1,'ISOLATED_TEST') RETURNING id",[t])).rows[0].id;
  await c.query('BEGIN');await assert.rejects(()=>c.query("UPDATE audit_events SET action='CHANGED' WHERE id=$1",[audit]),e=>e.code==='P0001');await c.query('ROLLBACK');
  await c.query('BEGIN');await c.query('SET LOCAL ROLE drivematch_runtime');await c.query("SELECT set_config('app.tenant_id',$1,true)",[t]);
  assert.equal((await c.query('SELECT count(*) FROM simulation_scenario_behaviors WHERE tenant_id<>$1',[t])).rows[0].count,'0');
  await assert.rejects(()=>c.query('UPDATE simulation_customer_profiles SET net_income=1'),e=>e.code==='42501');await c.query('ROLLBACK');
 });
 await check('SEED08','Intentional expired source dates and unknowns survive installation/reapplication in isolated copy',async()=>{
  // Separate new tenant: no existing seed rows or application data can be replaced.
  const key='isolated-expiry',t=seedId(key);await c.query("INSERT INTO tenants(id,code,name,environment) VALUES($1,$2,'Isolated expiry fixture','DEMO')",[t,key]);
  await c.query('INSERT INTO dealer_branches(id,tenant_id) VALUES($1,$2)',[seedId(key+'-main'),t]);await c.query('INSERT INTO roles(id,tenant_id) VALUES($1,$2)',[seedId(key+'-role'),t]);
  const changed=structuredClone(seed),expired=changed.records.find(r=>r.key==='offerC').values;expired.valid_from={daysFromInstallation:-30};expired.valid_to={daysFromInstallation:-1};changed.records.find(r=>r.key==='SC08').values.other_income=null;
  validateSeed(changed);await c.query('BEGIN');await importSeed(c,key,changed,hash(changed));await c.query('COMMIT');
  const saved=(await c.query('SELECT valid_to,valid_to<now() AS expired FROM bank_offers WHERE id=$1',[seedId(key+'offerC')])).rows[0];assert.equal(saved.expired,true);
  await c.query('BEGIN');await importSeed(c,key,changed,hash(changed));await c.query('COMMIT');
  assert.deepEqual((await c.query('SELECT valid_to FROM bank_offers WHERE id=$1',[seedId(key+'offerC')])).rows[0].valid_to,saved.valid_to);
  assert.equal((await c.query('SELECT other_income FROM simulation_customer_profiles WHERE id=$1',[seedId(key+'SC08')])).rows[0].other_income,null);
 });
 await check('S12-DB1','Migration 006 keeps original/provenance/review identity immutable and document ownership unique',async()=>{
  const t=seedId('primary'),app=(await c.query('SELECT id FROM finance_applications LIMIT 1')).rows[0].id,type=(await c.query('SELECT id FROM document_types WHERE tenant_id=$1 LIMIT 1',[t])).rows[0].id;
  const doc=(await c.query('INSERT INTO documents(tenant_id,application_id,document_type_id) VALUES($1,$2,$3) RETURNING id',[t,app,type])).rows[0].id;
  const v=(await c.query("INSERT INTO document_versions(tenant_id,document_id,version,sha256,object_key,scan_status) VALUES($1,$2,1,$3,'isolated-no-object','QUARANTINED') RETURNING id",[t,doc,'a'.repeat(64)])).rows[0].id;
  const f=(await c.query("INSERT INTO document_fixtures(tenant_id,application_id,sha256) VALUES($1,$2,$3) RETURNING id",[t,app,'a'.repeat(64)])).rows[0].id;
  const o=(await c.query('INSERT INTO ocr_jobs(tenant_id,document_version_id,fixture_id,input_sha256) VALUES($1,$2,$3,$4) RETURNING id',[t,v,f,'a'.repeat(64)])).rows[0].id;
  const review=(await c.query("INSERT INTO document_reviews(tenant_id,document_version_id,ocr_job_id,notes) VALUES($1,$2,$3,'Original reason') RETURNING id",[t,v,o])).rows[0].id;
  for(const [q,p,code] of [
   ['INSERT INTO documents(tenant_id,application_id,document_type_id) VALUES($1,$2,$3)',[t,app,type],'23505'],
   ["UPDATE document_versions SET sha256=repeat('b',64) WHERE id=$1",[v],'P0001'],
   ["UPDATE document_fixtures SET expected_reference='changed' WHERE id=$1",[f],'P0001'],
   ["UPDATE ocr_jobs SET input_sha256=repeat('b',64) WHERE id=$1",[o],'P0001'],
   ["UPDATE document_reviews SET notes='changed' WHERE id=$1",[review],'P0001'],
   ['DELETE FROM document_versions WHERE id=$1',[v],'P0001']
  ]){await c.query('BEGIN');await assert.rejects(()=>c.query(q,p),e=>e.code===code);await c.query('ROLLBACK');}
  assert.equal((await c.query('SELECT sha256 FROM document_versions WHERE id=$1',[v])).rows[0].sha256,'a'.repeat(64));
 });
 await check('S12-DB2','Migration 007 requires exactly two destinations, immutable bindings, valid states and unique attempts',async()=>{
  const t=seedId('primary');await c.query('BEGIN');await c.query('INSERT INTO outbound_events(tenant_id,event_key) VALUES($1,$2)',[t,randomUUID()]);await assert.rejects(()=>c.query('SET CONSTRAINTS ALL IMMEDIATE'),e=>e.code==='P0001');await c.query('ROLLBACK');
  await c.query('BEGIN');const event=(await c.query('INSERT INTO outbound_events(tenant_id,event_key) VALUES($1,$2) RETURNING id',[t,randomUUID()])).rows[0].id;
  let sub;for(const target of ['CRM','BANK'])sub=(await c.query("INSERT INTO outbound_submissions(tenant_id,event_id,target,idempotency_key,state,payload_hash) VALUES($1,$2,$3,$4,'QUEUED',$5) RETURNING id",[t,event,target,randomUUID(),'a'.repeat(64)])).rows[0].id;await c.query('COMMIT');
  await c.query('INSERT INTO outbound_delivery_attempts(tenant_id,submission_id,attempt_number) VALUES($1,$2,1)',[t,sub]);
  for(const [q,p,code] of [
   ['INSERT INTO outbound_delivery_attempts(tenant_id,submission_id,attempt_number) VALUES($1,$2,1)',[t,sub],'23505'],
   ['UPDATE outbound_submissions SET attempt_count=4 WHERE id=$1',[sub],'23514'],
   ["UPDATE outbound_submissions SET state='SANCTIONED' WHERE id=$1",[sub],'23514'],
   ["UPDATE outbound_submissions SET payload_hash=repeat('b',64) WHERE id=$1",[sub],'P0001'],
   ["UPDATE outbound_events SET event_type='changed' WHERE id=$1",[event],'P0001'],
   ["INSERT INTO simulator_receipts(tenant_id,submission_id,idempotency_key,acceptance_state) VALUES($1,$2,$3,'SANCTIONED')",[t,sub,randomUUID()],'23514']
  ]){await c.query('BEGIN');await assert.rejects(()=>c.query(q,p),e=>e.code===code);await c.query('ROLLBACK');}
 });
} catch(e){results.push({status:'FAIL',error:e.message});process.exitCode=1;console.error('Isolated seed/database checks failed: '+e.message);}
finally {c?.release();await pool.end();await owner.query('DROP DATABASE IF EXISTS '+name+' WITH (FORCE)');await owner.end();fs.writeFileSync('/evidence/seed-database-results.json',JSON.stringify({at:new Date().toISOString(),environment:'isolated project-owned PostgreSQL 18 database; removed after test',seedSha256:sha256,results},null,2));}
