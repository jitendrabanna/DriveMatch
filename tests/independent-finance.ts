// Test-only integer/rational oracle. Does not import Decimal or production code.
export function independentFinance(principal:string,annualRate:string,months:number,fee:string,taxRate:string){
 const fraction=(v:string)=>{const [whole,part='']=v.split('.');return {n:BigInt(whole+part),d:10n**BigInt(part.length)};};
 const round=(n:bigint,d:bigint)=>(n*2n+d)/(2n*d);
 const paise=(v:string)=>{const {n,d}=fraction(v);if(n*100n%d!==0n)throw Error('Oracle money must have exact paise');return n*100n/d;};
 const format=(n:bigint)=>`${n/100n}.${String(n%100n).padStart(2,'0')}`;
 const rate=fraction(annualRate),num=rate.n,den=rate.d*1200n,periods=BigInt(months),opening=paise(principal);
 const power=(den+num)**periods,divisor=den**periods;
 const emi=num===0n?round(opening,periods):round(opening*num*power,den*(power-divisor));
 let balance=opening,total=0n;const schedule=[];
 for(let month=1;month<=months;month++){
  const interest=round(balance*num,den),payment=month===months?balance+interest:emi;
  balance+=interest-payment;total+=payment;schedule.push({month,interest:format(interest),payment:format(payment),balance:format(balance)});
 }
 if(balance!==0n)throw Error('Oracle final payment did not clear the balance');
 const processing=paise(fee),tax=fraction(taxRate),feeTax=round(processing*tax.n,tax.d*100n);
 return {emi:format(emi),final_instalment:schedule.at(-1)!.payment,total_repayment:format(total),processing_fee:format(processing),fee_tax:format(feeTax),cash_outflow:format(total+processing+feeTax),schedule};
}
