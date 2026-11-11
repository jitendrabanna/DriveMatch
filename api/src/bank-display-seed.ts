import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import type {PoolClient} from 'pg';
import {z} from 'zod';
import {seedId} from './seed.js';

const schema=z.strictObject({code:z.literal('BANK_DISPLAY_NAMES'),version:z.literal(1),classification:z.literal('SYNTHETIC_ONLY'),banks:z.array(z.strictObject({key:z.enum(['A','B','C']),code:z.string(),previousName:z.string(),displayName:z.string().min(1).max(80)})).length(3)});
export function validateBankDisplaySeed(input:unknown){
 const seed=schema.parse(input);
 if(new Set(seed.banks.map(b=>b.key)).size!==3||new Set(seed.banks.map(b=>b.displayName)).size!==3||seed.banks.some(b=>b.code!==`DEMO-${b.key}`||b.previousName!==`Demo Bank ${b.key}`))throw Error('Bank display seed requires three unique source-matched demo banks');
 return seed;
}
export function loadBankDisplaySeed(){const bytes=readFileSync('seeds/bank-display-names-v1.json');if(bytes.length>4096)throw Error('Bank display seed too large');return {seed:validateBankDisplaySeed(JSON.parse(bytes.toString('utf8'))),sha256:createHash('sha256').update(bytes).digest('hex')};}
export async function importBankDisplaySeed(c:PoolClient,tenantKey:string,{seed,sha256}:ReturnType<typeof loadBankDisplaySeed>){
 const tenant=seedId(tenantKey),prior=(await c.query('SELECT sha256 FROM seed_installations WHERE tenant_id=$1 AND code=$2 AND version=$3',[tenant,seed.code,seed.version])).rows[0];
 if(prior){if(prior.sha256!==sha256)throw Error('Bank display seed checksum mismatch; publish a new version');return;}
 if((await c.query('SELECT environment FROM tenants WHERE id=$1',[tenant])).rows[0]?.environment!=='DEMO')throw Error('Bank display names require the local demo tenant');
 // Bootstrap owns one transaction. Validate every source before changing any name.
 // IDs/codes, participation, prices, rates, selections and frozen evidence stay intact.
 for(const bank of seed.banks){
  const row=(await c.query('SELECT code,name FROM banks WHERE tenant_id=$1 AND id=$2 FOR UPDATE',[tenant,seedId(tenantKey+bank.key)])).rows[0];
  if(!row||row.code!==bank.code||![bank.previousName,bank.displayName].includes(row.name))throw Error('Bank display source mismatch; existing master preserved');
 }
 for(const bank of seed.banks)await c.query('UPDATE banks SET name=$1 WHERE tenant_id=$2 AND id=$3',[bank.displayName,tenant,seedId(tenantKey+bank.key)]);
 await c.query('INSERT INTO seed_installations(tenant_id,code,version,sha256,effective_anchor,row_count,adopted_existing_dataset) VALUES($1,$2,$3,$4,now(),3,true)',[tenant,seed.code,seed.version,sha256]);
}
