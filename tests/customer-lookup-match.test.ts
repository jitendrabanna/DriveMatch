import {test} from 'node:test';
import assert from 'node:assert/strict';
import {uniqueCustomerMatch} from '../api/src/modules/customer/lookup-match.js';
import {customerNotFoundMessage,customerNotUniqueMessage} from '../api/src/modules/customer/identifier.js';

test('No match returns the exact not-found response; a single match retains its identity',()=>{
 assert.throws(()=>uniqueCustomerMatch([]),(e:any)=>e.getStatus()===404&&e.message===customerNotFoundMessage);
 const row={id:'isolated-match'};assert.equal(uniqueCustomerMatch([row]),row);
});
test('Ambiguous results never pick the first or reveal matching records',()=>{
 for(const rows of [[{id:'first'},{id:'second'}],[{id:'second'},{id:'first'}]]){
  assert.throws(()=>uniqueCustomerMatch(rows),(e:any)=>e.getStatus()===409&&e.message===customerNotUniqueMessage&&!JSON.stringify(e.getResponse()).includes('first')&&!JSON.stringify(e.getResponse()).includes('second'));
 }
});
