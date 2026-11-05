import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { z } from 'zod';
import { Decimal } from 'decimal.js';
import type { PoolClient } from 'pg';
import { seedTables } from './seed-schema.js';

const envelope=z.strictObject({formatVersion:z.literal(1),code:z.literal('PHASE1'),version:z.literal(1),classification:z.literal('SYNTHETIC_ONLY'),records:z.array(z.strictObject({table:z.enum(Object.keys(seedTables) as [keyof typeof seedTables,...(keyof typeof seedTables)[]]),key:z.string().regex(/^[A-Za-z0-9_.\-]{1,100}$/),values:z.record(z.string(),z.unknown())})).min(1).max(500)});
export type Seed = z.infer<typeof envelope>;
export const seedId=(key:string)=>{const h=createHash('sha256').update('dm-phase1-v1:'+key).digest('hex');return `${h.slice(0,8)}-${h.slice(8,12)}-4${h.slice(13,16)}-a${h.slice(17,20)}-${h.slice(20,32)}`;};
export function validateSeed(input:unknown):Seed {
 const seed=envelope.parse(input), keys=new Set<string>();
 const fail=(message:string):never=>{throw new Error('Seed validation: '+message);};
 for(const row of seed.records){
  if(keys.has(row.key))fail('duplicate stable row key');keys.add(row.key);
  row.values=seedTables[row.table].parse(row.values);
  const v:any=row.values;
  if(v.valid_from && v.valid_to && v.valid_from.daysFromInstallation>=v.valid_to.daysFromInstallation)fail('invalid effective period');
  if(row.table==='vehicle_prices' && new Decimal(v.ex_showroom).plus(v.registration).plus(v.insurance).plus(v.accessories).plus(v.other_charges).minus(v.discount).lte(0))fail('invalid quote components');
  if(row.table==='bank_offers' && (new Decimal(v.min_loan).gt(v.max_loan)||v.min_tenure>v.max_tenure||v.max_tenure>84||new Decimal(v.max_ltv).gt(100)||new Decimal(v.annual_rate).gt(100)||new Decimal(v.tax_rate).gt(100)))fail('invalid offer boundaries');
  if(row.table==='simulation_scenario_behaviors' && Boolean(v.failed_target)!==Boolean(v.failure_attempts))fail('failure target and attempts must agree');
 }
 // Resolve only reviewed seed identifiers, within the tenant instantiated by bootstrap.
 const external=new Map([['-main','dealer_branches'],['-role','roles']]);
 const targets:Record<string,string>={role_id:'roles',permission_id:'permissions',dataset_id:'simulation_datasets',branch_id:'dealer_branches',brand_id:'vehicle_brands',model_id:'vehicle_models',variant_id:'vehicle_variants',bank_id:'banks',offer_id:'bank_offers',participation_id:'dealer_bank_participations',offer_scope_id:'bank_offer_scopes',rule_set_id:'eligibility_rule_sets',document_type_id:'document_types',endpoint_id:'integration_endpoints',profile_id:'simulation_customer_profiles',missing_fee_bank_id:'banks'};
 for(const row of seed.records)for(const [column,value] of Object.entries(row.values))if(column.endsWith('_id')&&value!==null){
  const key=String(value).slice(4), table=seed.records.find(r=>r.key===key)?.table||external.get(key);
  const expected=row.table==='ocr_field_definitions'&&column==='rule_set_id'?'ocr_rule_sets':targets[column];
  if(!table||table!==expected)fail('unresolved or incorrectly typed seed reference');
 }
 const profiles=seed.records.filter(r=>r.table==='simulation_customer_profiles');
 const codes=profiles.map(r=>r.values.scenario_code);
 if(new Set(codes).size!==codes.length||new Set(profiles.map(r=>r.values.mobile_alias)).size!==profiles.length)fail('duplicate scenario or alias');
 for(const code of ['SC01','SC02','SC03','SC04','SC05','SC06','SC07','SC08','SC09','SC10'])if(!codes.includes(code))fail('required named scenario missing');
 for(const p of profiles)if(seed.records.filter(r=>r.table==='simulation_scenario_behaviors'&&r.values.profile_id==='@id:'+p.key).length!==1)fail('each scenario needs one versioned behavior');
 const offers=seed.records.filter(r=>r.table==='bank_offers');
 if(offers.filter(r=>r.values.fee_value!==null&&r.values.valid_to&&(r.values.valid_to as any).daysFromInstallation>0&&seed.records.some(s=>s.table==='bank_offer_scopes'&&s.values.offer_id==='@id:'+r.key&&s.values.available===true)).length<2)fail('SC01 requires two fully disclosed current offers');
 const success=profiles.find(r=>r.values.scenario_code==='SC01')!;
 const behavior=seed.records.find(r=>r.table==='simulation_scenario_behaviors'&&r.values.profile_id==='@id:'+success.key)!;
 if(success.values.expected_verification!=='SUCCESS'||success.values.expected_eligibility!=='MATCH'||['net_income','other_income','total_existing_emi','other_obligations'].some(k=>success.values[k]===null)||behavior.values.missing_fee_bank_id||behavior.values.failed_target||behavior.values.accepted_timeout_target)fail('SC01 must remain the successful presenter path');
 return seed;
}
export function loadSeed(file=resolve('seeds/phase1-v1.json')) {
 const bytes=readFileSync(file);
 if(bytes.length>512000)throw new Error('Seed exceeds bounded input size');
 // Structural validation happens before any database connection or migration.
 const seed=validateSeed(JSON.parse(bytes.toString('utf8')));
 return {seed,sha256:createHash('sha256').update(bytes).digest('hex')};
}
export async function importSeed(c:PoolClient,tenantKey:string,seed:Seed,sha256:string) {
 const tenantId=seedId(tenantKey);
 const prior=(await c.query('SELECT * FROM seed_installations WHERE tenant_id=$1 AND code=$2 AND version=$3',[tenantId,seed.code,seed.version])).rows[0];
 if(prior){if(prior.sha256!==sha256)throw new Error('Seed version checksum mismatch; existing data preserved. Publish a reviewed new version instead.');return;}
 const dataset=(await c.query('SELECT created_at FROM simulation_datasets WHERE id=$1',[seedId(tenantKey+'-dataset')])).rows[0];
 const anchor=dataset?.created_at||new Date();
 for(const record of seed.records){
  const values:any={id:seedId(tenantKey+record.key),tenant_id:tenantId};
  for(const [key,value] of Object.entries(record.values))values[key]=typeof value==='string'&&value.startsWith('@id:')?seedId(tenantKey+value.slice(4)):value&&typeof value==='object'&&!Array.isArray(value)&&'daysFromInstallation' in value?new Date(new Date(anchor).getTime()+Number(value.daysFromInstallation)*86400000):value;
  const columns=Object.keys(values);
  // Table and columns come exclusively from the strict seedTables allowlist above.
  await c.query(`INSERT INTO ${record.table} (${columns.join(',')}) VALUES (${columns.map((_,i)=>'$'+(i+1)).join(',')}) ON CONFLICT(id) DO NOTHING`,Object.values(values));
 }
 await c.query('INSERT INTO seed_installations(tenant_id,code,version,sha256,effective_anchor,row_count,adopted_existing_dataset) VALUES($1,$2,$3,$4,$5,$6,$7)',[tenantId,seed.code,seed.version,sha256,anchor,seed.records.length,Boolean(dataset)]);
}

