'use client';
import {useId,useRef,useState,type FormEventHandler} from 'react';
import {DashboardIcon} from './dashboard-icons';

function LoginIcon({kind}:{kind:'user'|'lock'|'door'}) {
    const path={user:'M20 21v-2a7 7 0 0 0-14 0v2M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0',lock:'M7 10V7a5 5 0 0 1 10 0v3M5 10h14v11H5V10Zm7 5v2',door:'M14 3h6v18h-6M3 12h12m-4-4 4 4-4 4'}[kind];
    return <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d={path}/></svg>;
}
function LoginField({password=false}:{password?:boolean}) {
    const id=useId(),[validation,setValidation]=useState('');
    const label=password?'Password':'Username';
    return <div className="login-field">
        <label htmlFor={id}>{label}</label>
        <div className="login-input"><LoginIcon kind={password?'lock':'user'}/><input id={id} name={password?'password':'username'} type={password?'password':'text'} required autoComplete={password?'current-password':'username'} placeholder={password?'Enter your password':'Enter your username'} aria-invalid={!!validation} aria-describedby={validation?id+'-error':undefined} onInvalid={event=>setValidation(event.currentTarget.validationMessage)} onInput={()=>setValidation('')}/></div>
        {validation&&<small className="field-error" id={id+'-error'}>{validation}</small>}
    </div>;
}

/** Signed-out presentation only; Workspace retains session, CSRF and routing. */
export function LoginPage({busy,error,onSubmit}:{busy:boolean;error:string;onSubmit:(form:HTMLFormElement)=>Promise<void>}) {
    const inFlight=useRef(false);
    const submit:FormEventHandler<HTMLFormElement>=async event=>{
        event.preventDefault();
        if(busy||inFlight.current)return;
        inFlight.current=true;
        try {await onSubmit(event.currentTarget);} finally {inFlight.current=false;}
    };
    return <main className="login-page">
        <div className="login-showroom" aria-hidden="true"/>
        <div className="login-frame">
            <div className="login-brand"><div className="brand">Inoficia <span>| DriveMatch</span></div><span className="badge">SYNTHETIC DEMO</span></div>
            <div className="login-layout">
                <section className="login-introduction" aria-labelledby="login-headline">
                    <h1 id="login-headline">One purchase.<br/><em>A clearer way<br/>to finance.</em></h1>
                    <p>Meet your customer. Compare suitable offers.<br/>Keep every document and decision together.</p>
                </section>
                <section className="login-card" aria-labelledby="login-title">
                    <span className="login-door"><LoginIcon kind="door"/></span>
                    <h2 id="login-title">Welcome to your showroom</h2>
                    <p className="login-subtitle">Sign in to your workspace.</p>
                    <form onSubmit={submit} aria-busy={busy} aria-label="Staff sign in">
                        <LoginField/><LoginField password/>
                        <div className="login-message">{error&&<p className="error" role="alert">{error}</p>}</div>
                        <button type="submit" disabled={busy} className="login-submit"><span>{busy?'Signing in…':'Sign in to workspace'}</span><DashboardIcon name="arrow"/></button>
                    </form>
                    <p className="login-help">Use your assigned demo account.</p>
                </section>
                <div className="login-lower">
                    <ol className="login-journey" aria-label="The DriveMatch journey">
                        <li><DashboardIcon name="person"/><span><small>01</small>Understand</span></li>
                        <li><DashboardIcon name="search"/><span><small>02</small>Compare</span></li>
                        <li><DashboardIcon name="send"/><span><small>03</small>Connect</span></li>
                    </ol>
                    <p className="login-demo-note">Demonstration environment · No live financial services.</p>
                </div>
            </div>
        </div>
    </main>;
}
