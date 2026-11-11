import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import type {PoolClient} from 'pg';
import {z} from 'zod';
import {seedTables} from './seed-schema.js';
import {seedId} from './seed.js';
import {quoteTotal} from './modules/eligibility/calculation.js';
const tables=['vehicle_brands','dealer_brand_mappings','vehicle_models','vehicle_variants','vehicle_prices'] as const;
const schema=z.strictObject({code:z.literal('VEHICLE_CARDS'),version:z.literal(1),classification:z.literal('SYNTHETIC_ONLY'),records:z.array(z.strictObject({table:z.enum(tables),key:z.string().regex(/^cards-[a-z-]+$/),values:z.record(z.string(),z.unknown())})).length(5)});
export function validateVehicleSeed(input:unknown){
 const seed=schema.parse(input),keys=new Set(seed.records.map(r=>r.key));
 if(keys.size!==seed.records.length||new Set(seed.records.map(r=>r.table)).size!==tables.length)throw Error('Duplicate vehicle seed key/table');
 const targets:Record<string,string>={branch_id:'dealer_branches',brand_id:'vehicle_brands',model_id:'vehicle_models',variant_id:'vehicle_variants'};
 for(const row of seed.records){row.values=seedTables[row.table].parse(row.values);for(const [field,value] of Object.entries(row.values))if(field.endsWith('_id')){const key=String(value).slice(4),target=key==='-main'?'dealer_branches':seed.records.find(r=>r.key===key)?.table;if(target!==targets[field])throw Error('Invalid vehicle seed reference');}
  if(row.table==='vehicle_prices'){const v:any=row.values;quoteTotal(v);if(v.valid_from.daysFromInstallation>=v.valid_to.daysFromInstallation)throw Error('Invalid vehicle price period');}
 }
 return seed;
}
export function loadVehicleSeed(){const bytes=readFileSync('seeds/vehicle-cards-v1.json');if(bytes.length>16000)throw Error('Vehicle seed too large');return {seed:validateVehicleSeed(JSON.parse(bytes.toString('utf8'))),sha256:createHash('sha256').update(bytes).digest('hex')};}
export async function importVehicleSeed(c:PoolClient,tenantKey:string,{seed,sha256}:ReturnType<typeof loadVehicleSeed>){
 const tenant=seedId(tenantKey),prior=(await c.query('SELECT sha256 FROM seed_installations WHERE tenant_id=$1 AND code=$2 AND version=$3',[tenant,seed.code,seed.version])).rows[0];
 if(prior){if(prior.sha256!==sha256)throw Error('Vehicle seed checksum mismatch; publish a new version');return;}
 const anchor=new Date();
 // Bootstrap owns the transaction. This additive pack cannot overwrite existing catalogue or purchase rows.
 for(const row of seed.records){const values:Record<string,unknown>={id:seedId(tenantKey+row.key),tenant_id:tenant};for(const [key,value] of Object.entries(row.values))values[key]=typeof value==='string'&&value.startsWith('@id:')?seedId(tenantKey+value.slice(4)):value&&typeof value==='object'&&'daysFromInstallation' in value?new Date(anchor.getTime()+Number(value.daysFromInstallation)*86400000):value;const columns=Object.keys(values);await c.query(`INSERT INTO ${row.table} (${columns.join(',')}) VALUES (${columns.map((_,i)=>'$'+(i+1)).join(',')})`,Object.values(values));}
 await c.query('INSERT INTO seed_installations(tenant_id,code,version,sha256,effective_anchor,row_count,adopted_existing_dataset) VALUES($1,$2,$3,$4,$5,$6,false)',[tenant,seed.code,seed.version,sha256,anchor,seed.records.length]);
}
