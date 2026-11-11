'use client';
import { CustomerLookup } from './customer-lookup';
import { VehicleStep } from './vehicle-step';
import {FinanceStep} from './finance-step';
import {reviewReadiness} from './review-readiness';
import {deliveryStatus} from './delivery-status';
import {annualRateLabel,comparisonCurrent,financeContext,type FinanceSnapshot} from './finance-inputs';
import {CustomerProfileSummary} from './customer-profile-fields';
import { Field, FieldErrors } from './fields';
import { DashboardCards } from './dashboard-cards';
import { Camera } from './camera';
import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
type Data = Record<string, any>;
const INR = (v: any) => { if (v === null || v === undefined) return 'Not supplied'; const [whole, fraction = ''] = String(v).split('.'); return '₹' + BigInt(whole).toLocaleString('en-IN') + '.' + fraction.padEnd(2, '0'); };
const date = (v: any) => v ? new Date(v).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) : 'Not observed';
const title = (s: string) => s.replaceAll('_', ' ').toLowerCase().replace(/^./, c => c.toUpperCase());
function Badge({ children, kind = 'blue' }: {
    children: React.ReactNode;
    kind?: string;
}) { return <span className={'badge ' + kind}>{children}</span>; }
function Card({ title: heading, children, className = '' }: {
    title?: string;
    children: React.ReactNode;
    className?: string;
}) { return <section className={'card ' + className}>{heading && <h2>{heading}</h2>}{children}</section>; }
function Review({ doc, perform, close, busy }: {
    doc: Data; busy: boolean;
    perform: (fn: () => Promise<any>, successMessage?: string) => Promise<void>;
    close: () => void;
}) { const [tab, setTab] = useState('original'), [previewReady, setPreviewReady] = useState(false), [previewFailed, setPreviewFailed] = useState(false); return <Card title={`Review · ${doc.name} · v${doc.version}`} className="review-card"><div className="actions"><button className="secondary" onClick={close}>Back to checklist</button><a className="button secondary" href={`/api/v1/documents/${doc.id}/original`} download>Download safe original</a></div><p className="muted">Exact file SHA-256: <code>{doc.sha256}</code>. {doc.fields?.[0]?.engine === 'SHA256_FIXTURE' ? 'Fixture extraction matched these exact bytes.' : 'Unknown original: manual transcription is required.'} Confidence and regions are unknown. This raster preview shows page 1; download the safe original to inspect any remaining pages before confirming.</p><p className="muted">Extraction: {doc.extraction?.engine} · {doc.extraction?.engine_version} · {date(doc.extraction?.completed_at)}. Exact purchase: {doc.match?.application_id || "Not yet confirmed"}.</p>{!!doc.reviewHistory?.length && <details><summary>Review history ({doc.reviewHistory.length})</summary>{doc.reviewHistory.map((r:Data)=><p key={r.id}><b>{title(r.decision)}</b> · {r.reviewer} · {date(r.completed_at)}<br/>{r.notes}</p>)}</details>}{doc.sourceIssue && <p className="notice" role="alert">{doc.sourceIssue}</p>}<div className="review-tabs" aria-label="Document view"><button aria-pressed={tab === 'original'} aria-controls="document-original" onClick={() => setTab('original')} className={tab === 'original' ? '' : 'secondary'}>Original</button><button aria-pressed={tab === 'review'} aria-controls="document-fields" onClick={() => setTab('review')} className={tab === 'review' ? '' : 'secondary'}>Review fields</button></div><div className="review-split"><div id="document-original" className={'original ' + (tab !== 'original' ? 'mobile-hidden' : '')}><img src={`/api/v1/documents/${doc.id}/preview`} alt="Safe raster preview of uploaded original" onLoad={() => setPreviewReady(true)} onError={() => { setPreviewReady(false); setPreviewFailed(true); }}/></div><form id="document-fields" className={tab !== 'review' ? 'mobile-hidden' : ''} onSubmit={e => { e.preventDefault(); const f = new FormData(e.currentTarget); perform(() => api(`/documents/${doc.id}/review`, { fields: Object.fromEntries(['reference', 'customer', 'amount', 'date'].map(k => [k, f.get(k)])), reason: f.get('reason') }), 'Review recorded for this exact file version.'); }}>{['reference', 'customer', 'amount', 'date'].map(k => <Field key={doc.id + k} label={k === 'customer' ? 'Exact customer code' : k === 'date' ? 'Document date' : title(k)} name={k} type={k === 'date' ? 'date' : 'text'} value={doc.reviewedFields?.find((f: Data) => f.field === k)?.value ?? doc.fields?.find((f: Data) => f.field_code === k)?.value} help={(k === 'date' ? 'Choose the date shown on the original document using the calendar. ' : '') + 'Original extraction: ' + (doc.fields?.find((f: Data) => f.field_code === k)?.value || 'Unknown')}/>)}<Field label="Review / correction reason" name="reason" value="Compared all critical fields with the original."/><p className="notice">Reference, customer code and amount must match this purchase. Critical source mismatches require a correct replacement.</p><button disabled={busy || !previewReady || !!doc.sourceIssue}>Confirm exact version and purchase</button>{!previewReady && <p className="notice">{previewFailed ? 'Preview could not load. Return to the checklist and reopen the review, or upload a readable replacement.' : 'Waiting for a readable original preview. Review cannot be confirmed yet.'}</p>}</form></div></Card>; }
class ApiError extends Error {
    constructor(message: string, public fields: Record<string, string> = {}, public blockers:Data[] = [], public status?:number) { super(message); }
}
async function api(path: string, body?: unknown, method?: string, signal?: AbortSignal) {
    if (!navigator.onLine) throw new Error('You are offline. No new request was sent. Reconnect to reload saved work.');
    const csrf = document.cookie.split('; ').find(x => x.startsWith('dm_csrf='))?.split('=')[1] || ''; const response = await fetch('/api/v1' + path, { method: method || (body === undefined ? 'GET' : 'POST'), headers: { 'Content-Type': body instanceof File ? 'application/octet-stream' : 'application/json', 'X-CSRF-Token': csrf }, body: body === undefined ? undefined : body instanceof File ? body : JSON.stringify(body), cache: 'no-store', signal }).catch(cause=>{if(signal?.aborted)throw cause;window.dispatchEvent(new Event('dm-disconnected'));throw new Error('Connection interrupted. The result is not confirmed. Reconnect and reload server state before retrying; nothing will be resubmitted automatically.');}); const result = await response.json(); if (response.status === 401 && path !== '/session/login' && (path !== '/session' || !!csrf))
    window.dispatchEvent(new Event('dm-expired')); if (!response.ok)
    throw new ApiError(Array.isArray(result.message) ? result.message.join(', ') : result.message || 'Unable to complete this action.', Object.fromEntries((result.fieldErrors || []).map((e: Data) => [e.field, e.message])), result.blockers || [], response.status); return result; }
