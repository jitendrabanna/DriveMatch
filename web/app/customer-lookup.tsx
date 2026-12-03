'use client';
import {useEffect,useRef,useState} from 'react';
import {CustomerProfileSummary} from './customer-profile-fields';
import {WorkflowActions} from './workflow-layout';
import type {ReactNode} from 'react';
import {normalizeCustomerIdentifier,invalidIdentifierMessage,customerLookupUnavailableMessage} from '#customer-identifier';

type RecordData=Record<string,any>;
type RequestOptions={signal:AbortSignal};
type Props={busy:boolean;readOnly?:boolean;initialData?:RecordData;secondaryAction?:ReactNode;onLookup:(identifier:string,options:RequestOptions)=>Promise<RecordData>;onReset?:()=>void;onPreviewName?:(name:string|null)=>void;onContinue:(result:RecordData,key:string)=>Promise<void>};

export function CustomerLookup({busy,readOnly=false,initialData,secondaryAction,onLookup,onReset,onPreviewName,onContinue}:Props) {
 const [identifier,setIdentifier]=useState(initialData?.savedSelection?.identifier||''),[loading,setLoading]=useState(false),[saving,setSaving]=useState(false),[result,setResult]=useState<RecordData|null>(initialData?.customerReady?initialData:null),[error,setError]=useState(''),[fieldError,setFieldError]=useState('');
 const input=useRef<HTMLInputElement>(null);
 const generation=useRef(0),active=useRef<AbortController|null>(null),inFlight=useRef(false),committing=useRef(false),operation=useRef(''),edited=useRef(false),errorSummary=useRef<HTMLParagraphElement>(null);
 useEffect(()=>{if(!edited.current&&initialData){setResult(initialData.customerReady?initialData:null);setIdentifier(initialData.savedSelection?.identifier||'');}},[initialData]);
 useEffect(()=>()=>{generation.current++;active.current?.abort();},[]);
 useEffect(()=>{if(error)errorSummary.current?.focus();},[error]);
 useEffect(()=>{if(fieldError)input.current?.focus();},[fieldError]);
 const reset=(value:string)=>{
  if(committing.current)return;
  edited.current=true;operation.current='';
  generation.current++;active.current?.abort();active.current=null;inFlight.current=false;
  setIdentifier(value);setResult(null);setError('');setFieldError('');setLoading(false);onReset?.();onPreviewName?.(null);
 };
 const lookup=async()=>{
  // Synchronous guard covers repeated Enter before React renders disabled state.
  if(readOnly||busy||inFlight.current||committing.current)return;
  edited.current=true;operation.current='';
  setResult(null);setError('');setFieldError('');onReset?.();onPreviewName?.(null);
  const normalized=normalizeCustomerIdentifier(identifier);
  if(!normalized){setFieldError(invalidIdentifierMessage);return;}
  inFlight.current=true;const request=++generation.current,controller=new AbortController();active.current=controller;
  setLoading(true);
  try {
   const found=await onLookup(identifier,{signal:controller.signal});
   if(request!==generation.current||controller.signal.aborted)return;
   if(!found.customerReady||!found.sourceProfileId||!found.financialProfile||!found.selection)throw new Error('The required customer profile could not be loaded. Retry the lookup before continuing.');
   setResult(found);onPreviewName?.(found.customer?.name||null);
  } catch(cause) {
   if(request===generation.current&&!controller.signal.aborted){
    const failure=cause as {status?:number;message?:string;fields?:Record<string,string>};
    if(failure?.fields?.identifier)setFieldError(invalidIdentifierMessage);
    else setError(failure?.status&&failure.status<500&&failure.message?failure.message:customerLookupUnavailableMessage);
   }
  } finally {
   if(request===generation.current){inFlight.current=false;active.current=null;setLoading(false);}
  }
 };
 const continueToVehicle=async()=>{
  if(readOnly||!result||busy||inFlight.current||committing.current)return;
  committing.current=true;setSaving(true);setError('');
  if(!operation.current)operation.current=crypto.randomUUID();
  try{await onContinue(result,operation.current);}
  catch(cause){const failure=cause as {status?:number;message?:string};setError(failure.status&&failure.status<500&&failure.message?failure.message:'The save could not be confirmed. Retry Continue to Vehicle; the same save request will be reused.');}
  finally{committing.current=false;setSaving(false);}
 };
 return <div className="customer-screen">
  <form className="card customer-lookup" noValidate onSubmit={event=>{event.preventDefault();void lookup();}} aria-busy={loading}>
   <label className="field">Mobile Number / Aadhaar Number / PAN Number
    <input ref={input} name="identifier" disabled={readOnly||busy||saving} value={identifier} onChange={e=>reset(e.target.value)} required maxLength={40} autoComplete="off" autoCapitalize="characters" enterKeyHint="search" spellCheck={false} aria-invalid={!!fieldError||!!error} aria-describedby={fieldError?'customer-identifier-error':error?'customer-lookup-error':undefined} placeholder="Enter customer identifier and press Enter"/>
   </label>
   <div className="customer-lookup-message">
    {fieldError&&<small id="customer-identifier-error" className="field-error" role="alert">{fieldError}</small>}
    {loading&&<p role="status">Loading customer and financial profile…</p>}
    {error&&<p ref={errorSummary} id="customer-lookup-error" className="error" role="alert" tabIndex={-1}>{error}</p>}
   </div>
  </form>
  <section aria-label="Retrieved customer details"><CustomerProfileSummary data={result} loading={loading}/></section>
  <WorkflowActions secondary={result&&secondaryAction?secondaryAction:!result?<small>Enter a customer identifier to continue.</small>:undefined}>
   {!readOnly&&<button type="button" disabled={!result||busy||loading||saving} onClick={()=>void continueToVehicle()}>{saving?'Saving customer…':'Continue to Vehicle'}</button>}
  </WorkflowActions>
 </div>;
}
