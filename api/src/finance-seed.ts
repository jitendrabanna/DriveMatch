import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import type {PoolClient} from 'pg';
import {z} from 'zod';
import {seedId} from './seed.js';
const schema=z.strictObject({code:z.literal('FINANCE_OFFERS'),version:z.literal(1),classification:z.literal('SYNTHETIC_ONLY'),scenario:z.literal('SC01'),bank:z.literal('C'),offer:z.literal('offerC'),participation:z.literal('participationC'),available:z.literal(true)});
export function loadFinanceSeed(){const bytes=readFileSync('seeds/finance-offers-v1.json');return {seed:schema.parse(JSON.parse(bytes.toString('utf8'))),sha256:createHash('sha256').update(bytes).digest('hex')};}
export async function importFinanceSeed(c:PoolClient,tenantKey:string,{seed,sha256}:ReturnType<typeof loadFinanceSeed>){
 const tenant=seedId(tenantKey),prior=(await c.query('SELECT sha256 FROM seed_installations WHERE tenant_id=$1 AND code=$2 AND version=$3',[tenant,seed.code,seed.version])).rows[0];
 if(prior){if(prior.sha256!==sha256)throw Error('Finance seed checksum mismatch; publish a new version');return;}
 const dataset=seedId(tenantKey+'-dataset');
 const scenario=(await c.query('SELECT id,version FROM simulation_customer_profiles WHERE tenant_id=$1 AND dataset_id=$2 AND scenario_code=$3',[tenant,dataset,seed.scenario])).rows[0];
 if(!scenario)throw Error('Finance success scenario missing');
 const scope=seedId(tenantKey+'-finance-success-scopeC');
 // Existing prices, rates, fees, dates, unavailable fixtures and historical results stay intact.
 await c.query('INSERT INTO bank_offer_scopes(id,tenant_id,offer_id,participation_id,employment_type,available) VALUES($1,$2,$3,$4,$5,$6)',[scope,tenant,seedId(tenantKey+seed.offer),seedId(tenantKey+seed.participation),'SALARIED',seed.available]);
 await c.query('INSERT INTO simulation_bank_offers(id,tenant_id,dataset_id,offer_scope_id,available,delay_ms,reason_override,version,scenario_profile_id) VALUES($1,$2,$3,$4,true,500,NULL,$5,$6)',[seedId(tenantKey+'-finance-success-simC'),tenant,dataset,scope,scenario.version,scenario.id]);
 await c.query('INSERT INTO seed_installations(tenant_id,code,version,sha256,effective_anchor,row_count,adopted_existing_dataset) VALUES($1,$2,$3,$4,now(),2,false)',[tenant,seed.code,seed.version,sha256]);
}
