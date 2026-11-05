// Read-only inventory: output contains counts and hashes, never document bytes or credentials.
import fs from 'node:fs';import assert from 'node:assert/strict';import {Pool} from 'pg';import {createHash} from 'node:crypto';
const cfg=JSON.parse(fs.readFileSync('/run/bootstrap.json','utf8'));
const db=new Pool({host:'postgres',database:'drivematch',user:'postgres',password:cfg.adminPassword});
const sha=b=>createHash('sha256').update(b).digest('hex');
const output={at:new Date().toISOString(),tables:{},objects:{},sequence:null};
const tables=['customers','customer_financial_profiles','finance_applications','application_vehicle_quotes','application_offer_selections','application_submission_snapshots','outbound_events','outbound_submissions','outbound_delivery_attempts','document_versions','document_fixtures','audit_events','staff_credentials','vehicle_prices','bank_offers','consent_templates','simulation_datasets','simulation_customer_profiles','simulation_bank_offers','simulation_settings','simulator_receipts'];
try{
 for(const table of tables){const rows=(await db.query(`SELECT to_jsonb(t)::text AS row FROM ${table} t ORDER BY id`)).rows;output.tables[table]={count:rows.length,sha256:sha(JSON.stringify(rows))};}
 const files=fs.readdirSync('/app/storage').filter(n=>/^[a-f0-9-]{36}$/.test(n)).sort();
 output.objects={count:files.length,sha256:sha(JSON.stringify(files.map(n=>[n,sha(fs.readFileSync('/app/storage/'+n))])))};
 output.sequence=(await db.query('SELECT last_value,is_called FROM dm_reference_sequence')).rows[0];
 const mode=process.argv[2];assert.ok(['before','after'].includes(mode));fs.writeFileSync('/evidence/seed-preservation-'+mode+'.json',JSON.stringify(output,null,2));
 if(mode==='after'){const before=JSON.parse(fs.readFileSync('/evidence/seed-preservation-before.json','utf8'));assert.deepEqual(output.tables,before.tables);assert.deepEqual(output.objects,before.objects);assert.deepEqual(output.sequence,before.sequence);}
 console.log('PASS existing work inventory '+mode+': '+tables.length+' tables and '+files.length+' private objects');
}finally{await db.end();}
