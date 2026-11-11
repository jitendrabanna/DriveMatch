import assert from 'node:assert/strict';
import test from 'node:test';
import {annualRateLabel,comparisonCurrent,comparisonMatches,financeContext,financeSnapshotKey,financeValidation,financeInputKey,rateDisplay,paise} from '../web/app/finance-inputs.js';
test('Finance validation distinguishes complete exact amounts from incomplete/invalid inputs',()=>{
 assert.deepEqual(financeValidation({principal:'650000',downPayment:'170000.00',tenure:'60'},'820000.00'),{});
 for(const value of ['', '-1','1e3','650000.','650000.001','NaN','Infinity'])assert.ok(financeValidation({principal:value,downPayment:'170000',tenure:'60'},'820000.00').principal);
 assert.ok(financeValidation({principal:'650000',downPayment:'',tenure:'60'},'820000.00').downPayment);
 assert.ok(financeValidation({principal:'650000',downPayment:'170001',tenure:'60'},'820000.00').downPayment);
 assert.ok(financeValidation({principal:'650000',downPayment:'170000',tenure:'13'},'820000.00').tenure);
});

test('Exact comparison context includes purchase, customer, profile and saved quotation version/total',()=>{
 const input={principal:'650000.00',downPayment:'170000.00',tenure:'60'};
 const p={app:{id:'app',requested_loan:input.principal,down_payment:input.downPayment,tenure:60},customer:{id:'customer'},financialProfile:{id:'profile'},quote:{id:'quote',version:1,on_road_total:'820000.00'},check:{id:'check',application_id:'app',vehicle_quote_id:'quote',financial_profile_id:'profile'},results:[{check_id:'check',loan_amount:'650000.00',tenure:60}]};
 assert.equal(comparisonMatches(p,input),true);
 for(const change of [{customerId:'other'},{profileId:'other'},{quoteId:'other'},{quoteVersion:2},{onRoadTotal:'830000.00'}])assert.notEqual(JSON.stringify(financeContext(p)),JSON.stringify({...financeContext(p),...change}));
 assert.notEqual(financeSnapshotKey(p,input),financeSnapshotKey({...p,quote:{...p.quote,version:2}},input));
 assert.equal(comparisonMatches({...p,check:{...p.check,application_id:'other'}},input),false);
 assert.equal(comparisonMatches({...p,results:[{...p.results[0],loan_amount:'640000.00'}]},input),false);
 assert.equal(comparisonMatches({...p,results:[{...p.results[0],tenure:48}]},input),false);
 assert.equal(comparisonMatches({...p,results:[]},input),false);
 assert.ok(financeValidation(input,null).downPayment);
});
test('Money validation/key uses exact paise, permits zero down payment and ignores equivalent formatting',()=>{
 assert.equal(paise('999999999999.99'),99999999999999n);
 assert.deepEqual(financeValidation({principal:'820000',downPayment:'0',tenure:'12'},'820000.00'),{});
 assert.equal(financeInputKey({principal:'650000',downPayment:'170000',tenure:'60'}),financeInputKey({principal:'650000.00',downPayment:'170000.00',tenure:'60'}));
});

test('Current means unexpired quote, comparison and active offers; unavailable outcomes do not refresh forever',()=>{
 const now=Date.now(),future=new Date(now+60000).toISOString(),past=new Date(now-1).toISOString(),input={principal:'650000.00',downPayment:'170000.00',tenure:'60'};
 const p={app:{id:'app',requested_loan:input.principal,down_payment:input.downPayment,tenure:60},customer:{id:'customer'},financialProfile:{id:'profile'},quote:{id:'quote',version:1,on_road_total:'820000.00',valid_until:future},check:{id:'check',application_id:'app',vehicle_quote_id:'quote',financial_profile_id:'profile',status:'CURRENT',expires_at:future},results:[{check_id:'check',loan_amount:'650000.00',tenure:60,outcome:'INDICATIVE_MATCH',valid_until:future}]};
 assert.equal(comparisonCurrent(p,input,now),true);
 assert.equal(comparisonCurrent({...p,quote:{...p.quote,valid_until:past}},input,now),false);
 assert.equal(comparisonCurrent({...p,check:{...p.check,expires_at:past}},input,now),false);
 assert.equal(comparisonCurrent({...p,results:[{...p.results[0],valid_until:past}]},input,now),false);
 assert.equal(comparisonCurrent({...p,results:[{...p.results[0],valid_until:past,outcome:'UNAVAILABLE'}]},input,now),true);
 assert.equal(comparisonCurrent(p,input,now+60001),false);
});
test('Annual rate formatting is exactly two places and does not mutate calculation inputs',()=>{
 for(const [input,expected] of [['8.2000','8.20'],['8.6000','8.60'],['8.2500','8.25'],['9.0000','9.00'],['0','0.00'],['8.205','8.21'],['9.9999','10.00'],['0.0825','0.08']]){assert.equal(rateDisplay(input),expected);assert.equal(annualRateLabel(input),`${expected}% fixed per year`);}
 for(const missing of [null,undefined,'','NaN','8.20%',8.2]){assert.equal(rateDisplay(missing),'Not supplied');assert.equal(annualRateLabel(missing),'Not supplied');}
});
