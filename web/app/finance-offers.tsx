'use client';
import {useEffect,useRef} from 'react';
import {annualRateLabel} from './finance-inputs';
type Data=Record<string,any>;
export const financeMoney=(v:unknown)=>{if(v===null||v===undefined)return 'Not supplied';const [w,f='']=String(v).split('.');return '₹'+BigInt(w).toLocaleString('en-IN')+'.'+f.padEnd(2,'0');};
export const financeDate=(v:string)=>v?new Date(v).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'}):'Not supplied';
export function FinanceIcon({bank=false}:{bank?:boolean}){return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">{bank?<><path d="m3 8 9-5 9 5v2H3zM3 21h18M5 18V12m7 6V12m7 6V12M3 18h18"/></>:<><rect x="5" y="2" width="14" height="20" rx="2"/><path d="M8 6h8M8 10h2m4 0h2M8 14h2m4 0h2M8 18h2m4 0h2"/></>}</svg>;}
export function selectableOffer(r:Data|undefined,checkId:string,now:number){return !!r&&r.check_id===checkId&&r.outcome==='INDICATIVE_MATCH'&&r.cash_outflow!==null&&r.cash_outflow!==undefined&&Date.parse(r.valid_until)>now;}
// Compare instants exactly. Similar-looking timestamps are not assumed shared.
export function commonOfferTiming(results:Data[]){
 const common=(key:string)=>results.length&&results.every(r=>Number.isFinite(Date.parse(r[key]))&&Date.parse(r[key])===Date.parse(results[0][key]))?results[0][key]:null;
 return {quoted:common('quoted_at'),until:common('valid_until')};
}
export function OfferTerms({offer:r,onClose}:{offer:Data;onClose:()=>void}){
 const dialog=useRef<HTMLDialogElement>(null);
 useEffect(()=>{const opener=document.activeElement as HTMLElement|null,node=dialog.current;node?.showModal();
  const trap=(e:KeyboardEvent)=>{if(e.key!=='Tab'||!node?.open)return;const items=[...node.querySelectorAll<HTMLElement>('button:not(:disabled),[tabindex="0"]')];if(!items.length)return;e.preventDefault();const i=items.indexOf(document.activeElement as HTMLElement);items[(i+(e.shiftKey?-1:1)+items.length)%items.length].focus();};
  document.addEventListener('keydown',trap,true);return()=>{document.removeEventListener('keydown',trap,true);node?.close();opener?.focus();};
 },[]);
 return <dialog className="finance-terms" ref={dialog} aria-labelledby="finance-terms-title" onCancel={e=>{e.preventDefault();onClose();}}>
  <div className="finance-terms-heading"><h2 id="finance-terms-title">{r.bank_name} · Offer terms</h2><button className="secondary" type="button" autoFocus onClick={onClose}>Close ×</button></div>
  <div className="finance-terms-body" tabIndex={0} aria-label="Offer terms details">
   <p>{annualRateLabel(r.annual_rate)}. Monthly reducing balance; first payment after one month. The final instalment clears the remaining balance.</p>
   <p>Processing fee and illustrative tax are paid upfront, not financed. Loan cash outflow excludes down payment. The token receipt is not subtracted again.</p>
   <dl><dt>Requested principal</dt><dd>{financeMoney(r.loan_amount)}</dd><dt>Tenure</dt><dd>{r.tenure} months</dd><dt>Processing fee</dt><dd>{financeMoney(r.processing_fee)}</dd><dt>Illustrative fee tax</dt><dd>{financeMoney(r.fee_tax)}</dd></dl>
   <p>{r.reason}</p><p>This comparison is indicative, not a lender decision.</p>
   <dl><dt>Quoted (IST)</dt><dd>{financeDate(r.quoted_at)}</dd><dt>Valid until (IST)</dt><dd>{financeDate(r.valid_until)}</dd><dt>Terms version</dt><dd>{r.terms_version||'Not supplied'}</dd></dl>
  </div>
 </dialog>;
}
