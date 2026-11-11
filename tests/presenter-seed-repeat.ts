import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
const root=process.env.DM_TEST_EVIDENCE_DIR||'test-results/presenter-seed-20261105';mkdirSync(root,{recursive:true});
const tables=['simulation_datasets','simulation_customer_profiles','simulation_customer_identifiers','simulation_scenario_behaviors','simulation_settings','seed_installations'];
const state:Record<string,unknown>={};
for(const table of tables){
 const query=`select json_build_object('count',count(*),'digest',md5(coalesce(string_agg(to_jsonb(t)::text,'' order by to_jsonb(t)::text),''))) from ${table} t`;
 state[table]=JSON.parse(execFileSync('docker',['compose','exec','-T','postgres','psql','-U','postgres','-d','drivematch','-At','-v','ON_ERROR_STOP=1','-c',query],{encoding:'utf8',windowsHide:true}));
}
if(process.argv[2]==='capture'){writeFileSync(root+'/seed-repeat-before.json',JSON.stringify(state,null,2));console.log('Captured all source-master and installation-ledger counts/digests.');}
else if(process.argv[2]==='verify'){assert.deepEqual(state,JSON.parse(readFileSync(root+'/seed-repeat-before.json','utf8')));writeFileSync(root+'/seed-repeat.json',JSON.stringify({id:'SEED-REPEAT',at:new Date().toISOString(),status:'PASS',expected:'Reapplication preserves every source version, identifier, setting and seed installation',actual:state},null,2));console.log('PASS SEED-REPEAT no duplicated or overwritten source rows.');}
else throw Error('Use capture or verify');
