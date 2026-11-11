import {test} from 'node:test';
import assert from 'node:assert/strict';
import {normalizeCustomerIdentifier as normalize,maskCustomerIdentifier} from '../api/src/modules/customer/identifier.js';

test('identifier formats preserve leading zeroes and normalize only supported separators',()=>{
 for(const input of ['0000000001',' 00000 00001 ','(00000)-00001','00000\u00a000001','00000\u201100001','+91 (00000) 00001'])assert.deepEqual(normalize(input),{type:'MOBILE',value:'0000000001'});
 for(const input of ['000000000001','0000-0000-0001',' 0000\t0000\n0001 '])assert.deepEqual(normalize(input),{type:'AADHAAR',value:'000000000001'});
 assert.deepEqual(normalize(' demoa0001a '),{type:'PAN',value:'DEMOA0001A'});
 // An unprefixed 12-digit identifier is Aadhaar, never guessed as a country prefix.
 assert.deepEqual(normalize('910000000001'),{type:'AADHAAR',value:'910000000001'});
});
test('Aadhaar and PAN summary masking never falls back to the raw value',()=>{
 assert.equal(maskCustomerIdentifier('AADHAAR','0000-0000-0001'),'•••• •••• 0001');
 assert.equal(maskCustomerIdentifier('PAN','demoa0001a'),'••••••001A');
 for(const input of [undefined,null,'not-an-id','0000000001']){
  assert.equal(maskCustomerIdentifier('AADHAAR',input),null);assert.equal(maskCustomerIdentifier('PAN',input),null);
 }
 assert.equal(normalize(' '.repeat(41)+'0000000001'),null);
});
test('partial, fuzzy, scientific notation and unsupported identifier characters are rejected',()=>{
 for(const input of ['','123','00000O0001','0000000001.0','1e9','00000/00001','+440000000001','91+0000000001','DEMOA-0001A','DEMOA 0001A','DEMOA0001A extra','0000000000011'])assert.equal(normalize(input),null,input);
});
