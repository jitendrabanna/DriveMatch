import {createHash,createHmac} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {z} from 'zod';
import type {PoolClient} from 'pg';
import {seedId} from './seed.js';
const schema=z.strictObject({code:z.literal('CUSTOMER_LOOKUP'),version:z.literal(1),classification:z.literal('SYNTHETIC_ONLY'),customers:z.array(z.strictObject({profileCode:z.string().regex(/^SC\d{2}B?$/),mobile:z.string().regex(/^0\d{9}$/),aadhaar:z.string().regex(/^0\d{11}$/),pan:z.string().regex(/^DEMO[A-Z]\d{4}[A-Z]$/)})).min(1).max(100)});
export function loadLookupSeed(){
 const bytes=readFileSync('seeds/customer-lookup-v1.json'),seed=schema.parse(JSON.parse(bytes.toString()));
 for(const key of ['profileCode','mobile','aadhaar','pan'] as const)if(new Set(seed.customers.map(c=>c[key])).size!==seed.customers.length)throw Error('Duplicate lookup seed '+key);
 return {seed,sha256:createHash('sha256').update(bytes).digest('hex')};
}
export async function importLookupSeed(c:PoolClient,tenantKey:string,input:ReturnType<typeof loadLookupSeed>,key:string){
 const tenant=seedId(tenantKey),branch=seedId(tenantKey+'-main'),{seed,sha256}=input;
 const prior=(await c.query('SELECT sha256 FROM seed_installations WHERE tenant_id=$1 AND code=$2 AND version=$3',[tenant,seed.code,seed.version])).rows[0];
 if(prior){if(prior.sha256!==sha256)throw Error('Lookup seed checksum mismatch; publish a new version.');return;}
 for(const customer of seed.customers)for(const kind of ['mobile','aadhaar','pan'] as const){
  const type=kind.toUpperCase(),value=customer[kind],digest=createHmac('sha256',key).update('customer-lookup-v1:'+type+':'+value).digest('hex');
  await c.query('INSERT INTO simulation_customer_identifiers(id,tenant_id,branch_id,profile_id,identifier_type,lookup_digest,sample_value,seed_version) VALUES($1,$2,$3,$4,$5,$6,$7,$8)',[seedId(tenantKey+'-lookup-'+customer.profileCode+'-'+type),tenant,branch,seedId(tenantKey+customer.profileCode),type,digest,value,seed.version]);
 }
 await c.query('INSERT INTO seed_installations(tenant_id,code,version,sha256,effective_anchor,row_count,adopted_existing_dataset) VALUES($1,$2,$3,$4,now(),$5,false)',[tenant,seed.code,seed.version,sha256,seed.customers.length*3]);
}
