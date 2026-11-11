import {test} from 'node:test';
import assert from 'node:assert/strict';
import {deliveryStatus} from '../web/app/delivery-status.js';
test('RD-UNIT-01 queued and in-progress are pending, never delivered',()=>{
 for(const state of ['QUEUED','IN_PROGRESS'])assert.deepEqual(deliveryStatus({state}),{description:'delivery pending.',confirmed:false});
});
test('RD-UNIT-02 only SIMULATED_SENT with a receipt confirms local delivery',()=>{
 assert.equal(deliveryStatus({state:'SIMULATED_SENT'}).confirmed,false);
 assert.equal(deliveryStatus({state:'SIMULATED_SENT',receipt_reference:''}).confirmed,false);
 assert.deepEqual(deliveryStatus({state:'SIMULATED_SENT',receipt_reference:'SIM-TEST'}),{description:'delivery confirmed by the local simulator.',confirmed:true});
 for(const state of ['SIMULATED_PENDING','UNKNOWN_RECEIPT','RETRY_WAIT','BLOCKED','EXHAUSTED','UNKNOWN'])assert.equal(deliveryStatus({state,receipt_reference:'SIM-TEST'}).confirmed,false);
});
test('RD-UNIT-03 unresolved, failed and missing outcomes remain distinct',()=>{
 const descriptions=['RETRY_WAIT','UNKNOWN_RECEIPT','SIMULATED_PENDING','EXHAUSTED','BLOCKED'].map(state=>deliveryStatus({state}).description);
 assert.equal(new Set(descriptions).size,5);assert.deepEqual(deliveryStatus(),{description:'delivery status unavailable.',confirmed:false});
});
