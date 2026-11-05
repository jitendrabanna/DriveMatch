'use client';
import {useEffect,useRef,useState} from 'react';
export function Camera({onFile,onClose}:{onFile:(file:File)=>void;onClose:()=>void}) {
 const video=useRef<HTMLVideoElement>(null),stream=useRef<MediaStream|null>(null),active=useRef(false);
 const [error,setError]=useState(''),[ready,setReady]=useState(false),[capturing,setCapturing]=useState(false);
 const stop=()=>{stream.current?.getTracks().forEach(t=>t.stop());stream.current=null;};
 useEffect(()=>{
  active.current=true;let cancelled=false;
  if(!window.isSecureContext || !navigator.mediaDevices?.getUserMedia)setError('Camera needs a secure context and permission. Use the file picker instead.');
  else navigator.mediaDevices.getUserMedia({video:{facingMode:'environment',width:{ideal:1920}},audio:false}).then(s=>{
   if(cancelled){s.getTracks().forEach(t=>t.stop());return;}
   stream.current=s;if(video.current)video.current.srcObject=s;
  }).catch(()=>{if(!cancelled)setError('Camera permission was unavailable. Use the file picker instead.');});
  return()=>{cancelled=true;active.current=false;stop();};
 },[]);
 const close=()=>{active.current=false;stop();onClose();};
 const capture=()=>{
  const v=video.current;if(!v?.videoWidth||capturing)return;
  if(v.videoWidth*v.videoHeight>25000000){stop();setError('Camera frame exceeds 25 megapixels. Choose a smaller file instead.');return;}
  setCapturing(true);
  try{
   const canvas=document.createElement('canvas');canvas.width=v.videoWidth;canvas.height=v.videoHeight;
   canvas.getContext('2d')!.drawImage(v,0,0);stop(); // No open camera while encoding/uploading.
   canvas.toBlob(blob=>{
    if(!active.current)return; // Cancel/navigation/logout during encoding must not upload.
    if(!blob){setCapturing(false);setError('Capture could not be encoded. Use the file picker instead.');return;}
    onFile(new File([blob],'camera-capture.jpg',{type:'image/jpeg'}));close();
   },'image/jpeg',.92);
  }catch{stop();setCapturing(false);setError('Capture failed. Use the file picker instead.');}
 };
 return <div className="camera"><h3>Capture a document</h3>{error?<p role="alert">{error}</p>:<video ref={video} autoPlay playsInline muted onLoadedData={()=>setReady(!!video.current?.videoWidth)}/>}<div className="actions"><button disabled={!!error||!ready||capturing} onClick={capture}>Capture</button><button className="secondary" onClick={close}>Cancel camera</button></div>{!ready&&!error&&<p role="status">Waiting for camera permission and a usable frame. You can cancel and choose a file.</p>}</div>;
}
