import {loadCatalogueSeed,importCatalogueSeed} from './catalogue-seed.js';
import {loadLookupSeed,importLookupSeed} from './lookup-seed.js';
import {loadPresenterSeed,importPresenterSeed} from './presenter-seed.js';
import {loadVehicleSeed,importVehicleSeed} from './vehicle-seed.js';
import {loadFinanceSeed,importFinanceSeed} from './finance-seed.js';
import {loadBankDisplaySeed,importBankDisplaySeed} from './bank-display-seed.js';
import { createHash,scryptSync } from 'node:crypto';
import { readFileSync,readdirSync } from 'node:fs';
import { Pool } from 'pg';
import { loadSeed,importSeed,seedId } from './seed.js';
import { loadRecipientSeed,importRecipientSeed,importAttachmentPolicy } from './recipient-policy.js';
// Validate all fixture input before connecting to PostgreSQL.
const {seed,sha256:seedHash}=loadSeed();
const recipientSeed=loadRecipientSeed();
const lookupSeed=loadLookupSeed();
const presenterSeed=loadPresenterSeed(lookupSeed.seed);
const vehicleSeed=loadVehicleSeed();
const catalogueSeed=loadCatalogueSeed();
const financeSeed=loadFinanceSeed();
const bankDisplaySeed=loadBankDisplaySeed();
const cfg=JSON.parse(readFileSync('/run/bootstrap.json','utf8'));
const pool=new Pool({host:process.env.DB_HOST||'postgres',database:process.env.DB_NAME||'drivematch',user:'postgres',password:cfg.adminPassword});
const id=seedId;
async function main(){const c=await pool.connect();try{await c.query('SELECT pg_advisory_lock(718001)');await c.query('CREATE TABLE IF NOT EXISTS schema_migrations(name text PRIMARY KEY, sha256 text NOT NULL, applied_at timestamptz DEFAULT now())');for(const f of readdirSync('/app/migrations').filter(f=>f.endsWith('.sql')).sort()){const sql=readFileSync('/app/migrations/'+f,'utf8'),sha=createHash('sha256').update(sql).digest('hex');const old=await c.query('SELECT sha256 FROM schema_migrations WHERE name=$1',[f]);if(old.rowCount){if(old.rows[0].sha256!==sha)throw new Error('Applied migration checksum mismatch');continue;}await c.query('BEGIN');await c.query(sql);await c.query('INSERT INTO schema_migrations(name,sha256) VALUES($1,$2)',[f,sha]);await c.query('COMMIT');}
if(!/^[a-f0-9]{48}$/.test(cfg.dbPassword))throw new Error('Invalid runtime credential encoding');if(!(await c.query("SELECT 1 FROM pg_roles WHERE rolname='drivematch_runtime'")).rowCount)await c.query(`CREATE ROLE drivematch_runtime LOGIN PASSWORD '${cfg.dbPassword}' NOSUPERUSER NOBYPASSRLS`);
await c.query('GRANT USAGE ON SCHEMA public TO drivematch_runtime; GRANT SELECT,INSERT,UPDATE ON ALL TABLES IN SCHEMA public TO drivematch_runtime; GRANT USAGE,SELECT ON ALL SEQUENCES IN SCHEMA public TO drivematch_runtime; GRANT EXECUTE ON FUNCTION resolve_login(text),resolve_session(text),demo_tenants() TO drivematch_runtime; REVOKE ALL ON tenants,schema_migrations,staff_credentials FROM drivematch_runtime; REVOKE INSERT,UPDATE,DELETE ON seed_installations,simulation_customer_profiles,simulation_bank_offers,simulation_scenario_behaviors FROM drivematch_runtime;');
await c.query('BEGIN');
async function put(table:string,key:string,tenant:string|null,values:any){const row={id:id(key),...(tenant?{tenant_id:id(tenant)}:{}),...values};const keys=Object.keys(row);await c.query(`INSERT INTO ${table} (${keys.join(',')}) VALUES(${keys.map((_,i)=>'$'+(i+1)).join(',')}) ON CONFLICT(id) DO NOTHING`,Object.values(row));return id(key);}
for(const [index,tenantKey] of ['primary','boundary'].entries()){
await put('tenants',tenantKey,null,{code:tenantKey,name:index?'Boundary Test Tenant':'Inoficia Demonstration',environment:'DEMO'});
await put('dealers',tenantKey+'-dealer',tenantKey,{code:'DEMO-DEALER',name:'Demo Motors'});
for(const branchSuffix of ['main','isolated'])await put('dealer_branches',tenantKey+'-'+branchSuffix,tenantKey,{dealer_id:id(tenantKey+'-dealer'),code:branchSuffix,name:branchSuffix==='main'?'Central demonstration showroom':'Isolated branch',city:'Demo City',state:'Demo State'});
await put('users',tenantKey+'-user',tenantKey,{staff_code:'DEMO-STAFF',full_name:index?'Boundary Test Staff':'Riya · Demo Salesperson',identity_provider:'LOCAL_DEMO',subject:tenantKey+'-staff'});
await put('roles',tenantKey+'-role',tenantKey,{code:'SALESPERSON',name:'Salesperson'});
await put('user_role_assignments',tenantKey+'-assignment',tenantKey,{user_id:id(tenantKey+'-user'),role_id:id(tenantKey+'-role'),scope_type:'BRANCH',branch_id:id(tenantKey+'-main'),dealer_id:id(tenantKey+'-dealer')});
const pass=index?cfg.boundaryPassword:cfg.demoPassword,salt=createHash('sha256').update(cfg.key+tenantKey).digest('hex').slice(0,32);
await put('staff_credentials',tenantKey+'-credential',tenantKey,{user_id:id(tenantKey+'-user'),username:index?'boundary':'riya',password_hash:salt+':'+scryptSync(pass,salt,32).toString('hex')});
await importSeed(c,tenantKey,seed,seedHash);
await importRecipientSeed(c,tenantKey,recipientSeed);
await importAttachmentPolicy(c,tenantKey,recipientSeed);
await importLookupSeed(c,tenantKey,lookupSeed,cfg.key);
await importPresenterSeed(c,tenantKey,presenterSeed,cfg.key);
await importVehicleSeed(c,tenantKey,vehicleSeed);
await importCatalogueSeed(c,tenantKey,catalogueSeed);
await importFinanceSeed(c,tenantKey,financeSeed);
await importBankDisplaySeed(c,tenantKey,bankDisplaySeed);
}
await c.query('REVOKE INSERT,UPDATE,DELETE ON recipient_policy_versions,simulation_customer_identifiers FROM drivematch_runtime; REVOKE UPDATE,DELETE ON customer_draft_commits FROM drivematch_runtime');
await c.query('COMMIT');console.log('Migrations and idempotent PHASE1/v1 seed completed; no existing work reset.');}catch(error){await c.query('ROLLBACK');throw error;}finally{await c.query('SELECT pg_advisory_unlock(718001)');c.release();await pool.end();}}
main().catch(e=>{console.error('Bootstrap failed:',e.message);process.exit(1)});


