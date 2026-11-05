'use client';
import {createContext,useContext,useId,useState} from 'react';

export const FieldErrors=createContext<Record<string,string>>({});
export function Field({label,name,value,type='text',required=true,help}:{label:string;name:string;value?:any;type?:string;required?:boolean;help?:string}) {
    const id=useId(),errors=useContext(FieldErrors),[nativeError,setNativeError]=useState('');
    const message=errors[name]||nativeError;
    return <label className="field" htmlFor={id}><span id={id+'-label'}>{label}</span>
        <input id={id} aria-labelledby={id+'-label'} name={name} defaultValue={value??''} type={type} required={required} autoComplete="off"
            step={type==='number'?'0.01':undefined} min={type==='number'?'0':undefined}
            aria-invalid={!!message} aria-describedby={message?id+'-error':help?id+'-help':undefined}
            onInvalid={event=>setNativeError(event.currentTarget.validationMessage)} onInput={()=>setNativeError('')}/>
        {help&&<small id={id+'-help'}>{help}</small>}
        {message&&<small className="field-error" id={id+'-error'}>{message}</small>}
    </label>;
}
