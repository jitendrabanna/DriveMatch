import {createHash,createHmac} from 'node:crypto';
import {readFileSync} from 'node:fs';
import type {PoolClient} from 'pg';
import {z} from 'zod';
import {seedId} from './seed.js';
import {seedTables} from './seed-schema.js';
import type {loadLookupSeed} from './lookup-seed.js';

const profileSchema=seedTables.simulation_customer_profiles.pick({full_name:true,date_of_birth:true,synthetic_key:true,mobile_alias:true,employment_type:true,net_income:true,other_income:true,total_existing_emi:true,other_obligations:true,score:true,reason:true}).extend({full_name:z.string().regex(/^[A-Za-z][A-Za-z -]{1,79}$/),employment_type:z.enum(['SALARIED','SELF_EMPLOYED'])}).strict();
const schema=z.strictObject({code:z.literal('CUSTOMER_LOOKUP'),version:z.literal(2),classification:z.literal('SYNTHETIC_ONLY'),customers:z.array(z.strictObject({profileCode:z.string().regex(/^SC\d{2}B?$/),mobile:z.string().regex(/^0\d{9}$/),aadhaar:z.string().regex(/^0\d{11}$/),pan:z.string().regex(/^DEMO[A-Z]\d{4}[A-Z]$/),profile:profileSchema})).min(2).max(100)});
export function validatePresenterSeed(input:unknown,previous:ReturnType<typeof loadLookupSeed>['seed']){
 const seed=schema.parse(input);
 for(const field of ['profileCode','mobile','aadhaar','pan'] as const){
  const values=[...previous.customers,...seed.customers].map(c=>c[field]);
  if(new Set(values).size!==values.length)throw Error('Presenter seed conflicts with an existing '+field);
 }
 for(const field of ['full_name','synthetic_key','mobile_alias'] as const){const values=seed.customers.map(c=>c.profile[field]);if(new Set(values).size!==values.length)throw Error('Duplicate presenter profile '+field);}
 const financial=new Set(seed.customers.map(c=>JSON.stringify([c.profile.net_income,c.profile.other_income,c.profile.other_obligations,c.profile.total_existing_emi,c.profile.score])));
 if(financial.size!==seed.customers.length)throw Error('Presenter profiles must have distinct financial summaries');
 return seed;
}
export function loadPresenterSeed(previous:ReturnType<typeof loadLookupSeed>['seed']){
 const bytes=readFileSync('seeds/customer-lookup-v2.json');if(bytes.length>64000)throw Error('Presenter seed exceeds bounded size');
 return {seed:validatePresenterSeed(JSON.parse(bytes.toString('utf8')),previous),sha256:createHash('sha256').update(bytes).digest('hex')};
}
export async function importPresenterSeed(c:PoolClient,tenantKey:string,input:ReturnType<typeof loadPresenterSeed>,key:string){
 const tenant=seedId(tenantKey),branch=seedId(tenantKey+'-main'),dataset=seedId(tenantKey+'-dataset'),{seed,sha256}=input;
 const prior=(await c.query('SELECT sha256 FROM seed_installations WHERE tenant_id=$1 AND code=$2 AND version=$3',[tenant,seed.code,seed.version])).rows[0];
 if(prior){if(prior.sha256!==sha256)throw Error('Presenter seed checksum mismatch; publish a new version.');return;}
 // Bootstrap owns the transaction. Conflicts roll back this additive pack instead
 // of updating old fixtures, customer corrections, saved purchases or references.
 for(const sample of seed.customers){
  const p=sample.profile,profileId=seedId(tenantKey+sample.profileCode);
  await c.query('INSERT INTO simulation_customer_profiles(id,tenant_id,dataset_id,scenario_code,synthetic_key,full_name,date_of_birth,mobile_alias,employment_type,net_income,other_income,total_existing_emi,other_obligations,score,expected_verification,expected_eligibility,reason,version) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,1)',[profileId,tenant,dataset,sample.profileCode,p.synthetic_key,p.full_name,p.date_of_birth,p.mobile_alias,p.employment_type,p.net_income,p.other_income,p.total_existing_emi,p.other_obligations,p.score,'SUCCESS','MATCH',p.reason]);
  await c.query('INSERT INTO simulation_scenario_behaviors(id,tenant_id,profile_id,version,failure_attempts) VALUES($1,$2,$3,1,0)',[seedId(tenantKey+'-presenter-behavior-'+sample.profileCode),tenant,profileId]);
  for(const kind of ['mobile','aadhaar','pan'] as const){
   const type=kind.toUpperCase(),value=sample[kind],digest=createHmac('sha256',key).update('customer-lookup-v1:'+type+':'+value).digest('hex');
   await c.query('INSERT INTO simulation_customer_identifiers(id,tenant_id,branch_id,profile_id,identifier_type,lookup_digest,sample_value,seed_version) VALUES($1,$2,$3,$4,$5,$6,$7,$8)',[seedId(tenantKey+'-lookup-'+sample.profileCode+'-'+type),tenant,branch,profileId,type,digest,value,seed.version]);
  }
 }
 await c.query('INSERT INTO seed_installations(tenant_id,code,version,sha256,effective_anchor,row_count,adopted_existing_dataset) VALUES($1,$2,$3,$4,now(),$5,false)',[tenant,seed.code,seed.version,sha256,seed.customers.length*5]);
}
