'use client';
import {useEffect,useRef,useState} from 'react';
import {vehicleAvailable,vehicleOptions,type VehiclePrice as Price,type VehicleQuote as Quote} from './vehicle-options';

const paints:Record<string,string>={Blue:'#3964c2',Silver:'#8a99ad',Red:'#b95149'};
const thumbnails:Record<string,string>={'DEMO-M0:Blue':'/vehicles/city-blue.svg','DEMO-M1:Silver':'/vehicles/tourer-silver.svg','DEMO-M2:Red':'/vehicles/cross-red.svg'};
const components=[['ex_showroom','Ex-showroom'],['registration','Registration'],['insurance','Insurance'],['accessories','Accessories'],['other_charges','Other charges'],['discount','Discount'],['on_road_total','On-road total']] as const;
const amount=(value:unknown)=>{if(typeof value!=='string'||!/^\d+(\.\d{1,2})?$/.test(value))return 'Not available';const [whole,fraction='']=value.split('.');return '₹'+BigInt(whole).toLocaleString('en-IN')+'.'+fraction.padEnd(2,'0');};
type Preview={price_id:string;valid_until:string;preview_token:string;persisted_quote_id:string|null;[key:string]:unknown};
const validUntil=(value:unknown)=>typeof value==='string'&&Number.isFinite(Date.parse(value))?new Date(value).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})+' IST':'Not available';

// Original vector illustrations for the fictional catalogue; no remote image requests.
function CarIllustration({colour,model}:{colour:string;model:string}){
 const paint=paints[colour]||'#8a99ad';
 const tall=model==='Tourer'||model==='Cross';
 return <svg viewBox="0 0 300 140" aria-hidden="true" focusable="false" className="vehicle-illustration">
  <ellipse cx="151" cy="119" rx="119" ry="9" fill="#dce5f1"/>
  <path d={tall?'M27 92 L43 72 L66 65 L95 28 Q103 23 120 23 L199 23 Q212 23 221 40 L240 69 L267 77 Q278 80 279 97 L279 111 L25 111 Z':'M24 94 L39 79 L68 69 L102 39 Q109 32 124 32 L184 32 Q195 32 205 43 L234 70 L266 79 Q276 82 279 99 L279 111 L25 111 Z'} fill={paint}/>
  <path d={tall?'M78 65 L102 32 L142 32 L142 65 Z M151 32 L195 32 Q204 32 210 44 L224 65 L151 65 Z':'M80 69 L112 41 L142 41 L142 69 Z M151 41 L181 41 Q188 41 196 50 L215 69 L151 69 Z'} fill="#d8eaf8"/>
  <path d="M151 73 V101 M80 77 L78 101 M232 77 L235 100" stroke="#173656" strokeWidth="2" opacity=".28"/>
  <path d="M159 79 H174 M95 79 H109" stroke="#eff6ff" strokeWidth="3" strokeLinecap="round"/>
  <rect x="247" y="84" width="25" height="9" rx="3" fill="#ffe8b0"/><rect x="29" y="83" width="13" height="9" rx="3" fill="#ffc3b1"/>
  <path d="M26 108 H278" stroke="#263e58" strokeWidth="8"/>
  {[75,228].map(cx=><g key={cx}><circle cx={cx} cy="109" r="22" fill="#20364f"/><circle cx={cx} cy="109" r="12" fill="#d3deec"/><circle cx={cx} cy="109" r="6" fill="#8193aa"/></g>)}
 </svg>;
}

function VehicleThumbnail({price}:{price:Price}){
 const src=thumbnails[`${price.model_code}:${price.colour}`], [failed,setFailed]=useState(false);
 return src&&!failed?<img className="vehicle-illustration" src={src} alt="" width="300" height="140" onError={()=>setFailed(true)}/>:<CarIllustration colour={price.colour} model={price.model}/>;
}