export default function Workspace() {
    const router = useRouter(), pathname = usePathname(), search = useSearchParams();
    const [session, setSession] = useState<Data | null>(null), [ready, setReady] = useState(false), [masters, setMasters] = useState<Data>({}), [list, setList] = useState<Data>({ rows: [], counts: [] }), [purchase, setPurchase] = useState<Data | null>(null), [preflight, setPreflight] = useState<Data | null>(null), [error, setError] = useState(''), [busy, setBusy] = useState(false), [notice, setNotice] = useState(''), [samples, setSamples] = useState<Data[]>([]), [review, setReview] = useState<string | null>(null), [camera, setCamera] = useState<string | null>(null), [now, setNow] = useState(Date.now()), [query, setQuery] = useState(''), [page, setPage] = useState(0), [filters, setFilters] = useState({ bank: '', vehicle: '', from: '', to: '' }), [online, setOnline] = useState(true), [lookupDirty, setLookupDirty] = useState(false), [fieldErrors, setFieldErrors] = useState<Record<string, string>>({}), [pendingSession, setPendingSession] = useState<Data | null>(null), [branchChoice, setBranchChoice] = useState('');
    const allowedStatuses = ['DRAFT', 'VERIFIED', 'PROFILE_READY', 'QUOTED', 'LEAD_CREATED', 'SUBMITTED', 'WITHDRAWN'];
    const status = allowedStatuses.includes(search.get('status') || '') ? search.get('status')! : '';
    const setStatus = (value: string) => {
        const params = new URLSearchParams(search.toString());
        if (value) params.set('status', value); else params.delete('status');
        router.replace(pathname + (params.size ? '?' + params.toString() : ''));
    };
    const openDashboardTotal = () => {
        setQuery(''); setPage(0); setFilters({ bank: '', vehicle: '', from: '', to: '' });
    };
    const refreshRequest = useRef(0);
    const [submitting,setSubmitting] = useState(false);
    const sessionEpoch = useRef(0);
    const sessionChannel = useRef<BroadcastChannel|null>(null);
    const uploadOperations = useRef(new Map<string,string>());
    const [retryUpload,setRetryUpload] = useState<{typeId:string;file:File}|null>(null);
    const errorSummary = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const header = document.querySelector('header');
        if (!header) return;
        const observer = new ResizeObserver(() => document.documentElement.style.setProperty('--header-height', `${header.getBoundingClientRect().height}px`));
        observer.observe(header);
        return () => observer.disconnect();
    }, [session]);
    useEffect(() => { if (error)
        errorSummary.current?.focus(); }, [error]);
    const appId = pathname.startsWith('/applications/') ? pathname.split('/')[2] : null;
    const loadVehicleQuotation = useCallback((priceId:string,signal:AbortSignal)=>api('/applications/'+appId+'/quote-preview?priceId='+encodeURIComponent(priceId),undefined,'GET',signal),[appId]);
    useEffect(()=>{uploadOperations.current.clear();setRetryUpload(null);},[appId,session?.branch,session?.user]);
    const requestedStep = Number(search.get('step') ?? purchase?.app.step ?? 0);
    useEffect(() => { setLookupDirty(false); }, [appId]);
    const step = Number.isInteger(requestedStep) && requestedStep >= 0 && requestedStep <= 5 ? requestedStep : 0;
    const newPage = pathname === '/new';
    const reviewStatus = reviewReadiness(purchase,preflight,now);
    const previousReviewStep = useRef({step,appId});
    const clearPrivateState = useCallback(() => {
        sessionEpoch.current++; setSession(null); setPendingSession(null); setPurchase(null); setMasters({}); setList({rows:[],counts:[]});
        setPreflight(null); setLookupDirty(false); setSamples([]); setCamera(null); setReview(null); setRetryUpload(null); uploadOperations.current.clear();
        setNotice(''); setFieldErrors({}); setQuery(''); setPage(0); setFilters({bank:'',vehicle:'',from:'',to:''});setSubmitting(false);
    }, []);
    const refresh = useCallback(async () => { if (!session) return;
        const epoch=sessionEpoch.current, request=++refreshRequest.current;
        if(appId)setPreflight(previous=>({...previous,applicationId:appId,checking:true,validationError:false}));
        try {
        const m=await api('/masters');
        if (appId) {
            const d=await api('/applications/'+appId), pre=await api('/applications/'+appId+'/preflight');
            if(epoch!==sessionEpoch.current || request!==refreshRequest.current)return; setMasters(m);setPurchase(d);setPreflight(pre);return d;
        } else {
            const l=await api(`/applications?q=${encodeURIComponent(query)}&status=${status}&page=${page}&${new URLSearchParams(filters)}`);
            if(epoch!==sessionEpoch.current || request!==refreshRequest.current)return;setMasters(m);setPurchase(null);setList(l);
        }
        } catch(cause) {
            if(appId && epoch===sessionEpoch.current && request===refreshRequest.current)
                setPreflight(previous=>({...previous,applicationId:appId,ready:false,checking:false,validationError:true}));
            throw cause;
        }
    }, [session, appId, query, status, page, filters]);
    const reconnect = useCallback(async () => {
        if(!navigator.onLine)return;setBusy(true);
        try {
            const current=await api('/session');
            if(session && (current.branch!==session.branch || current.name!==session.name)) {
                clearPrivateState();setSession(current);setBranchChoice(current.branch);router.replace('/dashboard');
            } else { await refresh();setSession(current);setBranchChoice(current.branch); }
            setOnline(true);setError('');setNotice('Connected. Server-saved state reloaded; no upload or submission was resent.');
        } catch(e) { setError((e as Error).message); } finally {setBusy(false);}
    },[session,refresh,clearPrivateState,router]);
    useEffect(() => {
        const off=()=>{setOnline(false);setCamera(null);}, expired=()=>{clearPrivateState();setError('Your session expired. Sign in to resume saved work.');};
        const hidden=()=>{clearPrivateState();setReady(false);}, restored=(e:PageTransitionEvent)=>{if(e.persisted)window.location.reload();};
        setOnline(navigator.onLine);window.addEventListener('offline',off);window.addEventListener('dm-disconnected',off);window.addEventListener('dm-expired',expired);
        window.addEventListener('pagehide',hidden);window.addEventListener('pageshow',restored);
        const channel=new BroadcastChannel('drivematch-session');sessionChannel.current=channel;
        channel.onmessage=()=>{clearPrivateState();setError('The staff session changed in another tab. Sign in again to resume saved work.');};
        return()=>{window.removeEventListener('offline',off);window.removeEventListener('dm-disconnected',off);window.removeEventListener('dm-expired',expired);window.removeEventListener('pagehide',hidden);window.removeEventListener('pageshow',restored);channel.close();};
    },[clearPrivateState]);
    useEffect(()=>{const on=()=>{void reconnect();};window.addEventListener('online',on);return()=>window.removeEventListener('online',on);},[reconnect]);
    useEffect(() => { const epoch=sessionEpoch.current;api('/session').then(s => { if(epoch===sessionEpoch.current){setSession(s); setBranchChoice(s.branch);} }).catch(() => setSession(null)).finally(() => setReady(true)); }, []);
    useEffect(() => { if (session) setError(''); setReview(null); setCamera(null); setSamples([]); refresh().catch(e => setError(e.message)); }, [refresh]);
    useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
    useEffect(() => { if (!appId || !session)
        return; const t = setInterval(() => { if (document.visibilityState === 'visible' && !busy && online)
        refresh().catch(() => { }); }, 4000); return () => clearInterval(t); }, [appId, session, busy, online, refresh]);
    useEffect(()=>{
        const previous=previousReviewStep.current;previousReviewStep.current={step,appId};
        const entered=previous.appId===appId && previous.step!==4 && step===4;
        if(!appId || !session || step!==4 || !online || busy || (!entered && reviewStatus!=='expired'))return;
        setPreflight(previous=>previous?{...previous,checking:true}:previous);
        void refresh().catch(()=>{});
    },[step,appId,session,online,busy,reviewStatus,refresh]);
    const perform = async (fn: () => Promise<any>, successMessage?: string) => { setBusy(true); setError(''); setFieldErrors({}); setNotice(''); try {
        if (!navigator.onLine || !online)
            throw new Error('You are offline. No submission or upload was sent. Reconnect to resume saved work.');
        const result = await fn();
        if (result?.error)
            setError(result.error);
        else
            setNotice(successMessage || '');
        await refresh();
    }
    catch (e) {
        setError((e as Error).message);
        if (e instanceof ApiError) {
            setFieldErrors(e.fields);
            // A rejected scope is not ready; reload the authoritative saved state.
            if(e.blockers.length) setPreflight(previous=>({...previous,scopeHash:null,documents:[],ready:false,blockers:e.blockers}));
            await refresh().catch(()=>{});
        }
    }
    finally {
        setBusy(false);
    } };
    const submissionInFlight = useRef(false);
    const submitReview = async () => {
        if (submissionInFlight.current || busy || !preflight || reviewReadiness(purchase,preflight,Date.now())!=='ready' || !purchase || purchase.app.id !== appId || purchase.app.last_submitted_at || purchase.app.withdrawn_at) return;
        const id=appId,epoch=sessionEpoch.current,scopeHash=preflight.scopeHash,version=purchase.app.row_version,reference=purchase.app.dm_reference;
        const stillHere=()=>epoch===sessionEpoch.current && window.location.pathname===`/applications/${id}`;
        submissionInFlight.current=true;refreshRequest.current++;
        setSubmitting(true);setBusy(true);setError('');setFieldErrors({});setNotice('');
        setPreflight(previous=>({...previous,checking:true}));
        let committed=false;
        try {
            if(!online)throw new Error('Reconnect and reload saved work before submitting.');
            const receipt=await api(`/applications/${id}/submit`,{key:`submit-${id}`,scopeHash,version});
            if(receipt.applicationId!==id || !receipt.snapshot || receipt.reference!==reference || !receipt.status || !Number.isFinite(Date.parse(receipt.submittedAt)) || !Array.isArray(receipt.deliveries))
                throw new Error('Submission could not be confirmed. Reopen this purchase to check its saved status.');
            committed=true;
            if(!stillHere())return;
            // This is the committed server receipt, not a client-only success.
            // Preserve it if the subsequent frozen-details read is interrupted.
            setPurchase(previous=>previous?.app.id===id?{...previous,app:{...previous.app,status:receipt.status,last_submitted_at:receipt.submittedAt,row_version:receipt.applicationVersion,step:5},deliveries:receipt.deliveries.map((d:Data)=>({...d,attempts:[]})),submissionDetailsPending:true}:previous);
            setNotice('Submission saved. Dealer CRM and bank delivery are tracked separately.');go(5);
            await refresh();
        } catch(cause) {
            if(!stillHere())return;
            if(committed) {
                setError('Submission is saved. Delivery details could not load. Reconnect or reload this purchase to view its saved progress; do not submit again.');
            } else {
                setError((cause as Error).message);
                setPreflight(previous=>({...previous,ready:false,scopeHash:null,validationError:true,checking:false}));
                // Read after an uncertain response; never repeat the write automatically.
                const saved=await refresh().catch(()=>null);
                if(stillHere() && saved?.app.id===id && saved.app.last_submitted_at) {
                    setError('');setNotice('Your submission was already saved. Its existing delivery progress has been loaded.');go(5);
                }
            }
        } finally { submissionInFlight.current=false;if(epoch===sessionEpoch.current){setSubmitting(false);setBusy(false);} }
    };
    const go = (n: number) => { setReview(null); setCamera(null); router.push(`/applications/${appId}?step=${n}`); };
    const act = (name: string, b: Data = {}) => api(`/applications/${appId}/actions/${name}`, { ...b, version: purchase?.app.row_version });
    const saveVehicleAndContinue = async (priceId:string,previewToken:string) => {
        const id=appId,customerId=purchase?.customer.id,epoch=sessionEpoch.current,request=++refreshRequest.current;
        setBusy(true);setError('');setFieldErrors({});setNotice('');
        try {
            if(!id||!online)throw new Error('Reconnect before saving the quotation.');
            const receipt=await act('quote',{priceId,previewToken});
            const [saved,checks]=await Promise.all([api('/applications/'+id),api('/applications/'+id+'/preflight')]);
            // Leaving this purchase or changing identity cancels only the UI handoff,
            // never an already committed server save. Old background reads are ignored.
            const visibleStep=new URLSearchParams(window.location.search).get('step');
            if(epoch!==sessionEpoch.current||request!==refreshRequest.current||window.location.pathname!=='/applications/'+id||(visibleStep!==null&&visibleStep!=='1'))return;
            const quote=saved.quote;
            if(saved.app?.id!==id||saved.customer?.id!==customerId||!receipt.quoteId||quote?.id!==receipt.quoteId||quote?.price_id!==priceId||!Number.isSafeInteger(quote?.version)||quote.version<1||!/^\d+\.\d{2}$/.test(quote?.on_road_total||''))
                throw new ApiError('The saved quotation changed or could not be confirmed for this purchase.',{},[],409);
            if(Date.parse(quote.valid_until)<=Date.now()||!Number.isFinite(Date.parse(quote.valid_until)))
                throw new ApiError('The quotation expired before Finance could open.',{},[],409);
            if(saved.app.last_submitted_at||saved.app.withdrawn_at)
                throw new ApiError('This purchase is now read-only. Reopen its saved details.',{},[],409);
            setPurchase(saved);setPreflight(checks);
            go(2);
        } catch(cause) {
            if(cause instanceof ApiError&&(cause.status===400||cause.status===409))await refresh().catch(()=>{});
            throw cause;
        } finally {setBusy(false);}
    };
    const saveFinanceInputs = useCallback(async (snapshot:FinanceSnapshot) => {
        const {input,version,context}=snapshot;
        const id=appId,epoch=sessionEpoch.current,request=++refreshRequest.current;
        setBusy(true);
        try {
            if(!id||!online)throw new Error('Reconnect before comparing offers.');
            if(context.applicationId!==id)throw new Error('The purchase changed. Reopen Finance.');
            const receipt=await api('/applications/'+id+'/actions/evaluate',{principal:input.principal,downPayment:input.downPayment,tenure:Number(input.tenure),version,context});
            const [saved,checks]=await Promise.all([api('/applications/'+id),api('/applications/'+id+'/preflight')]);
            const visibleStep=new URLSearchParams(window.location.search).get('step');
            if(epoch!==sessionEpoch.current||request!==refreshRequest.current||window.location.pathname!=='/applications/'+id||(visibleStep!==null&&visibleStep!=='2'))throw new Error('The workspace changed. Reopen the saved comparison.');
            if(saved.app?.id!==id||saved.check?.id!==receipt.checkId||JSON.stringify(financeContext(saved))!==JSON.stringify(context)||!comparisonCurrent(saved,input,Date.now()))throw new ApiError('The saved comparison changed. Reload this purchase before selecting an offer.',{},[],409);
            setPurchase(saved);setPreflight(checks);return saved;
        } catch(cause) {
            if(cause instanceof ApiError&&(cause.status===400||cause.status===409))await refresh().catch(()=>{});
            throw cause;
        } finally {if(epoch===sessionEpoch.current)setBusy(false);}
    },[appId,online,refresh]);
    const uploadFile = async (typeId: string, file: File) => perform(async () => { setNotice('Preparing upload…'); if (file.size > 10485760)
        throw new Error('Maximum file size is 10 MiB.'); const sha = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', await file.arrayBuffer()))).map(x => x.toString(16).padStart(2, '0')).join(''); const binding=[appId,session?.branch,typeId,sha,file.name,file.type].join('|'); const key=uploadOperations.current.get(binding)||crypto.randomUUID(); uploadOperations.current.set(binding,key);setRetryUpload({typeId,file}); const r = await api(`/applications/${appId}/uploads`, { typeId, name: file.name, size: file.size, mime: file.type, sha256: sha, key }); setNotice('Uploading original bytes…'); await api(`/uploads/${r.id}/bytes`, file, 'PUT'); setNotice('Finalizing immutable version…'); await api(`/uploads/${r.id}/finalize`, {}); uploadOperations.current.delete(binding);setRetryUpload(null); }, 'Original uploaded. Safety checks and exact-version review are still required.');
    const enterWorkspace = async (s: Data) => { clearPrivateState();setOnline(true);setSession(s); setPendingSession(null); setBranchChoice(s.branch); setPurchase(null); setSamples([]); setReview(null); setCamera(null); setQuery(''); setPage(0); setFilters({ bank: '', vehicle: '', from: '', to: '' }); setError(''); router.push('/dashboard'); };
    const selectBranch = async () => { setBusy(true); setError(''); try {
        const current = session || pendingSession;
        if (branchChoice !== current?.branch)
            { await api('/session/branch', { branchId: branchChoice });sessionChannel.current?.postMessage('changed'); }
        await enterWorkspace(await api('/session'));
    }
    catch (e) {
        setError((e as Error).message);
    }
    finally {
        setBusy(false);
    } };
    if (!ready)
        return <main className="loading">Opening your saved workspace…</main>;
    if (pendingSession)
        return <main className="branch-login"><Card title="Choose your authorized branch"><p>{pendingSession.name} · Only current active assignments are listed.</p><label className="field">Authorized branch<select value={branchChoice} onChange={e => setBranchChoice(e.target.value)}>{pendingSession.branches.map((b: Data) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></label>{error && <p className="error" role="alert">{error}</p>}<button disabled={busy} onClick={selectBranch}>Open selected workspace</button><button className="secondary" disabled={busy} onClick={async () => { try {
            await api('/session/logout', {});
            setPendingSession(null);
        }
        catch (e) {
            setError((e as Error).message);
        } }}>Cancel sign in</button></Card></main>;
    if (!session)
        return <main className="login"><div className="login-story"><div className="brand">Inoficia <span>| DriveMatch</span></div><Badge>SYNTHETIC DEMONSTRATION</Badge><h1>One purchase.<br /><em>A clearer way<br />to finance.</em></h1><p>Meet your customer. Compare suitable offers.<br />Keep every document and decision together.</p><div className="journey-art"><div>01<br /><b>Understand</b></div><span>→</span><div>02<br /><b>Compare</b></div><span>→</span><div>03<br /><b>Connect</b></div></div><p className="muted">Fictional people, vehicles and banks. No live financial services.</p></div><Card title="Welcome to your showroom"><p>Sign in with your named local demo account.</p><form onSubmit={e => { e.preventDefault(); const form = e.currentTarget, f = new FormData(form); setBusy(true); setError(''); api('/session/login', { username: f.get('username'), password: f.get('password') }).then(() => api('/session')).then(s => { form.reset(); if (s.branches.length > 1) {
            setPendingSession(s);
            setBranchChoice(s.branch);
        }
        else
            enterWorkspace(s); }).catch(e => setError(e.message)).finally(() => setBusy(false)); }}><Field label="Demo username" name="username"/><Field label="Password" name="password" type="password"/>{error && <p className="error" role="alert">{error}</p>}<button disabled={busy}>{busy ? 'Signing in…' : 'Sign in to workspace'}</button></form><small>Demo credentials are in your local <code>.local/DEMO_ACCESS.txt</code> handover. Invalid/disabled accounts or expired assignments require the demo owner; retry a temporarily locked account after five minutes. No account signup or real identity lookup is enabled.</small></Card></main>;
    const p = purchase, c = p?.customer, f = p?.financialProfile, app = p?.app, locked = !!app?.last_submitted_at || !!app?.withdrawn_at;
    return <FieldErrors.Provider value={fieldErrors}><header><a href="/dashboard" className="brand">Inoficia <span>| DriveMatch</span></a><Badge>SYNTHETIC DEMO</Badge><div className="identity"><b>{session.branchName}</b><small>{session.name}</small></div><button className="secondary logout" disabled={busy} onClick={async () => { setBusy(true); try { await api('/session/logout', {}); sessionChannel.current?.postMessage('changed');clearPrivateState();setError(''); router.push('/'); } catch(e) { setError((e as Error).message); } finally { setBusy(false); } }}>Sign out</button></header><div className="shell"><aside><small>SALESPERSON WORKSPACE</small><nav><button className={pathname === '/dashboard' ? 'active' : ''} onClick={() => router.push('/dashboard')}>▦ <span>Dashboard</span></button><button className={pathname !== '/dashboard' ? 'active' : ''} onClick={() => router.push('/leads')}>☷ <span>Leads</span></button></nav><div className="sidebar-note"><b>One purchase.<br />One reference.<br />Two destinations.</b><p>Customer choices stay separate. Demo delivery is not a loan approval.</p></div></aside><main className="workspace" aria-busy={busy}><div className="workspace-context"><label className="field">Authorized branch<select aria-describedby="branch-help" value={branchChoice || session.branch} disabled={busy || session.branches.length < 2} onChange={e => setBranchChoice(e.target.value)}>{session.branches.map((b: Data) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></label>{session.branches.length > 1 && <button className="secondary" disabled={busy || branchChoice === session.branch} onClick={selectBranch}>Switch workspace</button>}<small id="branch-help">{session.name} · {session.branches.length < 2 ? 'One active branch assignment.' : 'Switching leaves unsaved form edits behind; saved work remains in its branch.'}</small></div>{!online && <div className="error" role="status"><b>Connection lost.</b> {purchase ? `Last confirmed save: ${purchase.app.dm_reference || purchase.app.draft_reference} · ${date(purchase.app.updated_at)}.` : 'Saved records remain on the server.'} Unsaved edits and interrupted results are not confirmed. Nothing is resubmitted automatically.<button className="secondary" disabled={busy} onClick={reconnect}>Reconnect and reload saved state</button></div>}{error && <div ref={errorSummary} tabIndex={-1} className="error" role="alert">{error}</div>}{notice && <div className="notice" role="status">{notice}</div>}{busy && <div className="progress" role="status">Working on your request…</div>}
    {!appId && !newPage && <><div className="page-heading"><div><small>YOUR SHOWROOM, CONNECTED</small><h1>{pathname === '/dashboard' ? 'A clear view of your day.' : 'Every purchase, in one place.'}</h1><p>Open a saved purchase below to continue from its last saved step, or start a new fictional customer journey.</p></div><button onClick={() => router.push('/new')}>＋ New application</button></div>{pathname === '/dashboard' && <DashboardCards counts={list.counts} onOpen={openDashboardTotal}/>}<Card title={pathname === '/dashboard' ? 'Recent work' : 'Search purchases'}><p className="muted saved-work-help">To reopen saved work after signing in, search for the same DRAFT-… or DM-… reference, then choose Resume or View. Saved details stay with that purchase.</p><div className="filters"><label className="field">Search reference, fictional name or exact demo contact<input value={query} onChange={e => { setQuery(e.target.value); setPage(0); }} placeholder="Search saved work…"/></label><label className="field">Status<select value={status} onChange={e => { setStatus(e.target.value); setPage(0); }}><option value="">All statuses</option>{['DRAFT', 'VERIFIED', 'PROFILE_READY', 'QUOTED', 'LEAD_CREATED', 'SUBMITTED', 'WITHDRAWN'].map(x => <option key={x}>{x}</option>)}</select></label></div><div className="form-grid search-extra"><label className="field">Selected bank<select value={filters.bank} onChange={e => { setFilters({ ...filters, bank: e.target.value }); setPage(0); }}><option value="">All banks</option>{masters.banks?.map((b: Data) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></label><label className="field">Vehicle<select value={filters.vehicle} onChange={e => { setFilters({ ...filters, vehicle: e.target.value }); setPage(0); }}><option value="">All vehicles</option>{masters.prices?.map((v: Data) => <option key={v.id} value={v.variant_id}>{v.brand} {v.model} {v.variant}</option>)}</select></label><label className="field">Created from (IST)<input type="date" value={filters.from} onChange={e => { setFilters({ ...filters, from: e.target.value }); setPage(0); }}/></label><label className="field">Created through (IST)<input type="date" value={filters.to} onChange={e => { setFilters({ ...filters, to: e.target.value }); setPage(0); }}/></label></div><div className="lead-list">{list.rows.map((r: Data) => <button className="lead-row" key={r.id} onClick={() => router.push(`/applications/${r.id}`)}><span><b>{r.dm_reference || r.draft_reference}</b><small>{r.full_name} · {r.scenario_code}</small><small className="masked-contact">Contact {r.masked_contact}</small></span><Badge>{title(r.status)}</Badge><span className="muted">{date(r.updated_at)}</span><span>{['SUBMITTED', 'WITHDRAWN'].includes(r.status) ? 'View' : 'Resume'} →</span></button>)}{!list.rows.length && <div className="empty"><h3>Your workspace is ready.</h3><p>No purchases match this view. Create an application to begin.</p></div>}</div><div className="actions"><button className="secondary" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</button><span>Page {page + 1}</span><button className="secondary" disabled={!list.hasMore} onClick={() => setPage(page + 1)}>Next</button></div></Card></>}
    {newPage && <><div className="page-heading"><div><h1>Customer Details</h1></div></div><CustomerLookup key={session.branch} busy={busy} onLookup={(identifier,{signal}) => api('/customer-lookups',{identifier},undefined,signal)} onContinue={async(data,key) => { const saved=await api('/customer-lookups/continue',{selection:data.selection,key});router.push(`/applications/${saved.id}?step=1`); }}/></>}
    {appId && !p && <Card><p>Loading the saved purchase…</p></Card>}
        {p && <>{step === 0 ? <div className="page-heading customer-heading"><div><h1>Customer Details</h1><small>{app.dm_reference || app.draft_reference} · Saved {date(app.updated_at)}</small></div></div> : <><div className="purchase-savebar" role="status"><b>{app.dm_reference || app.draft_reference}</b><span>{busy ? "Saving / checking…" : "Server record · " + date(app.updated_at)} · Unsaved form edits require Save</span></div><div className="page-heading"><div><small>{app.dm_reference || app.draft_reference}{step > 0 && <> · {app.scenario_code}</>}</small><h1>{c.name}</h1><p>{c.code} · {c.contact} · Saved {date(app.updated_at)}</p></div><Badge kind={locked ? 'green' : 'blue'}>{title(app.status)}</Badge></div></>}<nav className="stepper" aria-label="Purchase stages">{['Customer', 'Vehicle', 'Finance', 'Documents', 'Review', ...(locked ? ['Delivery & history'] : [])].map((s, i) => <button key={s} aria-current={step === i ? 'step' : undefined} className={step === i ? 'selected' : ''} disabled={(step === 1 && busy) || (step === 0 && lookupDirty && i > 0)} onClick={() => go(i)}><span>{i + 1}</span>{s}</button>)}</nav>{locked && step < 5 && <p className="notice">Submitted or withdrawn purchase: original evidence is read-only. <button className="text-button" onClick={() => go(5)}>View delivery and history →</button></p>}
        {step === 0 && <>
          {!locked && <CustomerLookup key={session.branch + appId} busy={busy} initialData={p} onReset={() => { refreshRequest.current++;setLookupDirty(true); }} onLookup={(identifier,{signal}) => api(`/applications/${appId}/customer-lookup`,{identifier,version:app.row_version},undefined,signal)} onContinue={async(data,key) => { if(data.selection)await api(`/applications/${appId}/customer-lookup/continue`,{selection:data.selection,key});setLookupDirty(false);go(1); }}/>}
          {f && p.customerReady && !lookupDirty && <>{locked && <CustomerProfileSummary data={p}/>}<Card><details><summary>Edit profile details / view history</summary><form key={f.id} onSubmit={e => { e.preventDefault(); const values = Object.fromEntries(new FormData(e.currentTarget)); perform(() => act('profile', values)); }}><div className="form-grid"><Field label="Address" name="address" value={p.address?.address}/><Field label="City" name="city" value={p.address?.city}/><Field label="State" name="state" value={p.address?.state}/><label className="field">Employment<select name="employment_type" defaultValue={p.employment?.employment_type}><option>SALARIED</option><option>SELF_EMPLOYED</option></select></label><Field label="Fictional employer/business" name="employer" value={p.employment?.employer}/><Field label="Occupation" name="occupation" value={p.employment?.occupation}/>{[['net_income', 'Net monthly income'], ['other_income', 'Other income'], ['total_existing_emi', 'Existing total EMI'], ['other_obligations', 'Other obligations']].map(([k, label]) => <Field key={k} label={label + ' (INR)'} name={k} value={f[k]} type="number" required={k === 'net_income'}/>)}<Field label="Reason for this new profile version" name="reason" value="Customer-provided correction in demonstration"/></div><button disabled={busy || locked || !p.customerReady}>Save profile version</button></form><details><summary>Profile history</summary>{p.profileHistory.map((h: Data) => <p key={h.version}>v{h.version} · {h.data_source} · {date(h.captured_at)} · {h.correction_reason || 'Original fictional retrieval'}</p>)}</details></details></Card></>}
        </>}
        {step === 1 && <VehicleStep key={app.id} prices={masters.prices||[]} quote={p.quote} savedVehicle={p.savedVehicle} busy={busy||!online} locked={locked} loadQuotation={loadVehicleQuotation} saveAndContinue={saveVehicleAndContinue}/>}
        {step === 2 && <FinanceStep key={app.id+'-'+session.branch} purchase={p} busy={busy} locked={locked} online={online} compare={saveFinanceInputs} select={resultId=>perform(async()=>{await act('select',{resultId});go(3);})}/>}
        {step === 3 && <>{review && p.documents.find((d: Data) => d.id === review) ? <Review busy={busy} doc={p.documents.find((d: Data) => d.id === review)} perform={perform} close={() => setReview(null)}/> : <><Card title="Documents for this purchase"><p>Upload → safety scan → fixture extraction or manual transcription → exact-version review. Original files stay private.</p><div className="actions"><button disabled={busy || locked || !app.dm_reference} onClick={() => perform(async () => setSamples(await api(`/applications/${appId}/samples`, {})))}>Get demo sample documents</button><button className="secondary" onClick={() => go(4)}>Review submission →</button></div>{samples.length > 0 && <div className="sample-links"><b>Download these samples, then upload them against the checklist below.</b>{samples.map(s => <a key={s.id} href={`/api/v1/samples/${s.id}`} download={s.name}>{s.name} ↓</a>)}</div>}<p className="muted">PDF, PNG or JPEG · 10 MiB · 20 PDF pages · 25 megapixels. No direct hardware-scanner control.</p></Card><div className="documents">{p.requirements.map((r: Data) => { const d = p.documents.find((x: Data) => x.document_type_id === r.document_type_id); return <Card key={r.id} title={r.name}><Badge kind={d?.match?.status === 'CONFIRMED' && d.match.requirement_id === r.id ? 'green' : 'amber'}>{d?.match?.status === 'CONFIRMED' && d.match.requirement_id === r.id ? 'Ready to include' : d?.sourceIssue ? 'Replacement required' : d?.scan_status === 'CLEAN' ? 'Uploaded safely · Review required' : d ? title(d.scan_status) : 'Required · missing'}</Badge><p>Recipient: {r.recipient === 'CRM' ? 'Dealer CRM / DMS' : 'Selected bank'}</p>{d && <><b>{d.file_name} · v{d.version}</b>{d.match?.status === 'CONFIRMED' && d.match.requirement_id !== r.id && <p className="notice">The checklist changed. Review again; a changed quotation requires a new matching sample.</p>}{d.sourceIssue && <p className="notice" role="alert">{d.sourceIssue}</p>}{!d.sourceIssue && d.scan_status === 'CLEAN' && !(d.match?.status === 'CONFIRMED' && d.match.requirement_id === r.id) && <p className="notice">Next: Review exact version, check the fields, then Confirm exact version and purchase.</p>}<p>{d.scan?.reason || 'Awaiting safety worker.'}</p><small>{d.scan?.engine_version} {d.scan?.signature_version && '· definitions ' + d.scan.signature_version}</small></>}<label className="file-picker">{d ? 'Choose replacement' : 'Choose file'}<input type="file" accept="application/pdf,image/png,image/jpeg" disabled={busy || locked} onChange={e => { const file = e.target.files?.[0]; if (file)
            uploadFile(r.document_type_id, file); e.target.value = ''; }}/></label><div className="actions"><button className="secondary" disabled={busy || locked} onClick={() => setCamera(r.document_type_id)}>Take photo</button>{d?.scan_status === 'CLEAN' && <button disabled={locked} onClick={() => setReview(d.id)}>Review exact version</button>}{d && ['BLOCKED', 'UNKNOWN'].includes(d.scan_status) && <button className="secondary" disabled={busy || locked} onClick={() => perform(() => api(`/documents/${d.id}/rescan`, {}))}>Retry safety check</button>}</div>{retryUpload?.typeId === r.document_type_id && !busy && <p className="notice">Upload was interrupted. Reconnect and reload saved state first if disconnected. Retry uses the same reservation and cannot duplicate a finalized version. <button className="secondary" disabled={!online} onClick={()=>{if(retryUpload)uploadFile(retryUpload.typeId,retryUpload.file);}}>Retry interrupted upload</button> <button className="secondary" onClick={()=>{uploadOperations.current.clear();setRetryUpload(null);}}>Discard pending upload</button></p>}{camera === r.document_type_id && <Camera onClose={() => setCamera(null)} onFile={file => uploadFile(r.document_type_id, file)}/>}</Card>; })}</div>{!p.requirements.length && <p className="notice">Select a current offer to generate the checklist.</p>}<details><summary>Original version history ({p.documents.length})</summary>{p.documents.map((d: Data) => <p key={d.id}>{d.name} v{d.version} · {d.scan_status} · {d.sha256}</p>)}</details></>}</>}
        {step === 4 && <Card title="Review before sharing" className="review-page">
            <dl className="review-summary"><dt>Permanent purchase reference</dt><dd>{app.dm_reference || 'Not created'}</dd><dt>Customer</dt><dd>{c.name}</dd><dt>On-road quotation</dt><dd>{INR(p.quote?.on_road_total)}</dd><dt>Requested loan</dt><dd>{INR(app.requested_loan)}</dd><dt>Down payment</dt><dd>{INR(app.down_payment)}</dd><dt>Selected lender</dt><dd>{preflight?.bankName || 'Not selected'}</dd>{p.selection && <><dt>Annual interest rate</dt><dd>{annualRateLabel(p.results.find((r: Data) => r.id === p.selection.result_id)?.annual_rate)}</dd></>}<dt>Tenure</dt><dd>{app.tenure} months</dd></dl>
            <section className="review-section" aria-labelledby="review-files-heading">
                <h3 id="review-files-heading">Exact files included</h3>
                {preflight?.documents?.length ? <ul className="review-included-files">{preflight.documents.map((d: Data) => {
                    const original=p.documents.find((v: Data)=>v.id===d.versionId && v.sha256===d.sha256);
                    return <li className="review-included-file" key={d.versionId} data-version-id={d.versionId}>
                        <div><strong>{original?.name || title(d.documentType)}</strong><span className="review-file-name">{original?.file_name || 'Filename unavailable'}</span></div>
                        <span className="review-file-version">{original ? `Version ${original.version}` : 'Version unavailable'} · {d.recipient === 'CRM' ? 'Dealer CRM / DMS' : preflight?.bankName || 'Selected bank'}</span>
                        <small>SHA-256 <code>{d.sha256}</code></small>
                    </li>;
                })}</ul> : <p>No ready documents yet. Complete the checks shown here.</p>}
            </section>
            <section className="review-section" aria-labelledby="review-checks-heading">
                <h3 id="review-checks-heading">Submission checks</h3>
                {preflight?.blockers?.map((b: Data, i: number) => <button className="blocker" key={i} disabled={busy} onClick={() => go(b.step)}>{b.message} →</button>)}
                {reviewStatus==='ready' && <p className="success" role="status">All current submission checks pass.</p>}
                {['checking','expired'].includes(reviewStatus) && <p className="notice" role="status">Checking current evidence…</p>}
                {reviewStatus==='unavailable' && <p className="notice" role="alert">Current evidence could not be checked. Submission is paused; checks retry automatically when connected.</p>}
                <button className="secondary" disabled={busy || locked || !online} onClick={() => perform(async () => setPreflight(await api(`/applications/${appId}/preflight`)))}>Recheck current evidence</button>
            </section>
            <section className="review-section" aria-labelledby="review-submit-heading">
                <h3 id="review-submit-heading">Final submission</h3>
                <p className="review-destinations">Submit the reviewed application to the Dealer CRM and {preflight?.bankName || 'the selected bank'}. This is not a loan approval.</p>
                <button disabled={busy || locked || !online || reviewStatus!=='ready'} onClick={submitReview}>{submitting ? 'Submitting…' : busy ? 'Please wait…' : 'Submit to Dealer CRM'}</button>
                {!locked && reviewStatus==='blocked' && <p className="notice">Complete the checks above before submitting.</p>}
            </section>
        </Card>}
        {step === 5 && <><Card title={app.last_submitted_at ? "Your purchase and submission are saved" : "Purchase saved · not submitted"}><Badge kind="green">{app.dm_reference}</Badge>{app.last_submitted_at && <div role="status" aria-live="polite" aria-label="Submission and delivery status"><p>Application submitted.</p>{["CRM","BANK"].map(target=><p key={target} data-delivery-summary={target}>{target === "CRM" ? "Dealer CRM" : p.snapshot?.summary.selectedBank.name || preflight?.bankName || "Selected bank"} {deliveryStatus(p.deliveries.find((d:Data)=>d.target===target)).description}</p>)}</div>}<p>Each destination is tracked independently. A local receipt is not a bank's lending decision.</p>{p.snapshotProblem && <p className="notice" role="alert">{p.snapshotProblem}</p>}{p.snapshot && <p>Frozen snapshot v{p.snapshot.version} · {date(p.snapshot.frozen_at)}<br /><code>{p.snapshot.sha256}</code></p>}</Card><Card title="Frozen submission summary">{p.snapshot ? <><p>Read from the hash-checked snapshot captured at submission. Later profile or catalogue changes do not change these values.</p><dl><dt>Customer</dt><dd>{p.snapshot.summary.customer.name} · {p.snapshot.summary.customer.code}</dd><dt>Quotation total</dt><dd>{INR(p.snapshot.summary.vehicle.on_road_total)}</dd><dt>Principal / tenure</dt><dd>{INR(p.snapshot.summary.loan.principal)} · {p.snapshot.summary.loan.tenure} months</dd><dt>Selected bank</dt><dd>{p.snapshot.summary.selectedBank.name}</dd><dt>Annual interest rate</dt><dd>{annualRateLabel(p.snapshot.summary.selectedBank.rate)}</dd><dt>Monthly EMI</dt><dd>{INR(p.snapshot.summary.selectedBank.emi)}</dd><dt>Processing fee / tax</dt><dd>{INR(p.snapshot.summary.selectedBank.fee)} / {INR(p.snapshot.summary.selectedBank.tax)}</dd><dt>Terms version</dt><dd>{p.snapshot.summary.selectedBank.terms}</dd></dl><h3>Exact submitted documents</h3>{p.snapshot.documents.map((d: Data) => { const original = p.documents.find((v: Data) => v.id === d.versionId); return <div className="submitted-document" key={d.versionId}><b>{original?.name || d.documentType} · v{original?.version ?? 'unknown'} · {d.recipient}</b><small>SHA-256 <code>{d.sha256}</code></small>{original?.scan_status === 'CLEAN' ? <a className="button secondary" href={"/api/v1/documents/" + d.versionId + "/original"} download>Download exact {original.name.toLowerCase()}</a> : <p>Original unavailable: safety checks must pass before download.</p>}</div>; })}</> : <p>{p.snapshotProblem || (app.last_submitted_at ? 'Submission is saved. Loading frozen details…' : 'No submitted snapshot exists yet. Complete Review and Submit first.')}</p>}</Card><div className="two-col">{p.deliveries.map((d: Data) => <Card key={d.id} title={d.target === 'CRM' ? 'Dealer CRM / DMS simulator' : (p.snapshot?.summary.selectedBank.name || preflight?.bankName || 'Selected bank') + ' simulator'}><Badge kind={deliveryStatus(d).confirmed ? 'green' : 'amber'}>{d.state==='SIMULATED_SENT' && !deliveryStatus(d).confirmed ? 'Confirmation unavailable' : title(d.state)}</Badge><p>{d.last_error || 'Local receipt: ' + (d.receipt_reference || 'Not observed')}</p><p>Attempts {d.attempt_count}/3 · Next retry {date(d.next_retry_at)}</p><button className="secondary" disabled={busy || !['RETRY_WAIT', 'UNKNOWN_RECEIPT'].includes(d.state) || d.attempt_count >= 3} onClick={() => perform(() => api(`/deliveries/${d.id}/retry`, {}), 'Existing retry schedule retained; the attempt budget is unchanged.')}>Retry this destination only</button>{deliveryStatus(d).confirmed ? <small>Receipt recorded. A successful destination cannot be resent.</small> : d.attempt_count >= 3 ? <small>Retry budget exhausted. Demo owner investigation is required; no new lead is generated.</small> : !d.state.match(/RETRY_WAIT|UNKNOWN_RECEIPT/) ? <small>{d.state === 'SIMULATED_SENT' ? 'Receipt evidence is unavailable. Do not resend; ask the demo owner to reconcile the saved receipt.' : d.state === 'SIMULATED_PENDING' ? 'Fixture acceptance is pending. No bank approval is implied; no new send is scheduled.' : d.state === 'BLOCKED' ? 'Delivery is blocked. Ask the demo owner to inspect the reason; no automatic resend is permitted.' : 'No manual retry is available in this state. The worker handles queued delivery.'}</small> : null}<details><summary>Attempt evidence</summary>{p.submissionDetailsPending && <p>Loading saved attempt evidence…</p>}{d.attempts.map((v: Data) => <p key={v.attempt_number}>{v.attempt_number} · {v.transport_outcome} · {date(v.completed_at)}<br />{v.redacted_message}</p>)}</details></Card>)}</div><Card title="Purchase timeline"><ol className="timeline">{p.timeline.map((t: Data, i: number) => <li key={i}><b>{title(t.to_status)}</b><small>{date(t.changed_at)} IST</small><p>{t.reason}</p></li>)}</ol><details><summary>Withdraw sharing permission</summary><p>Blocks unsent deliveries. Completed simulator copies and immutable history are retained.</p><button className="secondary" disabled={busy || !!app.withdrawn_at} onClick={() => perform(() => api(`/applications/${appId}/withdraw`, {}))}>Withdraw sharing permission</button></details></Card></>}
        </>}
    <footer>Inoficia | DriveMatch · Local salesperson demonstration · Times shown in Asia/Kolkata · No live provider access</footer></main></div></FieldErrors.Provider>;
}
