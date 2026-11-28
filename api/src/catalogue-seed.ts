import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import type {PoolClient} from 'pg';
import {z} from 'zod';
import {seedId} from './seed.js';
import {seedTables} from './seed-schema.js';
import {quoteTotal} from './modules/eligibility/calculation.js';

const tables=['vehicle_brands','dealer_brand_mappings','vehicle_models','vehicle_variants','vehicle_prices'] as const;
const shape=z.strictObject({code:z.literal('VEHICLE_CATALOGUE'),version:z.literal(1),classification:z.literal('SYNTHETIC_ONLY'),records:z.array(z.strictObject({table:z.enum(tables),key:z.string().regex(/^catalogue-[a-z0-9-]+$/),values:z.record(z.string(),z.unknown())})).min(30).max(100)});
const schemas={...seedTables,
 vehicle_models:seedTables.vehicle_models.extend({display_order:z.number().int().min(1).max(100)}),
 vehicle_prices:seedTables.vehicle_prices.extend({image_path:z.string().regex(/^\/vehicles\/catalogue\/[a-z0-9-]+\.webp$/),colour_hex:z.string().regex(/^#[0-9a-fA-F]{6}$/)})};
export function validateCatalogueSeed(input:unknown){
 const seed=shape.parse(input),keys=new Map(seed.records.map(r=>[r.key,r.table]));
 if(keys.size!==seed.records.length)throw Error('Duplicate catalogue key');
 const targets:Record<string,string>={branch_id:'dealer_branches',brand_id:'vehicle_brands',model_id:'vehicle_models',variant_id:'vehicle_variants'};
 const colours=new Set<string>(),orders=new Set<number>();
 for(const row of seed.records){row.values=schemas[row.table].parse(row.values);
  for(const [key,value] of Object.entries(row.values))if(key.endsWith('_id')){const ref=String(value).slice(4);if((ref==='-main'?'dealer_branches':keys.get(ref))!==targets[key])throw Error('Invalid catalogue reference');}
  if(row.table==='vehicle_models'){const n=Number(row.values.display_order);if(orders.has(n))throw Error('Duplicate catalogue order');orders.add(n);}
  if(row.table==='vehicle_prices'){const v:any=row.values;quoteTotal(v);if(v.valid_from.daysFromInstallation>=v.valid_to.daysFromInstallation)throw Error('Invalid catalogue price period');const key=v.variant_id+':'+v.colour;if(colours.has(key))throw Error('Duplicate configuration');colours.add(key);}
 }
 return seed;
}
export function loadCatalogueSeed(){const bytes=readFileSync('seeds/vehicle-catalogue-v1.json');if(bytes.length>100000)throw Error('Catalogue seed too large');return {seed:validateCatalogueSeed(JSON.parse(bytes.toString('utf8'))),sha256:createHash('sha256').update(bytes).digest('hex')};}
export async function importCatalogueSeed(c:PoolClient,tenantKey:string,{seed,sha256}:ReturnType<typeof loadCatalogueSeed>){
 const tenant=seedId(tenantKey),prior=(await c.query('SELECT sha256 FROM seed_installations WHERE tenant_id=$1 AND code=$2 AND version=$3',[tenant,seed.code,seed.version])).rows[0];
 if(prior){if(prior.sha256!==sha256)throw Error('Catalogue seed checksum mismatch; publish a new version');return;}
 const anchor=new Date();
 // Bootstrap transaction + advisory lock make installation atomic and repeatable.
 for(const row of seed.records){const values:Record<string,unknown>={id:seedId(tenantKey+row.key),tenant_id:tenant};for(const [key,value] of Object.entries(row.values))values[key]=typeof value==='string'&&value.startsWith('@id:')?seedId(tenantKey+value.slice(4)):value&&typeof value==='object'&&'daysFromInstallation' in value?new Date(anchor.getTime()+Number(value.daysFromInstallation)*86400000):value;const columns=Object.keys(values);await c.query(`INSERT INTO ${row.table} (${columns.join(',')}) VALUES (${columns.map((_,i)=>'$'+(i+1)).join(',')})`,Object.values(values));}
 await c.query('INSERT INTO seed_installations(tenant_id,code,version,sha256,effective_anchor,row_count,adopted_existing_dataset) VALUES($1,$2,$3,$4,$5,$6,false)',[tenant,seed.code,seed.version,sha256,anchor,seed.records.length]);
}