export function VehicleStep({prices,quote,savedVehicle=null,busy,locked,loadQuotation,saveAndContinue}:{prices:Price[];quote:Quote|null;savedVehicle?:Price|null;busy:boolean;locked:boolean;loadQuotation:(priceId:string,signal:AbortSignal)=>Promise<Preview>;saveAndContinue:(priceId:string,previewToken:string)=>Promise<void>}){
 const [selectedId,setSelectedId]=useState(quote?.price_id||'');
 const [saving,setSaving]=useState(false),inFlight=useRef(false);
 const [saveError,setSaveError]=useState(''),[needsRefresh,setNeedsRefresh]=useState(false),saveErrorRef=useRef<HTMLParagraphElement|null>(null);
 const [result,setResult]=useState<Preview|null>(null),[loading,setLoading]=useState(false),[error,setError]=useState(''),[reload,setReload]=useState(0),[now,setNow]=useState(Date.now());
 const generation=useRef(0),active=useRef<AbortController|null>(null);
 const choices=vehicleOptions(prices,quote,savedVehicle),selected=choices.find(p=>p.id===selectedId);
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
 function select(priceId:string){if(inFlight.current)return;generation.current++;active.current?.abort();setResult(null);setError('');setSaveError('');setNeedsRefresh(false);setLoading(true);setSelectedId(priceId);if(priceId===selectedId)setReload(n=>n+1);}
 async function continueToFinance(){
  if(inFlight.current||busy||locked||needsRefresh||!selected||!valid(selected)||!currentPreview||!result||Date.parse(result.valid_until)<=Date.now())return;
  inFlight.current=true;setSaving(true);setSaveError('');
  try{await saveAndContinue(selected.id,result.preview_token);}
  catch(cause){const failure=cause as {status?:number;message?:string},stale=failure.status===400||failure.status===409;setNeedsRefresh(stale);setSaveError((failure.message||'Could not confirm the saved quotation. Retry Continue to Finance.')+(stale?' Select the car again to refresh the quotation.':''));}
  finally{inFlight.current=false;setSaving(false);}
 }
 return <div className="vehicle-step">
  <section className="card vehicle-choices" aria-labelledby="vehicle-heading">
   <h2 id="vehicle-heading">Choose a vehicle</h2>
   <fieldset className="vehicle-cards" disabled={busy||saving||locked}>
    <legend className="vehicle-legend">Select a car</legend>
    {choices.map(p=><label className={'vehicle-card'+(selectedId===p.id?' selected':'')+(!valid(p)?' unavailable':'')} key={p.id}>
     <input type="radio" name="vehiclePrice" value={p.id} checked={selectedId===p.id} disabled={!valid(p)} onChange={()=>select(p.id)} onClick={()=>{if(p.id===selectedId&&(error||needsRefresh||(!loading&&!currentPreview)))select(p.id);}} aria-label={`${p.brand} ${p.model} ${p.variant} ${p.colour}`}/>
     <VehicleThumbnail key={`${p.model_code}:${p.colour}`} price={p}/>
     <div className="vehicle-card-details"><span className="vehicle-brand">{p.brand}</span><strong>{p.model}</strong>
     <span>{p.variant}</span><span className="vehicle-colour"><i aria-hidden="true" className="vehicle-swatch" style={{backgroundColor:paints[p.colour]||'transparent'}}/>{p.colour}</span><small>{p.fuel} · {p.transmission}</small>
     <b className="vehicle-card-price">{amount(p.on_road_total)}</b><small>{valid(p)?'On-road price':'Saved vehicle · unavailable for a new quote'}</small></div>
    </label>)}
   </fieldset>
   {!choices.length&&<p role="status">No vehicles are available for this branch. Please contact your showroom administrator.</p>}
   {quote&&selectedId===quote.price_id&&(!selected||!valid(selected))&&!locked&&<p role="status">Your saved vehicle is no longer available for a new quotation. Choose an available car to continue. The saved quotation is unchanged.</p>}
  </section>
  <section className="card vehicle-quotation" aria-labelledby="vehicle-quote-heading" aria-live="polite" aria-atomic="true" aria-busy={loading}>
   <h2 id="vehicle-quote-heading">Vehicle quotation</h2>
   {preview?<><p className="vehicle-quote-name">{selected?`${selected.brand} ${selected.model} · ${selected.variant} · ${selected.colour}`:'Saved vehicle quotation'}</p>
    <dl>{components.map(([key,label])=><div className={'dl-row'+(key==='on_road_total'?' vehicle-total':'')} key={key}><dt>{label}</dt><dd>{key==='discount'?'− ':''}{amount(preview[key])}</dd></div>)}<div className="dl-row vehicle-validity"><dt>Valid until</dt><dd>{validUntil(preview.valid_until)}</dd></div></dl>
    <small>{currentSaved?'Saved quotation.':'Not saved yet. Saved when you continue.'}</small>
    {!historical&&!currentPreview&&<p role="alert">This quotation expired. Select the car again to refresh it.</p>}
   </>:loading?<p role="status">Loading vehicle quotation…</p>:error?<p className="error" role="alert">{error}</p>:<p className="muted">Select a car to see its quotation.</p>}
   {saveError&&<p ref={saveErrorRef} tabIndex={-1} className="error vehicle-save-error" role="alert">{saveError}</p>}
   {!locked&&<button className="vehicle-continue" disabled={busy||saving||needsRefresh||!available||!currentPreview} onClick={()=>void continueToFinance()}>{saving?'Saving quotation…':'Continue to Finance →'}</button>}
  </section>
 </div>;
}
