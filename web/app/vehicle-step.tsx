'use client';
import {useEffect,useRef,useState} from 'react';
import {ColourChoices,VehiclePhoto,VehiclePreview} from './vehicle-preview';
import {WorkflowActions} from './workflow-layout';
import {configuration,vehicleGroups,vehicleAvailable,vehicleOptions,type VehiclePrice as Price,type VehicleQuote as Quote} from './vehicle-options';

const components=[['ex_showroom','Ex-showroom'],['registration','Registration'],['insurance','Insurance'],['accessories','Accessories'],['other_charges','Other charges'],['discount','Discount'],['on_road_total','On-road total']] as const;
const amount=(value:unknown)=>{if(typeof value!=='string'||!/^\d+(\.\d{1,2})?$/.test(value))return 'Not available';const [whole,fraction='']=value.split('.');return '₹'+BigInt(whole).toLocaleString('en-IN')+'.'+fraction.padEnd(2,'0');};
type Preview={price_id:string;valid_until:string;preview_token:string;persisted_quote_id:string|null;[key:string]:unknown};
const validUntil=(value:unknown)=>typeof value==='string'&&Number.isFinite(Date.parse(value))?new Date(value).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})+' IST':'Not available';

export function VehicleStep({prices,quote,savedVehicle=null,busy,locked,loadQuotation,saveAndContinue,onBack}:{prices:Price[];quote:Quote|null;savedVehicle?:Price|null;busy:boolean;locked:boolean;loadQuotation:(priceId:string,signal:AbortSignal)=>Promise<Preview>;saveAndContinue:(priceId:string,previewToken:string)=>Promise<void>;onBack:()=>void}){
 const [selectedId,setSelectedId]=useState(quote?.price_id||'');
 const [saving,setSaving]=useState(false),inFlight=useRef(false);
 const [saveError,setSaveError]=useState(''),[needsRefresh,setNeedsRefresh]=useState(false),saveErrorRef=useRef<HTMLParagraphElement|null>(null);
 const [result,setResult]=useState<Preview|null>(null),[loading,setLoading]=useState(false),[error,setError]=useState(''),[reload,setReload]=useState(0),[now,setNow]=useState(Date.now());
 const generation=useRef(0),active=useRef<AbortController|null>(null);
 const choices=vehicleOptions(prices,quote,savedVehicle),selected=choices.find(p=>p.id===selectedId);
 const groups=vehicleGroups(choices);
 const [prospective,setProspective]=useState<Record<string,string>>({});
 const [page,setPage]=useState(()=>Math.max(0,Math.floor(groups.findIndex(g=>g.options.some(p=>p.id===quote?.price_id))/3)));
 const [previewGroup,setPreviewGroup]=useState<string|null>(null);
 const pages=Math.max(1,Math.ceil(groups.length/3)),visiblePage=Math.min(page,pages-1);
 const rowPrice=(options:Price[])=>options.find(p=>p.id===selectedId)||options.find(p=>p.id===prospective[options[0].model_code])||options[0];
 const popup=groups.find(g=>g.key===previewGroup);
 const valid=vehicleAvailable;
 const available=!!selected&&valid(selected,now),historical=!!quote&&quote.price_id===selectedId&&(locked||!available);
 const preview=historical?quote:result?.price_id===selectedId&&!loading&&!error?result:null;
 const currentSaved=historical||!!(result?.persisted_quote_id&&result.persisted_quote_id===quote?.id);
 const currentPreview=!!result&&result.price_id===selectedId&&!loading&&!error&&Date.parse(result.valid_until)>now;
 useEffect(()=>{const timer=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(timer);},[]);
 useEffect(()=>{if(saveError)saveErrorRef.current?.focus();},[saveError]);
 useEffect(()=>{
  const request=++generation.current,controller=new AbortController();active.current=controller;
  setResult(null);setError('');setLoading(false);
  if(!selectedId||!available||locked)return()=>controller.abort();
  setLoading(true);
  void loadQuotation(selectedId,controller.signal).then(value=>{
   if(request!==generation.current||controller.signal.aborted)return;
   if(value.price_id!==selectedId||!value.preview_token||!Number.isFinite(Date.parse(value.valid_until))||Date.parse(value.valid_until)<=Date.now())throw new Error('The quotation is unavailable or expired. Select the car again to retry.');
   setResult(value);
  }).catch(cause=>{if(request===generation.current&&!controller.signal.aborted)setError((cause as {status?:number}).status&&((cause as {status:number}).status<500)?(cause as Error).message:'Could not load the quotation. Select the car again to retry.');})
   .finally(()=>{if(request===generation.current&&!controller.signal.aborted)setLoading(false);});
  return()=>{generation.current++;controller.abort();};
 // A passive application refresh must not discard the exact preview retained for
 // a save retry, including when the server committed but its response was lost.
 },[selectedId,available,locked,reload,loadQuotation]);
 function select(priceId:string){if(inFlight.current||busy||locked)return;generation.current++;active.current?.abort();setResult(null);setError('');setSaveError('');setNeedsRefresh(false);setLoading(true);setSelectedId(priceId);if(priceId===selectedId)setReload(n=>n+1);}
 async function continueToFinance(){
  if(inFlight.current||busy||locked||needsRefresh||!selected||!valid(selected)||!currentPreview||!result||Date.parse(result.valid_until)<=Date.now())return;
  inFlight.current=true;setSaving(true);setSaveError('');
  try{await saveAndContinue(selected.id,result.preview_token);}
  catch(cause){const failure=cause as {status?:number;message?:string},stale=failure.status===400||failure.status===409;setNeedsRefresh(stale);setSaveError((failure.message||'Could not confirm the saved quotation. Retry Continue to Finance.')+(stale?' Select the car again to refresh the quotation.':''));}
  finally{inFlight.current=false;setSaving(false);}
 }
 function changeConfiguration(price:Price){
  if(inFlight.current||busy||locked)return;
  setProspective(old=>({...old,[price.model_code]:price.id}));
  if(selected?.model_code===price.model_code)select(price.id);
 }
 const disabled=busy||saving||locked;
 return <div className="vehicle-step">
  <section className="card vehicle-choices" aria-labelledby="vehicle-heading">
   <h2 id="vehicle-heading">Choose a vehicle</h2>
   <fieldset className="vehicle-rows">
    <legend className="vehicle-legend">Select a car</legend>
    {groups.slice(visiblePage*3,visiblePage*3+3).map(group=>{const p=rowPrice(group.options),isSelected=selected?.model_code===group.key;return <div className={'vehicle-row'+(isSelected?' selected':'')} key={group.key} data-model={group.key}>
     <label className="car-select"><input type="radio" name="vehiclePrice" value={p.id} checked={isSelected} disabled={disabled||!valid(p)} onChange={()=>select(p.id)} onClick={()=>{if(p.id===selectedId&&(error||needsRefresh||(!loading&&!currentPreview)))select(p.id);}} aria-label={`${p.brand} ${p.model} ${p.variant} ${p.colour}`}/><span className="vehicle-photo"><VehiclePhoto price={p}/></span></label>
     <div className="car-details"><h3>{p.model}</h3><small>{p.body_type||p.brand} · {p.variant} · {p.transmission}</small><strong>{amount(p.on_road_total)}</strong></div>
     <div className="car-configuration"><ColourChoices price={p} options={group.options} disabled={disabled} onChange={changeConfiguration}/><div className="car-fuels" role="group" aria-label={`${p.model} fuel`}>{['Petrol','Diesel'].map(fuel=>{const target=configuration(group.options,p,{fuel});return <button type="button" key={fuel} disabled={disabled||!target} aria-pressed={p.fuel===fuel} onClick={()=>target&&changeConfiguration(target)}>{fuel}</button>;})}</div></div>
     <button type="button" className="car-expand secondary" aria-label={`Preview ${p.brand} ${p.model}`} disabled={busy||saving} onClick={e=>{e.currentTarget.focus();setPreviewGroup(group.key);}}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><circle cx="10" cy="10" r="6"/><path d="m15 15 6 6M7 10h6m-3-3v6"/></svg></button>
    </div>;})}
   </fieldset>
   {!choices.length&&<p role="status">No vehicles are available for this branch. Please contact your showroom administrator.</p>}
   <nav className="vehicle-pagination" aria-label="Vehicle pages"><span>Showing {groups.length?visiblePage*3+1:0}–{Math.min((visiblePage+1)*3,groups.length)} of {groups.length}</span><button type="button" className="secondary" disabled={busy||saving||visiblePage===0} onClick={()=>setPage(visiblePage-1)}>Previous</button>{Array.from({length:pages},(_,n)=><button type="button" key={n} className={visiblePage===n?'':'secondary'} aria-label={`Page ${n+1}`} aria-current={visiblePage===n?'page':undefined} disabled={busy||saving} onClick={()=>setPage(n)}>{n+1}</button>)}<button type="button" className="secondary" disabled={busy||saving||visiblePage===pages-1} onClick={()=>setPage(visiblePage+1)}>Next</button></nav>
   {quote&&selectedId===quote.price_id&&(!selected||!valid(selected))&&!locked&&<p role="status">Your saved vehicle is no longer available for a new quotation. Choose an available car to continue. The saved quotation is unchanged.</p>}
  </section>
  <section className="card vehicle-quotation" aria-labelledby="vehicle-quote-heading" aria-live="polite" aria-atomic="true" aria-busy={loading}>
   <h2 id="vehicle-quote-heading"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Zm3 4h6m-6 4h6m-6 4h4"/></svg>Vehicle quotation</h2>
   <div className="vehicle-quote-summary"><strong>{selected?`${selected.model} · ${selected.variant}`:'No vehicle selected'}</strong><small>{selected?`${selected.colour} · ${selected.fuel} · ${selected.transmission}`:'Select a car to see its quotation.'}</small></div>
   <dl>{components.map(([key,label])=><div className={'dl-row'+(key==='on_road_total'?' vehicle-total':'')} key={key}><dt>{label}</dt><dd>{preview?(key==='discount'?'− ':'')+amount(preview[key]):'—'}</dd></div>)}</dl>
   <div className="vehicle-quote-meta"><small>Quoted {preview?.quoted_at?validUntil(preview.quoted_at):'—'}</small><small>Valid until {preview?validUntil(preview.valid_until):'—'}</small><small>{preview?(currentSaved?`Saved quotation${quote?.version?' · v'+quote.version:''}.`:'Not saved yet. Saved when you continue.'):' '}</small></div>
   {loading&&<p role="status" className="vehicle-feedback">Loading vehicle quotation…</p>}
   {error&&<p className="error vehicle-feedback" role="alert">{error}</p>}
   {!historical&&preview&&!currentPreview&&<p className="vehicle-feedback" role="alert">This quotation expired. Select the car again to refresh it.</p>}
   {saveError&&<p ref={saveErrorRef} tabIndex={-1} className="error vehicle-save-error" role="alert">{saveError}</p>}
  </section>
  <WorkflowActions secondary={<button className="secondary" disabled={busy||saving} onClick={onBack}>← Customer</button>}>{!locked&&<button className="vehicle-continue" disabled={disabled||needsRefresh||!available||!currentPreview} onClick={()=>void continueToFinance()}>{saving?'Saving quotation…':'Continue to Finance →'}</button>}</WorkflowActions>
  {popup&&<VehiclePreview price={rowPrice(popup.options)} options={popup.options} disabled={disabled} onChange={changeConfiguration} onClose={()=>setPreviewGroup(null)}/>}
 </div>;
}
