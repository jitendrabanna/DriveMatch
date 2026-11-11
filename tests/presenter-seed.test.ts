import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {loadLookupSeed} from '../api/src/lookup-seed.js';
import {loadPresenterSeed,validatePresenterSeed} from '../api/src/presenter-seed.js';
const previous=loadLookupSeed().seed;
const fixture=()=>JSON.parse(readFileSync('seeds/customer-lookup-v2.json','utf8'));
test('Additive pack has four distinct profiles and all three synthetic identifiers',()=>{
 const {seed}=loadPresenterSeed(previous);assert.equal(seed.customers.length,4);assert.equal(seed.version,2);assert.equal(new Set(seed.customers.map(c=>c.profile.net_income)).size,4);
 assert.equal(seed.customers[3].profile.other_income,null);assert.equal(seed.customers[3].profile.total_existing_emi,'0.00');assert.equal(seed.customers[3].profile.score,null);
});
test('Real-number-shaped or malformed identifiers cannot enter the synthetic pack',()=>{
 for(const [field,value] of [['mobile','9876543210'],['aadhaar','123456789012'],['pan','ABCDE1234F'],['mobile','DEMO-MOB-012']]){const s=fixture();s.customers[0][field]=value;assert.throws(()=>validatePresenterSeed(s,previous));}
});
test('Identifiers and profile codes cannot collide with earlier or new records',()=>{
 for(const field of ['profileCode','mobile','aadhaar','pan']){let s=fixture();s.customers[0][field]=(previous.customers[0] as any)[field];assert.throws(()=>validatePresenterSeed(s,previous));s=fixture();s.customers[1][field]=s.customers[0][field];assert.throws(()=>validatePresenterSeed(s,previous));}
});
test('Invalid money, score, date, employment and unknown attributes fail before database import',()=>{
 for(const [field,value] of [['net_income','-1.00'],['net_income',12345],['other_income','0.001'],['score',901],['date_of_birth','1993-02-30'],['employment_type','UNKNOWN'],['secret','not-allowed']]){const s=fixture();s.customers[0].profile[field]=value;assert.throws(()=>validatePresenterSeed(s,previous));}
});
test('Identical financial profiles cannot disguise the original diversity gap',()=>{
 const s=fixture();for(const field of ['net_income','other_income','other_obligations','total_existing_emi','score'])s.customers[1].profile[field]=s.customers[0].profile[field];assert.throws(()=>validatePresenterSeed(s,previous));
});
test('Loading and validating a pack is deterministic and never rewrites either seed file',()=>{
 const old=readFileSync('seeds/customer-lookup-v1.json'),current=readFileSync('seeds/customer-lookup-v2.json');assert.deepEqual(loadPresenterSeed(previous),loadPresenterSeed(previous));assert.deepEqual(readFileSync('seeds/customer-lookup-v1.json'),old);assert.deepEqual(readFileSync('seeds/customer-lookup-v2.json'),current);
});
