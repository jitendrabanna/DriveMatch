'use client';
import {useCallback,useEffect,useRef,useState} from 'react';
import {Camera} from './camera';
import {WorkflowActions} from './workflow-layout';

type Data=Record<string,any>;
type Request=(path:string,body?:unknown,method?:string,signal?:AbortSignal)=>Promise<any>;
function DocumentIcon({camera=false}:{camera?:boolean}){return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">{camera?<><path d="m8 5 1-2h6l1 2h4a1 1 0 0 1 1 1v13H3V6a1 1 0 0 1 1-1z"/><circle cx="12" cy="12" r="4"/></>:<><path d="M14 3H5v18h14V8zM14 3v6h5M12 17v-5m-3 3 3-3 3 3"/></>}</svg>}

export function AttachmentPreview({file}:{file:Data|null}) {
 const [page,setPage]=useState(1),[loaded,setLoaded]=useState(false),[failed,setFailed]=useState(false),[retry,setRetry]=useState(0);
 // The parent keys this viewer by exact attachment ID. Do not reset loaded in
 // an effect: a cached WebKit image can finish before that effect runs.
 const change=(n:number)=>{setLoaded(false);setFailed(false);setPage(n);};
 return <section className="attachment-preview" aria-labelledby="attachment-preview-title">
  <div className="attachment-preview-heading"><h3 id="attachment-preview-title">Document preview</h3>{file&&<a href={`/api/v1/documents/${file.id}/original`} download>Download</a>}</div>
  <div className="attachment-preview-surface" aria-busy={!!file&&file.previewAvailable&&!loaded&&!failed}>
   {!file?<div className="attachment-empty"><DocumentIcon/><p>Your document preview will appear here.</p></div>:(!file.previewAvailable||failed)?<div className="attachment-empty"><DocumentIcon/><strong>{file.file_name}</strong><p>Inline preview unavailable.</p><a className="button secondary" href={`/api/v1/documents/${file.id}/original`} download>Download document</a>{failed&&<button className="text-button" onClick={()=>{setFailed(false);setLoaded(false);setRetry(x=>x+1);}}>Retry preview</button>}</div>:<>
    {!loaded&&<p className="attachment-preview-loading" role="status">Loading preview…</p>}
    <img key={`${file.id}:${page}:${retry}`} src={`/api/v1/documents/${file.id}/preview?page=${page}&attempt=${retry}`} alt={`${file.file_name}, page ${page}`} style={{visibility:loaded?'visible':'hidden'}} onLoad={()=>setLoaded(true)} onError={()=>{setFailed(true);setLoaded(false);}}/>
   </>}
  </div>
  <div className="attachment-page-nav">{file?.mime_type==='application/pdf'?<><button className="secondary" aria-label="Previous document page" disabled={page===1} onClick={()=>change(page-1)}>←</button><span aria-live="polite">Page {page} of {file.page_count||1}</span><button className="secondary" aria-label="Next document page" disabled={page>=(file.page_count||1)} onClick={()=>change(page+1)}>→</button></>:<span>{file?'Image preview':'PDF, PNG or JPEG'}</span>}</div>
 </section>;
}

export function DocumentsStep({appId,initial,locked,online,request,onBusy,onBack,onContinue,onSaved}:{appId:string;initial:Data;locked:boolean;online:boolean;request:Request;onBusy:(v:boolean)=>void;onBack:()=>void;onContinue:()=>void;onSaved:()=>Promise<unknown>}) {
 const [slot,setSlot]=useState<Data>(initial||{revision:0,active:null,pending:null}),[phase,setPhase]=useState(''),[error,setError]=useState(''),[camera,setCamera]=useState(false),[drag,setDrag]=useState(false),[loaded,setLoaded]=useState(false);
 const input=useRef<HTMLInputElement>(null),slotRef=useRef(slot),alive=useRef(true),running=useRef(false),sequence=useRef(0),retry=useRef<{file:File;key:string;revision:number}|null>(null);
 const callbacks=useRef({onBusy,onSaved});callbacks.current={onBusy,onSaved};
 const reload=useCallback(async()=>{const seq=++sequence.current;const result=await request(`/applications/${appId}/attachment`);if(alive.current&&seq===sequence.current){slotRef.current=result;setSlot(result);setLoaded(true);}return result;},[appId,request]);
 useEffect(()=>{alive.current=true;let stopped=false;let timer:ReturnType<typeof setTimeout>;
  const poll=async()=>{if(!running.current&&online){try{await reload();}catch(e){if(!stopped)setError((e as Error).message);}}if(!stopped)timer=setTimeout(poll,2000);};void poll();
  return()=>{stopped=true;alive.current=false;sequence.current++;clearTimeout(timer);callbacks.current.onBusy(false);};
 },[reload,online]);
 useEffect(()=>{if(!online)setCamera(false);},[online]);
 const pending=!!slot.pending;
 useEffect(()=>{callbacks.current.onBusy(!!phase||(pending&&online));},[phase,pending,online]);
 const upload=async(file:File,resume=false)=>{
  if(running.current||locked||!online)return;
  if(!['application/pdf','image/png','image/jpeg'].includes(file.type)){setError('Choose a PDF, PNG or JPEG file.');return;}
  if(file.size<1||file.size>10485760){setError('Choose a file between 1 byte and 10 MiB.');return;}
  running.current=true;setPhase('Preparing upload…');setError('');callbacks.current.onBusy(true);
  const operation=resume&&retry.current?retry.current:{file,key:crypto.randomUUID(),revision:slotRef.current.revision};retry.current=operation;
  try {
   const sha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await file.arrayBuffer()))).map(x=>x.toString(16).padStart(2,'0')).join('');
   if(!alive.current)return;
   const r=await request(`/applications/${appId}/attachment/uploads`,{key:operation.key,revision:operation.revision,name:file.name,mime:file.type,size:file.size,sha256:sha});
   if(!alive.current)return;
   setPhase('Uploading…');await request(`/uploads/${r.id}/bytes`,file,'PUT');if(!alive.current)return;
   await request(`/uploads/${r.id}/finalize`,{});retry.current=null;
   await reload();await callbacks.current.onSaved();
  }catch(e){if(alive.current){setError((e as Error).message);try{await reload();}catch{ /* Keep last confirmed file; no success is inferred. */ }}}
  finally{running.current=false;if(alive.current)setPhase('');}
 };
 const choose=(files:FileList|File[])=>{if(files.length!==1){setError('Choose one file only. No files were uploaded.');return;}void upload(files[0]);};
 const clear=async(remove:boolean)=>{
  if(running.current||locked||!online)return;running.current=true;setPhase(remove?'Removing…':'Restoring saved attachment…');setError('');callbacks.current.onBusy(true);
  try{const result=await request(`/applications/${appId}/attachment/${remove?'remove':'discard'}`,{revision:slotRef.current.revision});if(alive.current){sequence.current++;slotRef.current=result;setSlot(result);retry.current=null;await callbacks.current.onSaved();}}
  catch(e){if(alive.current){setError((e as Error).message);try{await reload();}catch{}}}
  finally{running.current=false;if(alive.current)setPhase('');}
 };
 const unavailable=locked||!online||!!phase||!loaded;
 const failed=slot.pending?.state==='FAILED';
 return <div className="documents-step">
  <section className="card optional-documents" aria-labelledby="purchase-documents-title">
   <div className="attachment-panel-heading"><h2 id="purchase-documents-title">Documents for this purchase</h2><span className="badge">Optional</span></div>
   <p className="attachment-help">Upload one document or take a photo. This step is optional.</p>
   <div className="attachment-columns">
    <div className="attachment-upload">
     <div className={'attachment-drop'+(drag?' dragging':'')} onDragOver={e=>{e.preventDefault();if(!unavailable&&!pending)setDrag(true);}} onDragLeave={()=>setDrag(false)} onDrop={e=>{e.preventDefault();setDrag(false);if(!unavailable&&!pending)choose(e.dataTransfer.files);}}>
      <DocumentIcon/><h3>Drag a document here</h3>
      <input ref={input} hidden tabIndex={-1} type="file" accept="application/pdf,image/png,image/jpeg" aria-label="Choose attachment file" disabled={unavailable} onChange={e=>{if(e.target.files?.length)choose(e.target.files);e.target.value='';}}/>
      <button disabled={unavailable||pending} onClick={()=>input.current?.click()}>Upload document</button>
      <button className="secondary" disabled={unavailable||pending} onClick={()=>setCamera(true)}><DocumentIcon camera/>Take photo</button>
      <small>Maximum 1 document · PDF, PNG or JPEG<br/>Up to 10 MiB · PDF up to 20 pages</small>
     </div>
     {slot.active&&<div className="attachment-file" data-attachment-id={slot.active.id}>
      <DocumentIcon/><div><strong>{slot.active.file_name}</strong><small>{(Number(slot.active.byte_count)/1024).toLocaleString('en-IN',{maximumFractionDigits:1})} KB · {slot.active.mime_type==='application/pdf'?`${slot.active.page_count||1} page(s)`:'Image'}</small><span className="attachment-status">Uploaded{pending?' · saved original retained':''}</span></div>
      <div className="attachment-file-actions"><button className="text-button" disabled={unavailable||pending} onClick={()=>input.current?.click()}>Replace</button><button className="text-button" disabled={unavailable||pending} onClick={()=>void clear(true)}>Remove</button></div>
     </div>}
     {(phase||pending)&&<div className={failed?'error':'attachment-progress'} role={failed?'alert':'status'}>{phase||(failed?'Upload failed. The previous saved attachment is unchanged.':`Uploading ${slot.pending.name} — checking file…`)}</div>}
     {error&&<div className="error" role="alert">{error}</div>}
     {!phase&&(pending||error)&&!locked&&<div className="attachment-recovery">{retry.current&&<button className="secondary" disabled={!online} onClick={()=>void upload(retry.current!.file,true)}>Retry upload</button>}<button className="secondary" disabled={!online} onClick={()=>void clear(false)}>{slot.active?'Keep saved attachment':'Continue without document'}</button>{failed&&<button className="secondary" disabled={!online} onClick={()=>input.current?.click()}>Choose another file</button>}</div>}
     {camera&&<Camera onClose={()=>setCamera(false)} onFile={file=>void upload(file)}/>}
    </div>
    <AttachmentPreview key={slot.active?.id||'empty'} file={slot.active}/>
   </div>
  </section>
  <WorkflowActions secondary={<button className="secondary" disabled={!!phase||pending} onClick={onBack}>← Finance</button>}><button disabled={!loaded||!online||!!phase||pending||!!error} onClick={onContinue}>Review submission →</button></WorkflowActions>
 </div>;
}
