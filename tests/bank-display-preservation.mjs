// Read-only before/after inventory around the additive name seed on the local demo.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {Pool} from 'pg';
await import('./seed-preservation.mjs');
const cfg=JSON.parse(fs.readFileSync('/run/bootstrap.json','utf8'));
const db=new Pool({host:'postgres',database:'drivematch',user:'postgres',password:cfg.adminPassword});
try {
 const rows=(await db.query('SELECT * FROM banks ORDER BY id')).rows;
 const mode=process.argv[2];
 fs.writeFileSync(`/evidence/banks-${mode}.json`,JSON.stringify(rows,null,2));
 if(mode==='after'){
  const before=JSON.parse(fs.readFileSync('/evidence/banks-before.json','utf8'));
  assert.equal(rows.length,before.length);
  const names={'DEMO-A':'HDFC Bank','DEMO-B':'ICICI Bank','DEMO-C':'State Bank of India'};
  for(const row of JSON.parse(JSON.stringify(rows))){const old=before.find(b=>b.id===row.id);assert.ok(old);assert.deepEqual({...row,name:old.name},old);if(names[row.code])assert.equal(row.name,names[row.code]);}
 }
 console.log('PASS bank identities preserved '+mode);
}finally{await db.end();}
