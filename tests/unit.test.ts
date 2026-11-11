import {test} from 'node:test';
import assert from 'node:assert/strict';
import {calculate,quoteTotal,money} from '../api/src/finance.js';
import {independentFinance} from './independent-finance.js';
test('FIN_ACCEPT_H third-bank totals match independent rational amortization',()=>{
 const expected=independentFinance('650000.00','9.0000',60,'2000.00','18.0000');
 assert.equal(expected.emi,'13492.93');assert.equal(expected.final_instalment,'13493.02');assert.equal(expected.total_repayment,'809575.89');assert.equal(expected.fee_tax,'360.00');assert.equal(expected.cash_outflow,'811935.89');
 assert.deepEqual(calculate('650000.00','9.0000',60,'2000.00','18.0000'),expected);
});
test('T09/T11 golden quote and independently calculated BigInt schedule',()=>{
assert.equal(quoteTotal({ex_showroom:'720000',registration:'60000',insurance:'30000',accessories:'10000',other_charges:'5000',discount:'5000'}),'820000.00');
// Independent integer-rational oracle: no Decimal and no production calculator reuse.
const round=(n:bigint,d:bigint)=>(n*2n+d)/(2n*d), format=(n:bigint)=>(n/100n)+'.'+String(n%100n).padStart(2,'0');
const principal=65000000n, down=17000000n, onRoad=82000000n, numerator=82n, denominator=12000n, periods=60n;
assert.equal(principal+down,onRoad);
const power=(denominator+numerator)**periods, divisor=denominator**periods;
const emi=round(principal*numerator*power,denominator*(power-divisor));let balance=principal,total=0n;const schedule=[];
for(let month=1;month<=Number(periods);month++){const interest=round(balance*numerator,denominator),payment=month===Number(periods)?balance+interest:emi;balance+=interest-payment;total+=payment;schedule.push({month,interest:format(interest),payment:format(payment),balance:format(balance)});}
const fee=200000n,tax=round(fee*18n,100n);
const independent={emi:format(emi),final_instalment:schedule[59].payment,total_repayment:format(total),processing_fee:format(fee),fee_tax:format(tax),cash_outflow:format(total+fee+tax),schedule};
assert.equal(independent.emi,'13241.96');assert.equal(independent.final_instalment,'13241.97');assert.equal(independent.total_repayment,'794517.61');assert.equal(independent.cash_outflow,'796877.61');assert.equal(balance,0n);
assert.deepEqual(calculate('650000','8.20',60,'2000','18'),independent);
});
test('T11 zero interest and unknown fee remain distinct from zero',()=>{const zero=calculate('120000','0',12,'0','18');assert.equal(zero.emi,'10000.00');assert.equal(zero.cash_outflow,'120000.00');const missing=calculate('120000','0',12,null,'18');assert.equal(missing.cash_outflow,null);assert.equal(missing.processing_fee,null);});
test('T09/T10 invalid inputs cannot be silently rounded',()=>{for(const x of ['-1','0.001','1e5','NaN','10000000000000',1])assert.throws(()=>money(x));assert.throws(()=>calculate('0','8.2',60,'0','0'));assert.throws(()=>calculate('100','8.2',1.5,'0','0'));assert.throws(()=>quoteTotal({ex_showroom:'100',registration:'0',insurance:'0',accessories:'0',other_charges:'0',discount:'101'}));});
test('S6-CALC fractional zero-interest final payment and rate boundaries',()=>{const zero=calculate('100','0',3,'0','0');assert.equal(zero.emi,'33.33');assert.equal(zero.final_instalment,'33.34');assert.equal(zero.total_repayment,'100.00');assert.equal(calculate('1','6',1,'1','0.5').fee_tax,'0.01');for(const bad of ['NaN','Infinity','-1','1e2','1201'])assert.throws(()=>calculate('100',bad,12,'0','18'));for(const tax of ['NaN','Infinity','-1','101'])assert.throws(()=>calculate('100','8.2',12,'0',tax));});
