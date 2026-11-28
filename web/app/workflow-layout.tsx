import type {ReactNode} from 'react';

export function WorkflowActions({secondary,children}:{secondary?:ReactNode;children?:ReactNode}) {
    return <div className="workflow-actions"><div className="workflow-actions-secondary">{secondary}</div><div className="workflow-actions-primary">{children}</div></div>;
}

export function WorkflowStepper({current,available,locked=false,busy=false,onSelect}:{current:number;available:boolean[];locked?:boolean;busy?:boolean;onSelect?:(step:number)=>void}) {
    return <nav className="stepper workflow-stepper" aria-label="Purchase stages">
        {['Customer','Vehicle','Finance','Documents','Review',...(locked?['Delivery & history']:[])].map((label,index)=>{
            const disabled=busy||!available[index];
            return <button type="button" key={label} aria-current={current===index?'step':undefined} className={current===index?'selected':''} disabled={disabled} onClick={()=>onSelect?.(index)}>
                <span>{index+1}</span>{label}{!available[index]&&<svg className="step-lock" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><rect x="5" y="9" width="10" height="8" rx="2"/><path d="M7 9V6a3 3 0 0 1 6 0v3"/></svg>}
            </button>;
        })}
    </nav>;
}
