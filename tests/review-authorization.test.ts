import {test} from 'node:test';
import assert from 'node:assert/strict';
import {demoAuthorization, validDemoAuthorization} from '../api/src/modules/outbound/demo-authorization.js';

const actor='00000000-0000-4000-8000-000000000001', scope='a'.repeat(64);
test('REVIEW-AUTH-01 presenter authorization is exact-scope and recipient-specific, not customer consent',()=>{
    const grant=demoAuthorization(actor,scope,['CRM']);
    assert.equal(grant.basis,'LOCAL_DEMO_STAFF_SUBMISSION');
    assert.equal(validDemoAuthorization(grant,actor,scope,'CRM',['CRM']),true);
    assert.equal(validDemoAuthorization(grant,actor,scope,'BANK',['CRM']),false);
    assert.equal(validDemoAuthorization(grant,actor,scope,'CRM',['CRM','BANK']),false);
    assert.equal(validDemoAuthorization(grant,actor,'b'.repeat(64),'CRM',['CRM']),false);
    assert.equal(validDemoAuthorization(grant,'00000000-0000-4000-8000-000000000002',scope,'CRM',['CRM']),false);
});
test('REVIEW-AUTH-02 malformed or fabricated customer grants fail closed',()=>{
    for(const bad of [null,{}, {basis:'GRANTED',actor,scopeHash:scope,destinations:['CRM']},
        {basis:'LOCAL_DEMO_STAFF_SUBMISSION',actor,scopeHash:scope,destinations:['CRM','CRM']},
        {basis:'LOCAL_DEMO_STAFF_SUBMISSION',actor,scopeHash:scope,destinations:['LIVE_BANK']},
        {basis:'LOCAL_DEMO_STAFF_SUBMISSION',actor,scopeHash:scope,destinations:null}])
        assert.equal(validDemoAuthorization(bad,actor,scope,'CRM',['CRM']),false);
    assert.throws(()=>demoAuthorization('untrusted',scope,['CRM']));
    assert.throws(()=>demoAuthorization(actor,scope,[]));
});
