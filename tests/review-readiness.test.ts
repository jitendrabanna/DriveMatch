import {test} from 'node:test';
import assert from 'node:assert/strict';
import {reviewReadiness} from '../web/app/review-readiness.js';
const now=Date.parse('2026-11-11T12:00:00Z');
const purchase={app:{id:'purchase-a',row_version:8}};
const check={applicationId:'purchase-a',applicationVersion:8,ready:true,blockers:[],validUntil:'2026-11-11T12:01:00Z'};
test('RG-UNIT-01 only an exact unexpired saved revision can be ready',()=>{
 assert.equal(reviewReadiness(purchase,check,now),'ready');
 assert.equal(reviewReadiness(purchase,null,now),'checking');
 assert.equal(reviewReadiness(purchase,{...check,applicationId:'purchase-b'},now),'checking');
 assert.equal(reviewReadiness(purchase,{...check,applicationVersion:7},now),'checking');
});
test('RG-UNIT-02 failed/rechecking evidence never inherits green readiness',()=>{
 assert.equal(reviewReadiness(purchase,{...check,validationError:true},now),'unavailable');
 assert.equal(reviewReadiness(purchase,{...check,checking:true},now),'checking');
 assert.equal(reviewReadiness(purchase,{...check,blockers:[{message:'Earlier quotation'}]},now),'blocked');
 assert.equal(reviewReadiness(purchase,{...check,ready:false},now),'blocked');
});
test('RG-UNIT-03 expiry is enforced at the exact boundary and unknown validity fails closed',()=>{
 assert.equal(reviewReadiness(purchase,check,Date.parse(check.validUntil)),'expired');
 assert.equal(reviewReadiness(purchase,{...check,validUntil:null},now),'expired');
 assert.equal(reviewReadiness(purchase,{...check,validUntil:'invalid'},now),'expired');
 assert.equal(reviewReadiness(purchase,{...check,ready:false,validUntil:null},now),'blocked');
});
test('RH-UNIT-04 presentation and shared profile revision must match the displayed read',()=>{
 assert.equal(reviewReadiness({...purchase,reviewRevision:'new'},{...check,reviewRevision:'old'},now),'checking');
 assert.equal(reviewReadiness({...purchase,reviewRevision:'new'},{...check,reviewRevision:'new'},now),'ready');
});
