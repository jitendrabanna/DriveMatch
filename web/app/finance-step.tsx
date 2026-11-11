'use client';
import {useEffect,useRef,useState} from 'react';
import {comparisonCurrent,financeContext,financeSnapshotKey,financeInputKey,financeValidation,normalizedMoney,annualRateLabel,type FinanceInputs,type FinanceSnapshot} from './finance-inputs';
type Data=Record<string,any>;
const INR=(v:unknown)=>{if(v===null||v===undefined)return 'Not supplied';const [w,f='']=String(v).split('.');return '₹'+BigInt(w).toLocaleString('en-IN')+'.'+f.padEnd(2,'0');};
const date=(v:string)=>v?new Date(v).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'}):'Not observed';
const title=(s:string)=>s.replaceAll('_',' ').toLowerCase().replace(/^./,c=>c.toUpperCase());
export function FinanceStep({purchase:p,busy,locked,online,compare,select}:{purchase:Data;busy:boolean;locked:boolean;online:boolean;compare:(snapshot:FinanceSnapshot)=>Promise<Data>;select:(resultId:string)=>Promise<void>}){
 const [input,setInput]=useState<FinanceInputs>({principal:p.app.requested_loan??'650000.00',downPayment:p.app.down_payment??'170000.00',tenure:String(p.app.tenure??60)});
 const [error,setError]=useState(''),[serverFields,setServerFields]=useState<Record<string,string>>({}),[phase,setPhase]=useState('idle'),[settled,setSettled]=useState(0),[retry,setRetry]=useState(0),[now,setNow]=useState(Date.now());
 const flight=useRef(false),failed=useRef(''),alive=useRef(true),latest=useRef({p,input,online,locked,compare}),selecting=useRef(false);
 latest.current={p,input,online,locked,compare};
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;};},[]);
 useEffect(()=>{const t=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(t);},[]);
 const validation=financeValidation(input,p.quote?.on_road_total),fields={...validation,...serverFields};
 const key=financeInputKey(input),contextKey=financeSnapshotKey(p,input);
 const quoteValid=!!p.quote&&Date.parse(p.quote.valid_until)>now;
 const current=comparisonCurrent(p,input,now);
 const valid=quoteValid&&Object.keys(validation).length===0;
 useEffect(()=>{
  if(locked||!online||!valid||current){if(!flight.current)setPhase(current?'ready':'idle');return;}
  if(flight.current||failed.current===contextKey)return;
  setPhase('waiting');
  const timer=setTimeout(async()=>{
   if(flight.current)return;
   const before=latest.current;
   if(!before.online||before.locked||financeSnapshotKey(before.p,before.input)!==contextKey)return;
   flight.current=true;setPhase('saving');setError('');setServerFields({});
   const snapshot:FinanceSnapshot={context:financeContext(before.p),input:{...before.input,principal:normalizedMoney(before.input.principal)!,downPayment:normalizedMoney(before.input.downPayment)!},version:before.p.app.row_version};
   try{await before.compare(snapshot);}
   catch(cause){if(alive.current&&financeSnapshotKey(latest.current.p,latest.current.input)===contextKey){failed.current=contextKey;setError((cause as Error).message||'Could not save the comparison. Retry when connected.');setServerFields((cause as {fields?:Record<string,string>}).fields||{});setPhase('error');}}
   finally{flight.current=false;if(alive.current){setSettled(n=>n+1);}}
  },500);
  return()=>clearTimeout(timer);
 },[contextKey,key,valid,current,locked,online,settled,retry]);
 function change(field:keyof FinanceInputs,value:string){
  const next={...input,[field]:value};setInput(next);
  // Reformatting the same failed input is not a new attempt. Keep its explicit
  // retry action instead of clearing the error and leaving an idle comparison.
  if(financeInputKey(next)!==key){failed.current='';setError('');setServerFields({});}
 }
 const canSelect=current&&valid&&!error&&!flight.current&&phase!=='waiting'&&phase!=='saving'&&!busy&&!locked&&online;
 async function choose(id:string){
  if(!canSelect||selecting.current)return;
  const at=Date.now(),state=latest.current,offer=state.p.results.find((r:Data)=>r.id===id);
  if(!comparisonCurrent(state.p,state.input,at)||!offer||Date.parse(offer.valid_until)<=at){setNow(at);return;}
  selecting.current=true;try{await select(id);}finally{selecting.current=false;}
 }
 return <div className="finance-step">
  <section className="card" aria-labelledby="finance-heading"><h2 id="finance-heading">Find suitable financing</h2>
   <p>Same principal and tenure across all outcomes. Fixed annual nominal rate; monthly reducing balance; first payment after one month. Fees and illustrative tax are paid upfront.</p>
   {p.quote&&<p className="notice">Saved on-road price / LTV basis: <b>{INR(p.quote.on_road_total)}</b> · Quote v{p.quote.version}</p>}
   <form onSubmit={e=>e.preventDefault()}><div className="finance-inputs">
    {([['principal','Requested loan (INR)'],['downPayment','Down payment (INR)']] as const).map(([name,label])=><label className="field" key={name}>{label}<input name={name} aria-label={label} type="text" inputMode="decimal" autoComplete="off" value={input[name]} disabled={locked||selecting.current} aria-invalid={!!fields[name]} aria-describedby={fields[name]?`finance-${name}-error`:undefined} onChange={e=>change(name,e.target.value)}/>{fields[name]&&<small className="field-error" id={`finance-${name}-error`}>{fields[name]}</small>}</label>)}
    <label className="field">Tenure<select name="tenure" aria-label="Tenure" value={input.tenure} disabled={locked||selecting.current} aria-invalid={!!fields.tenure} aria-describedby={fields.tenure?'finance-tenure-error':undefined} onChange={e=>change('tenure',e.target.value)}>{[12,24,36,48,60,72,84].map(n=><option key={n} value={n}>{n} months</option>)}</select>{fields.tenure&&<small className="field-error" id="finance-tenure-error">{fields.tenure}</small>}</label>
   </div></form>
   {!quoteValid&&<p role="alert" className="notice">The vehicle quotation is missing or expired. Return to Vehicle to save a current quotation.</p>}
   {quoteValid&&!valid&&!locked&&<p role="status">Enter valid finance details to compare offers.</p>}
   {online&&!locked&&!error&&valid&&!current&&<p role="status">Updating offers…</p>}
   {error&&<div className="error" role="alert">{error}<div><button className="secondary" disabled={!online||busy||locked||!valid} onClick={()=>{failed.current='';setError('');setServerFields({});setRetry(n=>n+1);}}>Retry comparison</button></div></div>}
   {current&&!error&&!flight.current&&<p>Saved comparison · CURRENT · Expires {date(p.check.expires_at)} · {p.check.calculation_version}</p>}
  </section>
  <div className="offers" aria-busy={phase==='saving'||phase==='waiting'}>{(current&&!error&&!flight.current?p.results:[]).map((r:Data)=><section key={r.id} className={'card '+(p.selection?.result_id===r.id?'chosen':'')}>
   <h2>{r.bank_name}</h2><span className={'badge '+(r.outcome==='INDICATIVE_MATCH'?'green':'amber')}>{title(r.outcome)}</span><p>{annualRateLabel(r.annual_rate)}</p>
   <strong className="emi">{r.outcome==='UNAVAILABLE'?'—':INR(r.emi)}</strong><small>Monthly EMI · {r.tenure} months</small>
   <dl><dt>Requested principal</dt><dd>{INR(r.loan_amount)}</dd><dt>Processing fee</dt><dd>{INR(r.processing_fee)}</dd><dt>Illustrative fee tax</dt><dd>{INR(r.fee_tax)}</dd><dt>Final instalment</dt><dd>{INR(r.final_instalment)}</dd><dt>Total scheduled payments</dt><dd>{INR(r.total_repayment)}</dd><dt>Loan cash outflow</dt><dd>{INR(r.cash_outflow)}</dd></dl>
   <p className="muted">Excludes down payment. Fees are not financed. Token receipt is not subtracted again.</p><p>{r.reason==='Illustrative criteria met; no lender decision.'?'Criteria met; subject to lender assessment.':r.reason}</p>
   <small>Quoted {date(r.quoted_at)}<br/>Valid until {date(r.valid_until)} · {r.terms_version}</small>
   <button disabled={!canSelect||r.outcome!=='INDICATIVE_MATCH'||r.cash_outflow===null||Date.parse(r.valid_until)<=now} onClick={()=>void choose(r.id)}>{p.selection?.result_id===r.id?'Continue with selected offer':'Confirm selection & create lead'}</button>
  </section>)}</div>
 </div>;
}
