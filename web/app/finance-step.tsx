'use client';
import {useEffect,useRef,useState} from 'react';
import {WorkflowActions} from './workflow-layout';
import {comparisonCurrent,financeContext,financeSnapshotKey,financeInputKey,financeValidation,normalizedMoney,annualRateLabel,type FinanceInputs,type FinanceSnapshot} from './finance-inputs';
import {FinanceIcon,OfferTerms,commonOfferTiming,selectableOffer,financeMoney as INR,financeDate as date} from './finance-offers';
type Data=Record<string,any>;
const title=(s:string)=>s.replaceAll('_',' ').toLowerCase().replace(/^./,c=>c.toUpperCase());
export function FinanceStep({purchase:p,busy,locked,online,compare,select,onBack}:{purchase:Data;busy:boolean;locked:boolean;online:boolean;compare:(snapshot:FinanceSnapshot)=>Promise<Data>;select:(resultId:string)=>Promise<void>;onBack:()=>void}){
 const [input,setInput]=useState<FinanceInputs>({principal:p.app.requested_loan??'650000.00',downPayment:p.app.down_payment??'170000.00',tenure:String(p.app.tenure??60)});
 const [error,setError]=useState(''),[serverFields,setServerFields]=useState<Record<string,string>>({}),[phase,setPhase]=useState('idle'),[settled,setSettled]=useState(0),[retry,setRetry]=useState(0),[now,setNow]=useState(Date.now());
 const [pending,setPending]=useState<{scope:string;id:string}|null>(null),[terms,setTerms]=useState<Data|null>(null),[confirming,setConfirming]=useState(false),[confirmationError,setConfirmationError]=useState('');
 const confirmAlert=useRef<HTMLDivElement>(null);
 useEffect(()=>{if(confirmationError)confirmAlert.current?.focus();},[confirmationError]);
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
  if(financeInputKey(next)!==key){failed.current='';setError('');setServerFields({});setConfirmationError('');setPending(null);}
 }
 const updating=phase==='waiting'||phase==='saving'||flight.current;
 const usable=current&&valid&&!error&&!updating;
 const canSelect=usable&&!busy&&!locked&&online&&!confirming;
 const scope=JSON.stringify([contextKey,p.check?.id]);
 const selectedId=usable?(pending?.scope===scope?pending.id:p.selection?.result_id||''):'';
 const selected=p.results?.find((r:Data)=>r.id===selectedId);
 const canConfirm=canSelect&&selectableOffer(selected,p.check?.id,now);
 const timing=commonOfferTiming(p.results||[]);
 const shown:Data[]=p.results?.length?p.results:[{id:'empty-1'},{id:'empty-2'},{id:'empty-3'}];
 async function confirm(){
  if(!canConfirm||selecting.current)return;
  const at=Date.now(),state=latest.current,offer=state.p.results.find((r:Data)=>r.id===selectedId);
  if(!comparisonCurrent(state.p,state.input,at)||!selectableOffer(offer,state.p.check?.id,at)){setNow(at);return;}
  selecting.current=true;setConfirming(true);setConfirmationError('');
  try{await select(offer.id);}catch(cause){if(alive.current)setConfirmationError((cause as Error).message||'Could not confirm this offer. Please retry.');}
  finally{selecting.current=false;if(alive.current)setConfirming(false);}
 }
 return <div className="finance-step">
  <section className="card finance-input-panel" aria-labelledby="finance-heading">
   <div className="finance-panel-heading"><h2 id="finance-heading"><FinanceIcon/>Find suitable financing</h2>{p.quote&&<span>Saved on-road price / LTV basis: <b>{INR(p.quote.on_road_total)}</b> · Quote v{p.quote.version}</span>}</div>
   <form onSubmit={e=>e.preventDefault()}><div className="finance-inputs">
    {([['principal','Requested loan (INR)'],['downPayment','Down payment (INR)']] as const).map(([name,label])=><label className="field" key={name}>{label}<input name={name} aria-label={label} type="text" inputMode="decimal" autoComplete="off" value={input[name]} disabled={locked||confirming} aria-invalid={!!fields[name]} aria-describedby={fields[name]?`finance-${name}-error`:undefined} onChange={e=>change(name,e.target.value)}/>{fields[name]&&<small className="field-error" id={`finance-${name}-error`}>{fields[name]}</small>}</label>)}
    <label className="field">Tenure<select name="tenure" aria-label="Tenure" value={input.tenure} disabled={locked||confirming} aria-invalid={!!fields.tenure} aria-describedby={fields.tenure?'finance-tenure-error':undefined} onChange={e=>change('tenure',e.target.value)}>{[12,24,36,48,60,72,84].map(n=><option key={n} value={n}>{n} months</option>)}</select>{fields.tenure&&<small className="field-error" id="finance-tenure-error">{fields.tenure}</small>}</label>
   </div></form>
   <div className="finance-comparison-state">
    <p>Same principal and tenure · Fixed annual rate · Fees upfront</p>
    <div role="status" aria-live="polite">{!online?'Reconnect to update or confirm offers.':!quoteValid?'The vehicle quotation is missing or expired. Return to Vehicle to save a current quotation.':error?'Comparison could not update.':!valid?'Enter valid finance details to compare offers.':usable?'Comparison current':locked?'Saved comparison is not current. This purchase is read-only.':'Updating offers…'}</div>
    {usable&&<small className="finance-common-time">{timing.quoted&&<>Quoted {date(timing.quoted)} IST · </>}{timing.until?<>Valid until {date(timing.until)} IST</>:<>Comparison valid until {date(p.check.expires_at)} IST · Check each bank’s offer validity.</>}</small>}
   </div>
   {!quoteValid&&<p role="alert" className="finance-inline-error">The vehicle quotation is missing or expired.</p>}
   {error&&<div className="error" role="alert">{error} <button className="secondary" disabled={!online||busy||locked||!valid} onClick={()=>{failed.current='';setError('');setServerFields({});setRetry(n=>n+1);}}>Retry comparison</button></div>}
  </section>
  <fieldset className={'offers finance-offers'+(!usable?' outdated':'')} aria-busy={updating}>
   <legend className="finance-sr-only">Bank offers</legend>
   {shown.map((r:Data,index:number)=>{const placeholder=!r.bank_name,checked=selectedId===r.id,unavailable=placeholder||!selectableOffer(r,p.check?.id,now);return <section key={r.id} className={'card finance-offer'+(checked?' chosen':'')} aria-labelledby={`bank-${index}`} onClick={e=>{if(!(e.target as HTMLElement).closest('button,a')&&canSelect&&!unavailable){setPending({scope,id:r.id});setConfirmationError('');}}}>
    <label className="finance-offer-choice"><span className="finance-bank-icon"><FinanceIcon bank/></span><h2 id={`bank-${index}`}>{r.bank_name||'Bank offer'}</h2><input type="radio" name="finance-offer" aria-label={r.bank_name?`Select ${r.bank_name}`:`Bank offer ${index+1} unavailable`} checked={checked} disabled={!canSelect||unavailable} onChange={()=>{setPending({scope,id:r.id});setConfirmationError('');}}/></label>
    <div className="finance-offer-status"><span className={'badge '+(r.outcome==='INDICATIVE_MATCH'?'green':'amber')}>{placeholder?'Awaiting comparison':title(r.outcome)}</span>{!usable&&!placeholder&&<small>Not current</small>}</div>
    <p className="finance-rate">{placeholder?'—':annualRateLabel(r.annual_rate).replace('fixed per year','fixed p.a.')}</p>
    <strong className="emi">{placeholder||r.outcome==='UNAVAILABLE'?'—':INR(r.emi)}</strong><small className="finance-emi-caption">Monthly EMI · {r.tenure||input.tenure} months</small>
    <dl>{([['Requested principal','loan_amount'],['Processing fee','processing_fee'],['Illustrative fee tax','fee_tax'],['Final instalment','final_instalment'],['Total scheduled payments','total_repayment'],['Loan cash outflow','cash_outflow']] as const).map(([label,name])=><div className={'finance-cost-row'+(name==='cash_outflow'?' finance-cost-total':'')} key={name}><dt>{label}</dt><dd>{placeholder?'—':INR(r[name])}</dd></div>)}</dl>
    <p className="finance-assessment">{placeholder?'Complete valid finance details to load offers.':r.reason==='Illustrative criteria met; no lender decision.'?'Criteria met; subject to lender assessment.':r.reason}</p>
    <div className="finance-offer-footer"><div>{!placeholder&&!timing.quoted&&<small>Quoted {date(r.quoted_at)} IST</small>}{!placeholder&&!timing.until&&<small>Valid until {date(r.valid_until)} IST</small>}</div><button type="button" className="text-button finance-terms-button" disabled={placeholder||confirming} aria-label={`Offer terms${r.bank_name?' for '+r.bank_name:''}`} onClick={e=>{e.currentTarget.focus();setTerms(r);}}><span aria-hidden="true">ⓘ</span> Offer terms</button></div>
   </section>;})}
  </fieldset>
  <p className="finance-shared-note">Cash outflow excludes down payment. Fees and illustrative tax are paid upfront. This is not a lender decision.</p>
  {confirmationError&&<div ref={confirmAlert} tabIndex={-1} className="error finance-confirm-error" role="alert">{confirmationError}</div>}
  <WorkflowActions secondary={<button type="button" className="secondary" disabled={busy||confirming||(valid&&!usable&&!error&&online)} onClick={onBack}>← Vehicle</button>}><button type="button" className="finance-confirm" disabled={!canConfirm} onClick={()=>void confirm()}>{confirming?'Confirming…':'Confirm selection & create lead →'}</button></WorkflowActions>
  {terms&&<OfferTerms offer={terms} onClose={()=>setTerms(null)}/>}
 </div>;
}
