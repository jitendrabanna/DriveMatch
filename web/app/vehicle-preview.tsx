'use client';
import {useEffect,useRef,useState} from 'react';
import {configuration,type VehiclePrice as Price} from './vehicle-options';

export function VehiclePhoto({price}:{price:Price}){
 const [failed,setFailed]=useState(false);
 useEffect(()=>setFailed(false),[price.image_path]);
 return price.image_path&&!failed?<img src={price.image_path} alt={`${price.brand} ${price.model} in ${price.colour}`} width={1536} height={1024} draggable={false} onError={()=>setFailed(true)}/>:<span className="vehicle-photo-unavailable">Image unavailable · {price.model}<br/>{price.colour}</span>;
}
export function ColourChoices({price,options,disabled,onChange}:{price:Price;options:Price[];disabled:boolean;onChange:(p:Price)=>void}){
 const colours=[...new Set(options.filter(p=>p.variant===price.variant&&p.transmission===price.transmission).map(p=>p.colour))];
 return <div className="car-colours"><div className="car-swatches" role="group" aria-label={`${price.model} colour`}>{colours.map(colour=>{const target=configuration(options,price,{colour}),paint=options.find(p=>p.colour===colour);return <button type="button" key={colour} className="car-swatch" disabled={disabled||!target} aria-label={colour} title={colour} aria-pressed={price.colour===colour} onClick={()=>target&&onChange(target)}><i style={{backgroundColor:paint?.colour_hex||'#c5d2e3'}}/>{price.colour===colour&&<span aria-hidden="true">✓</span>}</button>;})}</div><span className="car-colour-name">{price.colour}</span></div>;
}
export function VehiclePreview({price,options,disabled,onChange,onClose}:{price:Price;options:Price[];disabled:boolean;onChange:(p:Price)=>void;onClose:()=>void}){
 const dialog=useRef<HTMLDialogElement>(null),viewport=useRef<HTMLDivElement>(null),[zoom,setZoom]=useState(1);
 useEffect(()=>{
  const opener=document.activeElement as HTMLElement|null,node=dialog.current;node?.showModal();
  const trap=(e:KeyboardEvent)=>{if(e.key!=='Tab'||!node?.open)return;const items=[...node.querySelectorAll<HTMLElement>('button:not(:disabled),[tabindex="0"]')];if(!items.length)return;e.preventDefault();const index=items.indexOf(document.activeElement as HTMLElement);items[(index+(e.shiftKey?-1:1)+items.length)%items.length].focus();};
  document.addEventListener('keydown',trap,true);
  return()=>{document.removeEventListener('keydown',trap,true);node?.close();opener?.focus();};
 },[]);
 useEffect(()=>{viewport.current?.scrollTo(0,0);},[price.image_path]);
 const fit=()=>{setZoom(1);viewport.current?.scrollTo(0,0);};
 return <dialog className="car-preview" ref={dialog} aria-labelledby="car-preview-title" onCancel={e=>{e.preventDefault();onClose();}} onClick={e=>{if(e.target===dialog.current)onClose();}}>
  <div className="car-preview-heading"><div><h2 id="car-preview-title">{price.model} · {price.variant}</h2><small>{price.brand} · {price.fuel} · {price.transmission}</small></div><button autoFocus type="button" className="secondary" onClick={onClose}>Close ×</button></div>
  <div className="car-preview-viewport" ref={viewport} tabIndex={0} aria-label="Vehicle image. Scroll to pan when zoomed."><div className="car-preview-canvas" style={{width:`${zoom*100}%`,height:`${zoom*100}%`}}><VehiclePhoto price={price}/></div></div>
  <div className="car-preview-tools"><ColourChoices price={price} options={options} disabled={disabled} onChange={onChange}/><div className="car-zoom" role="group" aria-label="Image zoom"><button className="secondary" disabled={zoom<=1} aria-label="Zoom out" onClick={()=>setZoom(z=>Math.max(1,z-.5))}>−</button><output aria-live="polite">{zoom*100}%</output><button className="secondary" disabled={zoom>=3} aria-label="Zoom in" onClick={()=>setZoom(z=>Math.min(3,z+.5))}>+</button><button className="secondary" onClick={fit}>Fit / reset</button></div></div>
 </dialog>;
}
