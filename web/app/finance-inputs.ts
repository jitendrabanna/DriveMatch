export type FinanceInputs={principal:string;downPayment:string;tenure:string};
export type FinanceContext={applicationId:string;customerId:string;profileId:string;quoteId:string;quoteVersion:number;onRoadTotal:string};
export type FinanceSnapshot={context:FinanceContext;input:FinanceInputs;version:number};
export function financeContext(p:Record<string,any>):FinanceContext{
 return {applicationId:p.app.id,customerId:p.customer?.id,profileId:p.financialProfile?.id,quoteId:p.quote?.id,quoteVersion:p.quote?.version,onRoadTotal:p.quote?.on_road_total};
}
export function financeSnapshotKey(p:Record<string,any>,input:FinanceInputs){return JSON.stringify([financeContext(p),financeInputKey(input)]);}
export function comparisonMatches(p:Record<string,any>,input:FinanceInputs){
 return !!p.check&&p.check.application_id===p.app.id&&p.check.vehicle_quote_id===p.quote?.id&&p.check.financial_profile_id===p.financialProfile?.id&&
  financeInputKey(input)===financeInputKey({principal:p.app.requested_loan??'',downPayment:p.app.down_payment??'',tenure:String(p.app.tenure??'')})&&
  !!p.results?.length&&p.results.every((r:Record<string,any>)=>r.check_id===p.check.id&&normalizedMoney(r.loan_amount)===normalizedMoney(input.principal)&&String(r.tenure)===input.tenure);
}
export function comparisonCurrent(p:Record<string,any>,input:FinanceInputs,now:number){
 return comparisonMatches(p,input)&&p.check.status==='CURRENT'&&Date.parse(p.check.expires_at)>now&&Date.parse(p.quote.valid_until)>now&&
  p.results.every((r:Record<string,any>)=>r.outcome==='UNAVAILABLE'||Date.parse(r.valid_until)>now);
}
export function paise(value:unknown):bigint|null{
 if(typeof value!=='string'||!/^\d{1,12}(\.\d{1,2})?$/.test(value))return null;
 const [whole,fraction='']=value.split('.');return BigInt(whole)*100n+BigInt(fraction.padEnd(2,'0'));
}
export function normalizedMoney(value:string){const n=paise(value);return n===null?null:`${n/100n}.${String(n%100n).padStart(2,'0')}`;}
export function financeValidation(input:FinanceInputs,total:unknown){
 const errors:Record<string,string>={},p=paise(input.principal),d=paise(input.downPayment),q=paise(total);
 if(q===null||q<=0n)errors.downPayment='Save a valid vehicle quotation before comparing offers.';
 if(p===null||p<=0n)errors.principal='Enter a loan amount greater than zero, with up to two decimal places.';
 if(d===null)errors.downPayment='Enter a down payment of zero or more, with up to two decimal places.';
 if(!errors.principal&&!errors.downPayment&&p!==null&&d!==null&&q!==null&&p+d!==q)errors.downPayment='Requested loan plus down payment must equal the saved on-road total.';
 if(!['12','24','36','48','60','72','84'].includes(input.tenure))errors.tenure='Choose an available tenure.';
 return errors;
}
export function financeInputKey(input:FinanceInputs){return JSON.stringify([normalizedMoney(input.principal),normalizedMoney(input.downPayment),input.tenure]);}
export function rateDisplay(value:unknown){
 // API rates are decimal strings in annual percentage units (8.2000 = 8.20%).
 // Round only the display string; never convert units or feed it to the calculator.
 if(typeof value!=='string'||!/^\d+(\.\d+)?$/.test(value))return 'Not supplied';
 const [whole,decimal='']=value.split('.'),digits=decimal.padEnd(3,'0');let hundredths=BigInt(whole)*100n+BigInt(digits.slice(0,2));if(Number(digits[2])>=5)hundredths++;
 return `${hundredths/100n}.${String(hundredths%100n).padStart(2,'0')}`;
}
export function annualRateLabel(value:unknown){
 const rate=rateDisplay(value);
 return rate==='Not supplied'?rate:`${rate}% fixed per year`;
}
