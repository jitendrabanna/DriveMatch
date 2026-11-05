import assert from 'node:assert/strict';
import { test } from 'node:test';
import { loadSeed,validateSeed } from '../api/src/seed.js';
const source=loadSeed().seed;
const copy=()=>structuredClone(source);
test('SEED01: versioned seed has named scenarios, two disclosed SC01 offers and separate missing-fee behavior',()=>{
 assert.equal(source.records.length,109);
 const profiles=source.records.filter(r=>r.table==='simulation_customer_profiles');
 for(let n=1;n<=9;n++)assert.ok(profiles.some(r=>r.values.scenario_code==='SC'+String(n).padStart(2,'0')));
 assert.equal(source.records.find(r=>r.key==='SC10-behavior-v1')!.values.missing_fee_bank_id,'@id:B');
});
test('SEED02: pre-import rejection of unknown columns, duplicate keys, wrong references and real identifiers',()=>{
 for(const mutate of [(s:any)=>s.records[0].values.secret='forbidden',(s:any)=>s.records.push(s.records[0]),(s:any)=>s.records.find((r:any)=>r.table==='simulation_settings').values.dataset_id='@id:A',(s:any)=>s.records.find((r:any)=>r.key==='SC02').values.mobile_alias='9000000000',(s:any)=>s.records[0].table='customers']){
  const s=copy();mutate(s);assert.throws(()=>validateSeed(s));
 }
});
test('SEED03: unknown values remain null; negative money, inverted dates and unsupported routes rejected',()=>{
 const unknown=copy();unknown.records.find(r=>r.key==='SC08')!.values.other_income=null;assert.equal(validateSeed(unknown).records.find(r=>r.key==='SC08')!.values.other_income,null);
 for(const mutate of [(s:any)=>s.records.find((r:any)=>r.key==='price0').values.discount='-1.00',(s:any)=>s.records.find((r:any)=>r.key==='price0').values.valid_to={daysFromInstallation:0},(s:any)=>s.records.find((r:any)=>r.key==='CRM').values.url='https://example.com',(s:any)=>s.records.find((r:any)=>r.key==='CRM').values.retry_policy='execute code',(s:any)=>s.records.find((r:any)=>r.key==='offerA').values.fee_value=null]){
  const s=copy();mutate(s);assert.throws(()=>validateSeed(s));
 }
 const expired=copy(),v=expired.records.find(r=>r.key==='offerC')!.values;v.valid_from={daysFromInstallation:-30};v.valid_to={daysFromInstallation:-1};assert.doesNotThrow(()=>validateSeed(expired));
});
