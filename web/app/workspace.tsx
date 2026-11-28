'use client';
import { CustomerLookup } from './customer-lookup';
import {LoginPage} from './login-page';
import { VehicleStep } from './vehicle-step';
import {FinanceStep} from './finance-step';
import {reviewReadiness} from './review-readiness';
import {ReviewStep,DeliveryHistory} from './review-delivery';
import {annualRateLabel,comparisonCurrent,financeContext,type FinanceSnapshot} from './finance-inputs';
import { Field, FieldErrors } from './fields';
import { DashboardCards } from './dashboard-cards';
import { DashboardRecentWork } from './dashboard-recent-work';
import { DashboardIcon } from './dashboard-icons';
import { HeaderJourney } from './header-journey';
import {DocumentsStep} from './documents-step';
import {WorkflowActions,WorkflowStepper} from './workflow-layout';
import {workflowAvailability} from './workflow-progress';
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
    const [session, setSession] = useState<Data | null>(null), [ready, setReady] = useState(false), [masters, setMasters] = useState<Data>({}), [list, setList] = useState<Data>({ rows: [], counts: [] }), [purchase, setPurchase] = useState<Data | null>(null), [preflight, setPreflight] = useState<Data | null>(null), [error, setError] = useState(''), [busy, setBusy] = useState(false), [notice, setNotice] = useState(''), [now, setNow] = useState(Date.now()), [query, setQuery] = useState(''), [page, setPage] = useState(0), [filters, setFilters] = useState({ bank: '', vehicle: '', from: '', to: '' }), [online, setOnline] = useState(true), [lookupDirty, setLookupDirty] = useState(false), [fieldErrors, setFieldErrors] = useState<Record<string, string>>({}), [pendingSession, setPendingSession] = useState<Data | null>(null), [branchChoice, setBranchChoice] = useState('');
    const allowedStatuses = ['DRAFT', 'VERIFIED', 'PROFILE_READY', 'QUOTED', 'LEAD_CREATED', 'SUBMITTED', 'WITHDRAWN'];
    const [listState, setListState] = useState({loading: false, error: ''});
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
    const requestedStep = Number(search.get('step') ?? purchase?.app.step ?? 0);
    useEffect(() => { setLookupDirty(false); }, [appId]);
    const step = Number.isInteger(requestedStep) && requestedStep >= 0 && requestedStep <= 5 ? requestedStep : 0;
    const newPage = pathname === '/new';
    const customerPage = newPage || (!!appId && step === 0);
    const vehiclePage = !!appId && step === 1;
    const financePage = !!appId && step === 2;
    const documentsPage = !!appId && step === 3;
    const reviewPage = !!appId && step >= 4;
    const stepRef=useRef(step);stepRef.current=step;
    const availableSteps = workflowAvailability(purchase?.app.id===appId ? purchase : null,lookupDirty);
    useEffect(()=>{
        if(!appId || purchase?.app.id!==appId || busy || availableSteps[step])return;
        const fallback=Math.max(0,availableSteps.slice(0,step+1).lastIndexOf(true));
        router.replace(`/applications/${appId}?step=${fallback}`);
    },[appId,purchase,busy,step,lookupDirty,router]);
    const homePage = pathname === '/dashboard';
    const workflowPage = pathname === '/leads' || newPage || !!appId;
    useEffect(() => {
        if (session && pathname === '/') {
            const queryString = search.toString();
            router.replace('/dashboard' + (queryString ? '?' + queryString : ''));
        }
    }, [session, pathname, search, router]);
    const reviewStatus = reviewReadiness(purchase,preflight,now);
    const reviewTask=useRef<{key:string;promise:Promise<any>}|null>(null);
    const [reviewRetry,setReviewRetry]=useState(0);
    const clearPrivateState = useCallback(() => {
        sessionEpoch.current++; setSession(null); setPendingSession(null); setPurchase(null); setMasters({}); setList({rows:[],counts:[]});
        setPreflight(null); setLookupDirty(false);
        setNotice(''); setFieldErrors({}); setQuery(''); setPage(0); setFilters({bank:'',vehicle:'',from:'',to:''});setSubmitting(false);
        setListState({loading:false,error:''});
    }, []);
    const refresh = useCallback(async () => { if (!session) return;
        const epoch=sessionEpoch.current, request=++refreshRequest.current;
        if(appId&&stepRef.current<4)setPreflight(previous=>({...previous,applicationId:appId,checking:true,validationError:false}));
        if(!appId)setListState({loading:true,error:''});
        try {
        const m=await api('/masters');
        if (appId) {
            const d=await api('/applications/'+appId), pre=stepRef.current<4?await api('/applications/'+appId+'/preflight'):null;
            if(epoch!==sessionEpoch.current || request!==refreshRequest.current)return; setMasters(m);setPurchase(d);if(pre)setPreflight(pre);return d;
        } else {
            const l=await api(`/applications?q=${encodeURIComponent(query)}&status=${status}&page=${page}&${new URLSearchParams(filters)}`);
            if(epoch!==sessionEpoch.current || request!==refreshRequest.current)return;setMasters(m);setPurchase(null);setList(l);
        }
        } catch(cause) {
            if(!appId && (epoch!==sessionEpoch.current || request!==refreshRequest.current))return;
            if(!appId)setListState({loading:false,error:(cause as Error).message});
            if(appId && epoch===sessionEpoch.current && request===refreshRequest.current)
                setPreflight(previous=>({...previous,applicationId:appId,ready:false,checking:false,validationError:true}));
            throw cause;
        } finally {
            if(!appId && epoch===sessionEpoch.current && request===refreshRequest.current)
                setListState(previous=>({...previous,loading:false}));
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
        const off=()=>{setOnline(false);}, expired=()=>{clearPrivateState();setError('Your session expired. Sign in to resume saved work.');};
        const hidden=()=>{clearPrivateState();setReady(false);}, restored=(e:PageTransitionEvent)=>{if(e.persisted)window.location.reload();};
        setOnline(navigator.onLine);window.addEventListener('offline',off);window.addEventListener('dm-disconnected',off);window.addEventListener('dm-expired',expired);
        window.addEventListener('pagehide',hidden);window.addEventListener('pageshow',restored);
        const channel=new BroadcastChannel('drivematch-session');sessionChannel.current=channel;
        channel.onmessage=()=>{clearPrivateState();setError('The staff session changed in another tab. Sign in again to resume saved work.');};
        return()=>{window.removeEventListener('offline',off);window.removeEventListener('dm-disconnected',off);window.removeEventListener('dm-expired',expired);window.removeEventListener('pagehide',hidden);window.removeEventListener('pageshow',restored);channel.close();};
    },[clearPrivateState]);
    useEffect(()=>{const on=()=>{void reconnect();};window.addEventListener('online',on);return()=>window.removeEventListener('online',on);},[reconnect]);
    useEffect(() => { const epoch=sessionEpoch.current;api('/session').then(s => { if(epoch===sessionEpoch.current){setSession(s); setBranchChoice(s.branch);} }).catch(() => setSession(null)).finally(() => setReady(true)); }, []);
    useEffect(() => { if (session) setError('');    refresh().catch(e => setError(e.message)); }, [refresh]);
    useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
    useEffect(() => { if (!appId || !session || step>=4)
        return; const t = setInterval(() => { if (document.visibilityState === 'visible' && !busy && online)
        refresh().catch(() => { }); }, 4000); return () => clearInterval(t); }, [appId, session, busy, online, refresh,step]);
    useEffect(()=>{
        if(step!==4||!online||!preflight?.ready||preflight.applicationId!==appId||purchase?.app.last_submitted_at)return;
        const remaining=Date.parse(preflight.validUntil)-Date.now();
        if(!Number.isFinite(remaining))return;
        const timer=setTimeout(()=>setReviewRetry(x=>x+1),Math.max(0,Math.min(remaining+5,2147483647)));
        return()=>clearTimeout(timer);
    },[step,online,appId,preflight?.ready,preflight?.validUntil,purchase?.app.last_submitted_at]);
    useEffect(()=>{
        if(!appId||!session||step!==4||!online||purchase?.app.id!==appId||purchase.app.last_submitted_at||submissionInFlight.current)return;
        const key=[appId,purchase.app.row_version,purchase.reviewRevision,reviewRetry].join(':');
        let live=true;const epoch=sessionEpoch.current;
        if(reviewTask.current?.key!==key){
            reviewTask.current={key,promise:api(`/applications/${appId}/preflight`)};
        }
        setPreflight(previous=>({...previous,applicationId:appId,checking:true,validationError:false}));
        void reviewTask.current.promise.then(async check=>{
            if(!live||epoch!==sessionEpoch.current||submissionInFlight.current)return;
            if(check.applicationVersion!==purchase.app.row_version||check.reviewRevision!==purchase.reviewRevision){
                setNotice('Saved details changed. Review the refreshed summary before submitting.');
                await refresh();
                // The refreshed revision triggers its own single readiness check.
                return;
            }
            setPreflight(check);
        }).catch(()=>{if(live&&epoch===sessionEpoch.current)setPreflight({applicationId:appId,ready:false,checking:false,validationError:true});});
        return()=>{live=false;};
    },[appId,session,step,online,purchase?.app.row_version,purchase?.reviewRevision,reviewRetry,refresh]);
    const deliveryPoll=useRef({id:'',count:0});
    useEffect(()=>{
        if(step!==5||!appId){deliveryPoll.current={id:'',count:0};return;}
        if(deliveryPoll.current.id!==appId)deliveryPoll.current={id:appId,count:0};
        if(!online||busy||purchase?.app.id!==appId||!purchase.app.last_submitted_at)return;
        const pending=purchase.submissionDetailsPending||purchase.deliveries.some((d:Data)=>['QUEUED','IN_PROGRESS','RETRY_WAIT','UNKNOWN_RECEIPT'].includes(d.state));
        if(!pending||deliveryPoll.current.count>=60)return;
        let inFlight=false;
        const timer=setInterval(()=>{
            if(deliveryPoll.current.count>=60){clearInterval(timer);return;}
            if(inFlight||document.visibilityState!=='visible')return;
            inFlight=true;deliveryPoll.current.count++;
            void refresh().catch(()=>{}).finally(()=>{inFlight=false;});
        },2000);
        return()=>clearInterval(timer);
    },[step,appId,online,busy,purchase,refresh]);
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
            setNotice('');go(5);
            await refresh();
        } catch(cause) {
            if(!stillHere())return;
            if(committed) {
                setError('Submission is saved. Delivery details could not load. Reconnect or reload this purchase to view its saved progress; do not submit again.');
            } else {
                setError((cause as Error).message);
                setPreflight(previous=>({...previous,ready:false,scopeHash:null,validationError:true,checking:false}));
                // Read after an uncertain response; never repeat the write automatically.
                const saved=await refresh().catch(()=>null);setReviewRetry(x=>x+1);
                if(stillHere() && saved?.app.id===id && saved.app.last_submitted_at) {
                    setError('');setNotice('Your submission was already saved. Its existing delivery progress has been loaded.');go(5);
                }
            }
        } finally { submissionInFlight.current=false;if(epoch===sessionEpoch.current){setSubmitting(false);setBusy(false);} }
    };
    const go = (n: number) => {   router.push(`/applications/${appId}?step=${n}`); };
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
    const confirmFinanceAndContinue = async (resultId:string) => {
        const id=appId,epoch=sessionEpoch.current,request=++refreshRequest.current;
        const before=purchase,expected=before?.results.find((r:Data)=>r.id===resultId);
        if(!id||!expected||!online)throw new Error('Reconnect and load the current offer before confirming.');
        const stillHere=()=>epoch===sessionEpoch.current&&request===refreshRequest.current&&window.location.pathname==='/applications/'+id&&new URLSearchParams(window.location.search).get('step')==='2';
        const input={principal:before!.app.requested_loan,downPayment:before!.app.down_payment,tenure:String(before!.app.tenure)};
        const matches=(saved:Data)=>saved.app?.id===id&&saved.customer?.id===before!.customer.id&&saved.quote?.id===before!.quote?.id&&saved.selection?.result_id===resultId&&saved.results?.some((r:Data)=>r.id===resultId&&r.bank_id===expected.bank_id&&r.check_id===expected.check_id)&&!!saved.app.dm_reference&&(!before!.app.dm_reference||saved.app.dm_reference===before!.app.dm_reference)&&!saved.app.last_submitted_at&&!saved.app.withdrawn_at&&comparisonCurrent(saved,input,Date.now());
        setBusy(true);setError('');setNotice('');setFieldErrors({});
        try {
            const receipt=await api('/applications/'+id+'/actions/select',{resultId,version:before!.app.row_version});
            const saved=await api('/applications/'+id);
            if(!stillHere())return;
            if(!matches(saved)||receipt.reference!==saved.app.dm_reference)throw new Error('The confirmed offer changed or could not be verified. Reload Finance before continuing.');
            setPurchase(saved);go(3);
        } catch(cause) {
            // A lost response may follow a committed selection. Read first, never
            // issue a second write automatically or substitute another bank.
            const saved=await api('/applications/'+id).catch(()=>null);
            if(!stillHere())return;
            if(saved&&matches(saved)){setPurchase(saved);go(3);return;}
            if(saved)setPurchase(saved);
            throw cause;
        } finally {if(epoch===sessionEpoch.current)setBusy(false);}
    };

    const enterWorkspace = async (s: Data) => { clearPrivateState();setOnline(true);setSession(s); setPendingSession(null); setBranchChoice(s.branch); setPurchase(null);    setQuery(''); setPage(0); setFilters({ bank: '', vehicle: '', from: '', to: '' }); setError(''); router.push('/dashboard'); };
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
    if (!ready || (session && pathname === '/'))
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
        return <LoginPage busy={busy} error={error} onSubmit={async form => { const f = new FormData(form); setBusy(true); setError(''); await api('/session/login', { username: f.get('username'), password: f.get('password') }).then(() => api('/session')).then(s => { form.reset(); if (s.branches.length > 1) {
            setPendingSession(s);
            setBranchChoice(s.branch);
        }
        else
            enterWorkspace(s); }).catch(e => setError(e.message)).finally(() => setBusy(false)); }}/>
    const p = purchase?.app.id===appId ? purchase : null, c = p?.customer, f = p?.financialProfile, app = p?.app, locked = !!app?.last_submitted_at || !!app?.withdrawn_at;
    const customerEditor=f && p.customerReady && !lookupDirty ? <details className="customer-profile-edit"><summary>Edit profile details / view history</summary><form key={f.id} onSubmit={e => { e.preventDefault(); const values = Object.fromEntries(new FormData(e.currentTarget)); perform(() => act('profile', values)); }}><div className="form-grid"><Field label="Address" name="address" value={p.address?.address}/><Field label="City" name="city" value={p.address?.city}/><Field label="State" name="state" value={p.address?.state}/><label className="field">Employment<select name="employment_type" defaultValue={p.employment?.employment_type}><option>SALARIED</option><option>SELF_EMPLOYED</option></select></label><Field label="Fictional employer/business" name="employer" value={p.employment?.employer}/><Field label="Occupation" name="occupation" value={p.employment?.occupation}/>{[['net_income', 'Net monthly income'], ['other_income', 'Other income'], ['total_existing_emi', 'Existing total EMI'], ['other_obligations', 'Other obligations']].map(([k, label]) => <Field key={k} label={label + ' (INR)'} name={k} value={f[k]} type="number" required={k === 'net_income'}/>)}<Field label="Reason for this new profile version" name="reason" value="Customer-provided correction in demonstration"/></div><button disabled={busy || locked || !p.customerReady}>Save profile version</button></form><details><summary>Profile history</summary>{p.profileHistory.map((h: Data) => <p key={h.version}>v{h.version} · {h.data_source} · {date(h.captured_at)} · {h.correction_reason || 'Original fictional retrieval'}</p>)}</details></details> : null;
    return <FieldErrors.Provider value={fieldErrors}><header className="app-header"><a href="/dashboard" className="brand">Inoficia <span>| DriveMatch</span></a><Badge>SYNTHETIC DEMO</Badge><HeaderJourney/><div className="identity"><b>{session.branchName}</b><small>{session.name}</small></div><button className="secondary logout" disabled={busy} onClick={async () => { setBusy(true); try { await api('/session/logout', {}); sessionChannel.current?.postMessage('changed');clearPrivateState();setError(''); router.push('/'); } catch(e) { setError((e as Error).message); } finally { setBusy(false); } }}>Sign out</button></header><div className="shell"><aside className="showroom-sidebar"><small>SALESPERSON WORKSPACE</small><nav><button className={homePage ? 'active' : ''} aria-current={homePage ? 'page' : undefined} onClick={() => router.push('/dashboard')}>▦ <span>Dashboard</span></button><button className={workflowPage ? 'active' : ''} aria-current={workflowPage ? 'page' : undefined} onClick={() => router.push('/leads')}>☷ <span>Leads</span></button></nav><div className="sidebar-note"><b>One purchase.<br />One reference.<br />Two destinations.</b><p>Customer choices stay separate. Demo delivery is not a loan approval.</p></div><div className="sidebar-scenery" aria-hidden="true"/></aside><div className="workspace-stage" data-scene={homePage ? 'home' : workflowPage ? 'workflow' : 'none'}><main className={"workspace"+(customerPage?" customer-workspace":vehiclePage?" vehicle-workspace":financePage?" finance-workspace":documentsPage?" documents-workspace":reviewPage?" review-workspace":"")} aria-busy={busy}><div className="workspace-context">{(vehiclePage||financePage||documentsPage||reviewPage)&&p&&<div className={vehiclePage?"vehicle-context-heading":documentsPage?"documents-context-heading":reviewPage?"review-context-heading":"finance-context-heading"}><div><h1>{vehiclePage?"Vehicle selection":documentsPage?"Documents":reviewPage?(step===4?"Review":"Delivery & history"):"Finance options"}</h1><small>{c.name} · {app.dm_reference || app.draft_reference} · Saved {date(app.updated_at)}</small></div><Badge kind={locked ? 'green' : 'blue'}>{title(app.status)}</Badge></div>}{customerPage&&<div className="customer-heading"><h1>Customer Details</h1>{p&&<small>{app.dm_reference || app.draft_reference} · Saved {date(app.updated_at)}</small>}</div>}<label className="field">Authorized branch<select aria-describedby="branch-help" value={branchChoice || session.branch} disabled={busy || session.branches.length < 2} onChange={e => setBranchChoice(e.target.value)}>{session.branches.map((b: Data) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></label>{session.branches.length > 1 && <button className="secondary" disabled={busy || branchChoice === session.branch} onClick={selectBranch}>Switch workspace</button>}<small id="branch-help">{session.name} · {session.branches.length < 2 ? 'One active branch assignment.' : 'Switching leaves unsaved form edits behind; saved work remains in its branch.'}</small></div>{!online && <div className="error" role="status"><b>Connection lost.</b> {purchase ? `Last confirmed save: ${purchase.app.dm_reference || purchase.app.draft_reference} · ${date(purchase.app.updated_at)}.` : 'Saved records remain on the server.'} Unsaved edits and interrupted results are not confirmed. Nothing is resubmitted automatically.<button className="secondary" disabled={busy} onClick={reconnect}>Reconnect and reload saved state</button></div>}{error && (!homePage || !listState.error) && <div ref={errorSummary} tabIndex={-1} className="error" role="alert">{error}</div>}{notice && <div className="notice" role="status">{notice}</div>}{busy && !financePage && !documentsPage && !reviewPage && <div className="progress" role="status">Working on your request…</div>}
    {!appId && !newPage && <><div className="page-heading"><div><small>YOUR SHOWROOM, CONNECTED</small><h1>{pathname === '/dashboard' ? 'A clear view of your day.' : 'Every purchase, in one place.'}</h1><p>Open a saved purchase below to continue from its last saved step, or start a new fictional customer journey.</p></div><button onClick={() => router.push('/new')}>＋ New application</button></div>{homePage ? <><DashboardCards counts={list.counts} onOpen={openDashboardTotal}/><DashboardRecentWork
        rows={list.rows} query={query} status={status} statuses={allowedStatuses} filters={filters}
        banks={masters.banks || []} vehicles={masters.prices || []} page={page} hasMore={!!list.hasMore}
        loading={listState.loading} error={listState.error}
        onQuery={value => { setQuery(value); setPage(0); }} onStatus={value => { setStatus(value); setPage(0); }}
        onFilter={(key,value) => { setFilters(current => ({...current,[key]:value})); setPage(0); }}
        onClear={() => { openDashboardTotal(); setStatus(''); }} onPage={setPage}
        onOpen={id => router.push('/applications/'+id)} onRetry={() => { void reconnect(); }}
        formatDate={date} statusLabel={title}/></> : <Card title="Search purchases"><p className="muted saved-work-help">To reopen saved work after signing in, search for the same DRAFT-… or DM-… reference, then choose Resume or View. Saved details stay with that purchase.</p><div className="filters"><label className="field">Search reference, fictional name or exact demo contact<input value={query} onChange={e => { setQuery(e.target.value); setPage(0); }} placeholder="Search saved work…"/></label><label className="field">Status<select value={status} onChange={e => { setStatus(e.target.value); setPage(0); }}><option value="">All statuses</option>{['DRAFT', 'VERIFIED', 'PROFILE_READY', 'QUOTED', 'LEAD_CREATED', 'SUBMITTED', 'WITHDRAWN'].map(x => <option key={x}>{x}</option>)}</select></label></div><div className="form-grid search-extra"><label className="field">Selected bank<select value={filters.bank} onChange={e => { setFilters({ ...filters, bank: e.target.value }); setPage(0); }}><option value="">All banks</option>{masters.banks?.map((b: Data) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></label><label className="field">Vehicle<select value={filters.vehicle} onChange={e => { setFilters({ ...filters, vehicle: e.target.value }); setPage(0); }}><option value="">All vehicles</option>{masters.prices?.map((v: Data) => <option key={v.id} value={v.variant_id}>{v.brand} {v.model} {v.variant}</option>)}</select></label><label className="field">Created from (IST)<input type="date" value={filters.from} onChange={e => { setFilters({ ...filters, from: e.target.value }); setPage(0); }}/></label><label className="field">Created through (IST)<input type="date" value={filters.to} onChange={e => { setFilters({ ...filters, to: e.target.value }); setPage(0); }}/></label></div><div className="lead-list">{list.rows.map((r: Data) => <button className="lead-row" key={r.id} onClick={() => router.push(`/applications/${r.id}`)}><span><b>{r.dm_reference || r.draft_reference}</b><small>{r.full_name} · {r.scenario_code}</small><small className="masked-contact">Contact {r.masked_contact}</small></span><Badge>{title(r.status)}</Badge><span className="muted">{date(r.updated_at)}</span><span className="button record-action">{['SUBMITTED', 'WITHDRAWN'].includes(r.status) ? 'View' : 'Resume'}<DashboardIcon name="arrow"/></span></button>)}{!list.rows.length && <div className="empty"><h3>Your workspace is ready.</h3><p>No purchases match this view. Create an application to begin.</p></div>}</div><div className="actions"><button className="secondary" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</button><span>Page {page + 1}</span><button className="secondary" disabled={!list.hasMore} onClick={() => setPage(page + 1)}>Next</button></div></Card>}</>}
    {newPage && <><WorkflowStepper current={0} available={[true,false,false,false,false]}/><CustomerLookup key={session.branch} busy={busy} onLookup={(identifier,{signal}) => api('/customer-lookups',{identifier},undefined,signal)} onContinue={async(data,key) => { const saved=await api('/customer-lookups/continue',{selection:data.selection,key});router.push(`/applications/${saved.id}?step=1`); }}/></>}
    {appId && !p && <Card><p>Loading the saved purchase…</p></Card>}
        {p && <>{step === 0 ? null : step >= 1 ? null : <><div className="purchase-savebar" role="status"><b>{app.dm_reference || app.draft_reference}</b><span>{busy ? "Saving / checking…" : "Server record · " + date(app.updated_at)} · Unsaved form edits require Save</span></div><div className="page-heading"><div><small>{app.dm_reference || app.draft_reference}{step > 0 && <> · {app.scenario_code}</>}</small><h1>{c.name}</h1><p>{c.code} · {c.contact} · Saved {date(app.updated_at)}</p></div><Badge kind={locked ? 'green' : 'blue'}>{title(app.status)}</Badge></div></>}<WorkflowStepper current={step} available={availableSteps} locked={locked} busy={((step>=1)&&busy)} onSelect={go}/>{locked && step < 5 && <p className="notice">Submitted or withdrawn purchase: original evidence is read-only. <button className="text-button" onClick={() => go(5)}>View delivery and history →</button></p>}
        {step === 0 && <>
          <CustomerLookup key={session.branch + appId} readOnly={locked} busy={busy||!online} initialData={p} secondaryAction={customerEditor} onReset={() => { refreshRequest.current++;setLookupDirty(true); }} onLookup={(identifier,{signal}) => api(`/applications/${appId}/customer-lookup`,{identifier,version:app.row_version},undefined,signal)} onContinue={async(data,key) => { if(data.selection){await api(`/applications/${appId}/customer-lookup/continue`,{selection:data.selection,key});await refresh();}setLookupDirty(false);go(1); }}/>
        </>}
        {step === 1 && <VehicleStep key={app.id} prices={masters.prices||[]} quote={p.quote} savedVehicle={p.savedVehicle} busy={busy||!online} locked={locked} loadQuotation={loadVehicleQuotation} saveAndContinue={saveVehicleAndContinue} onBack={()=>go(0)}/>}
        {step === 2 && <FinanceStep key={app.id+'-'+session.branch} purchase={p} busy={busy} locked={locked} online={online} compare={saveFinanceInputs} select={confirmFinanceAndContinue} onBack={()=>go(1)}/>}
        {step === 3 && <DocumentsStep key={app.id+'-'+session.branch} appId={app.id} initial={p.attachment} locked={locked} online={online} request={api} onBusy={setBusy} onBack={()=>go(2)} onContinue={()=>go(4)} onSaved={refresh}/>}
        {step === 4 && <ReviewStep purchase={p} check={preflight} status={reviewStatus} busy={busy} submitting={submitting} online={online} locked={locked} onGo={go} onSubmit={submitReview} onRetry={()=>setReviewRetry(x=>x+1)}/>}
        {step === 5 && <DeliveryHistory purchase={p} busy={busy} onDashboard={()=>router.push('/dashboard')} onRetry={id=>void perform(()=>api(`/deliveries/${id}/retry`,{}))} onWithdraw={()=>void perform(()=>api(`/applications/${appId}/withdraw`,{}))} onRefresh={()=>void refresh().catch(e=>setError(e.message))}/>}
        </>}
    <footer>Inoficia | DriveMatch · Local salesperson demonstration · Times shown in Asia/Kolkata · No live provider access</footer></main></div></div></FieldErrors.Provider>;
}
