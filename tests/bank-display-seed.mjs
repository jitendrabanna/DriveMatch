// Isolated synthetic tenant inside a rolled-back transaction; never edits presenter records.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {Pool} from 'pg';
import {loadBankDisplaySeed,validateBankDisplaySeed,importBankDisplaySeed} from '../dist/bank-display-seed.js';
import {seedId} from '../dist/seed.js';
const cfg=JSON.parse(fs.readFileSync('/run/bootstrap.json','utf8')),db=new Pool({host:'postgres',database:'drivematch',user:'postgres',password:cfg.adminPassword}),results=[];
const c=await db.connect(),key='bank-display-test-'+randomUUID(),tenant=seedId(key),pack=loadBankDisplaySeed();
async function test(id,fn){await fn();results.push({id,status:'PASS'});console.log('PASS '+id);}
const rows=async()=> (await c.query('SELECT * FROM banks WHERE tenant_id=$1 ORDER BY id',[tenant])).rows;
try{
 await c.query('BEGIN');await c.query("INSERT INTO tenants(id,code,name,environment) VALUES($1,$2,'Isolated name test','DEMO')",[tenant,key]);
 for(const bank of pack.seed.banks)await c.query('INSERT INTO banks(id,tenant_id,code,name) VALUES($1,$2,$3,$4)',[seedId(key+bank.key),tenant,bank.code,bank.previousName]);
 const original=await rows();
 await test('BANK_SEED01_STRICT_INPUT',async()=>{for(const mutate of [s=>s.banks[0].key='X',s=>s.banks[1].key='A',s=>s.banks[0].code='LIVE-A',s=>s.banks[0].rate='7.5',s=>s.banks[0].url='https://example.org',s=>s.classification='LIVE']){const x=structuredClone(pack.seed);mutate(x);assert.throws(()=>validateBankDisplaySeed(x));}});
 await test('BANK_SEED02_CONFLICT_FAILS_BEFORE_ANY_NAME_WRITE',async()=>{await c.query('UPDATE banks SET name=$1 WHERE id=$2',['Custom preserved name',seedId(key+'C')]);const before=await rows();await assert.rejects(()=>importBankDisplaySeed(c,key,pack),/source mismatch/);assert.deepEqual(await rows(),before);assert.equal((await c.query('SELECT count(*) FROM seed_installations WHERE tenant_id=$1',[tenant])).rows[0].count,'0');await c.query('UPDATE banks SET name=$1 WHERE id=$2',['Demo Bank C',seedId(key+'C')]);});
 await test('BANK_SEED03_NAMES_ONLY_STABLE_IDS',async()=>{await importBankDisplaySeed(c,key,pack);for(const bank of await rows()){const source=pack.seed.banks.find(b=>seedId(key+b.key)===bank.id);assert.equal(bank.name,source.displayName);assert.deepEqual({...bank,name:original.find(b=>b.id===bank.id).name},original.find(b=>b.id===bank.id));}});
 await test('BANK_SEED04_REPEAT_AND_CHECKSUM',async()=>{const before=await rows(),installed=(await c.query('SELECT * FROM seed_installations WHERE tenant_id=$1',[tenant])).rows;await importBankDisplaySeed(c,key,pack);assert.deepEqual(await rows(),before);assert.deepEqual((await c.query('SELECT * FROM seed_installations WHERE tenant_id=$1',[tenant])).rows,installed);await assert.rejects(()=>importBankDisplaySeed(c,key,{...pack,sha256:'0'.repeat(64)}),/checksum mismatch/);assert.deepEqual(await rows(),before);});
 await test('BANK_SEED05_NON_DEMO_DENIED',async()=>{const other=key+'-not-demo';await c.query("INSERT INTO tenants(id,code,name,environment) VALUES($1,$2,'Isolated denied tenant','PRODUCTION')",[seedId(other),other]);await assert.rejects(()=>importBankDisplaySeed(c,other,pack),/local demo tenant/);});
}catch(e){console.error(e.message);results.push({id:'UNEXPECTED',status:'FAIL',message:e.message});process.exitCode=1;}
finally{await c.query('ROLLBACK');c.release();await db.end();fs.writeFileSync('/evidence/bank-seed-results.json',JSON.stringify({at:new Date().toISOString(),mode:'LOCAL_SIMULATOR',isolation:'new tenant, all records rolled back',results},null,2));}
