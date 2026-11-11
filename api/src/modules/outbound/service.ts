import { sampleSourceIssue } from '../../shared/document-samples.js';
import { ConflictException,HttpException,NotFoundException,ServiceUnavailableException } from '@nestjs/common';
import { Actor,Tx,decrypt,hash,insert,objectRead,privateRead,privateWrite,requireValue,tenant } from '../../shared/platform.js';
import { application,assertVersion,bump,current } from '../application/state.js';
import { audit } from '../audit/service.js';
import { profile } from '../customer/service.js';
import { permission,workerPermission } from '../identity/authorization.js';
import { guardEnvironment,simulationBoundary,findIntakeReceipt,sendLocalIntake } from '../simulation/service.js';
import { hasCurrentCustomerAssurance } from '../../shared/customer-assurance.js';
import { policySchema,policyHash,projectRecipient } from '../../recipient-policy.js';
import { endpointContract,nextAttemptAt } from './contract.js';
import { demoAuthorization,validDemoAuthorization } from './demo-authorization.js';
async function recipientPolicies(tx:Tx) {
 const policies:any={};
 for(const target of ['CRM','BANK']){
  const row=await tx.selectFrom('recipient_policy_versions').selectAll().where('target','=',target).where('version','=',2).executeTakeFirstOrThrow();
  const definition=policySchema.parse(row.definition);
  requireValue(definition.target===target && policyHash(definition)===row.sha256,'Recipient policy integrity failed.');
  policies[target]={...row,definition};
 }
 return policies;
}
export async function evidence(tx: Tx, a: Actor, app: any, requireCustomerSharing = false) {
    // Profile versions are shared by a customer's separate purchases. Serialize
    // preparation/freeze with profile edits in another purchase without merging them.
    await tx.selectFrom('customers').select('id').where('id','=',app.customer_id).forUpdate().executeTakeFirstOrThrow();
    const blockers: {step:number;message:string;code?:string;href?:string}[] = [];
    try { await simulationBoundary(tx,a.branch,app.simulation_dataset_id); }
    catch { blockers.push({step:4,code:'SIMULATION_DISABLED',message:'The local simulator is disabled or mismatched. Ask the demo owner to restore the approved dataset; no live fallback will be used.'}); }
    let policies:any={};
    try { policies=await recipientPolicies(tx); }
    catch { blockers.push({step:4,code:'RECIPIENT_POLICY_INVALID',message:'Recipient policy is unavailable or failed integrity validation. Ask the demo owner to restore the approved seed.'}); }
    const profilePermission = await tx.selectFrom('customer_consents').select('id').where('application_id', '=', app.id).where('purpose', '=', 'PROFILE').where('status', '=', 'GRANTED').executeTakeFirst();
    if (!await hasCurrentCustomerAssurance(tx, app.id, profilePermission?.id))
        blockers.push({ step: 0, message: 'Retrieve the customer from the simulated database in the Customer step before continuing.' });
    const q = await current(tx, 'application_vehicle_quotes', app.id), f = await profile(tx, app.customer_id), s = await current(tx, 'application_offer_selections', app.id);
    const r = s ? await tx.selectFrom('eligibility_bank_results as r').innerJoin('eligibility_checks as c', 'c.id', 'r.check_id').innerJoin('bank_offer_scopes as os', 'os.id', 'r.offer_scope_id').innerJoin('dealer_bank_participations as p', 'p.id', 'os.participation_id').innerJoin('banks as b', 'b.id', 'r.bank_id').innerJoin('bank_offers as o', 'o.id', 'os.offer_id').selectAll('r').select(['c.status as check_status', 'c.input_hash', 'c.expires_at as check_expiry', 'c.application_id as checked_application', 'c.financial_profile_id', 'c.vehicle_quote_id', 'p.enabled', 'p.branch_id as participation_branch', 'p.valid_from as participation_start', 'p.valid_to as participation_expiry', 'b.name as bank_name', 'b.active as bank_active', 'o.active as offer_active', 'o.valid_from as offer_start', 'o.valid_to as offer_expiry', 'os.available as offer_available']).where('r.id', '=', s.result_id).executeTakeFirst() : null;
    if (!q || new Date(q.valid_until) <= new Date())
        blockers.push({ step: 1, message: 'Save a current vehicle quotation.' });
    if (!f)
        blockers.push({ step: 0, message: 'Complete the financial profile.' });
    if (!r || r.checked_application!==app.id || r.participation_branch!==app.branch_id || new Date(r.check_expiry)<=new Date() || new Date(r.offer_start)>new Date() || new Date(r.offer_expiry)<=new Date() || new Date(r.participation_start)>new Date() || r.input_hash!==hash(JSON.stringify({quote:q?.id,profile:f?.id,principal:app.requested_loan,downPayment:app.down_payment,tenure:app.tenure})) || r.loan_amount!==app.requested_loan || r.tenure!==app.tenure || r.check_status !== 'CURRENT' || new Date(r.valid_until) <= new Date() || r.financial_profile_id !== f?.id || r.vehicle_quote_id !== q?.id || !r.enabled || !r.bank_active || !r.offer_active || !r.offer_available || new Date(r.participation_expiry) <= new Date() || r.outcome !== 'INDICATIVE_MATCH' || r.cash_outflow === null)
        blockers.push({ step: 2, message: 'Update the comparison and explicitly select a current, complete offer.' });
    if (app.withdrawn_at)
        blockers.push({ step: 4, code: 'PURCHASE_WITHDRAWN', message: 'This purchase was withdrawn.' });
    const requirements = await tx.selectFrom('application_document_requirements as req').innerJoin('document_types as t', 't.id', 'req.document_type_id').selectAll('req').select(['t.name', 't.code', 't.recipient']).where('req.application_id', '=', app.id).where('req.is_current', '=', true).execute();
    if (!requirements.length)
        blockers.push({ step: 3, message: 'Generate the selected-bank checklist.' });
    const docs: any[] = [];
    for (const req of requirements) {
        if(!policies[req.recipient]?.definition.documentTypes.includes(req.code)) { blockers.push({step:3,message:`${req.name}: recipient policy does not permit this document.`});continue; }
        const v = await tx.selectFrom('documents as d').innerJoin('document_versions as v', 'v.document_id', 'd.id').selectAll('v').where('d.application_id', '=', app.id).where('d.document_type_id', '=', req.document_type_id).orderBy('v.version', 'desc').executeTakeFirst();
        const match = v ? await tx.selectFrom('document_lead_matches as m').innerJoin('document_reviews as r', 'r.id', 'm.review_id').select(['m.id', 'm.review_id', 'm.requirement_id', 'm.status', 'r.decision']).where('m.document_version_id', '=', v.id).where('m.application_id', '=', app.id).where('m.superseded_at', 'is', null).executeTakeFirst() : null;
        let documentProblem: string | null = null;
        if (!v) documentProblem = 'Upload the matching file in Documents.';
        else if (v.scan_status !== 'CLEAN') documentProblem = v.scan_status === 'PENDING' ? 'Safety check is still processing. Wait for it to finish.' : 'Safety check did not pass. Open Documents and follow the safety reason before retrying or replacing the file.';
        else documentProblem = await sampleSourceIssue(tx,v.sha256,app.id,req.document_type_id,req.name,q?.id);
        if (!documentProblem && (match?.status !== 'CONFIRMED' || match?.decision !== 'APPROVED' || match?.requirement_id !== req.id))
            documentProblem = match?.decision === 'CRITICAL_MISMATCH' ? 'Critical document mismatch. Choose replacement with the correct document for this purchase.' : 'Uploaded safely. Open Review exact version in Documents, check the fields, then Confirm exact version and purchase.';
        if (documentProblem || !v || !match) {
            blockers.push({ step: 3, message: `${req.name}: ${documentProblem || "Current document review is unavailable. Reopen Documents and review the current file."}` });
            continue;
        }
        try {
            objectRead(v.object_key, v.sha256);
        }
        catch {
            blockers.push({ step: 3, message: `${req.name}: original integrity check failed.` });
            continue;
        }
        docs.push({ versionId: v.id, sha256: v.sha256, documentType: req.code, recipient: req.recipient, matchId: match.id, reviewId: match.review_id });
    }
    const destinations:any={};
    for(const target of ['CRM','BANK']) {
        const rows=await tx.selectFrom('integration_endpoints').selectAll().where('branch_id','=',a.branch).where('target','=',target).where('active','=',true).execute();
        try { requireValue(rows.length===1,'Expected exactly one configured destination.'); destinations[target]=endpointContract(rows[0],target,a.branch,r?.bank_id); }
        catch { blockers.push({step:4,code:'DESTINATION_CONFIGURATION',message:target+': restore one approved local simulator endpoint and its retry policy before sharing or submitting.'}); }
    }
    const scope = { application: app.id, reference: app.dm_reference, quote: q?.id, profile: f?.id, selection: s?.id, bank: r?.bank_id, terms: r?.terms_version, offer: r ? {id:r.id,rate:r.annual_rate,emi:r.emi,final:r.final_instalment,fee:r.processing_fee,tax:r.fee_tax,total:r.cash_outflow,validUntil:r.valid_until} : null, destinations, principal: app.requested_loan, downPayment: app.down_payment, tenure: app.tenure, documents: docs.sort((x, y) => x.documentType.localeCompare(y.documentType)), notice: 'demo-en-1', mapping: 'allowlist-v2', recipientPolicies: Object.fromEntries(Object.entries(policies).map(([target,p]:[string,any])=>[target,{id:p.id,version:p.version,sha256:p.sha256}])) };
    const scopeHash = hash(JSON.stringify(scope));
    const permissions: any = {};
    // Final presenter submission is distinct from customer consent. Retain the
    // old choice contract for legacy callers; do not fabricate a customer grant.
    for (const purpose of requireCustomerSharing ? ['DEALER_SHARE', 'BANK_SHARE'] : []) {
        const template=await tx.selectFrom('consent_templates').selectAll().where('purpose','=',purpose).where('notice_version','=','demo-en-1').where('active','=',true).where('valid_from','<=',new Date()).where('valid_to','>',new Date()).executeTakeFirst();
        if(!template) blockers.push({step:4,code:'NOTICE_UNAVAILABLE',message:`${purpose}: the approved notice is unavailable or expired. Ask the demo owner to restore it before customer review.`});
        permissions[purpose] = template ? await tx.selectFrom('customer_consents').selectAll().where('template_id','=',template.id).where('application_id', '=', app.id).where('purpose', '=', purpose).where('status', '=', 'GRANTED').where('scope_hash', '=', scopeHash).executeTakeFirst() : null;
        if(purpose==='BANK_SHARE' && permissions[purpose]?.bank_id!==r?.bank_id) permissions[purpose]=null;
        if (!permissions[purpose])
            blockers.push({ step: 4, code: 'SHARING_REQUIRED', message: `Customer must separately accept ${purpose === 'DEALER_SHARE' ? 'dealer' : 'selected bank'} sharing for these exact terms and files.` });
    }
    for(const b of blockers){b.code ||= 'EVIDENCE_INCOMPLETE';b.href=`/applications/${app.id}?step=${b.step}`;}
    return { q, f, s, r, scope, scopeHash, docs, permissions, blockers, policies };
}
export async function preflight(a: Actor, id: string) { return tenant(a.tenant, async (tx) => {
    await permission(tx, a, 'submission.send'); const app = await application(tx, a, id); const e = await evidence(tx, a, app);
    const deadlines=[e.q?.valid_until,e.r?.valid_until,e.r?.check_expiry,e.r?.offer_expiry,e.r?.participation_expiry].map(value=>new Date(value).getTime());
    const validUntil=deadlines.every(Number.isFinite)?new Date(Math.min(...deadlines)).toISOString():null;
    if(!e.blockers.length && !validUntil)e.blockers.push({step:4,code:'EVIDENCE_EXPIRY_UNAVAILABLE',href:`/applications/${id}?step=4`,message:'Evidence validity could not be confirmed. Reopen the saved quotation and selected offer.'});
    return { ready: e.blockers.length === 0, blockers: e.blockers, scopeHash: e.scopeHash, bankName: e.r?.bank_name, documents: e.docs, submitted: !!app.last_submitted_at, applicationId: app.id, applicationVersion: Number(app.row_version), validUntil };
}); }
export async function consent(a: Actor, id: string, b: any) { return tenant(a.tenant, async (tx) => { await permission(tx, a, 'purchase.write'); const app = await application(tx, a, id, true); requireValue(['DEALER_SHARE', 'BANK_SHARE'].includes(b.purpose) && typeof b.accept === 'boolean', 'Choose a recipient and Accept or Decline.'); const e = await evidence(tx, a, app, true); const blocked=e.blockers.filter(x=>x.code!=='SHARING_REQUIRED'); if(blocked.length) throw new ConflictException({message:'Resolve the linked evidence checks before sharing.',blockers:blocked}); requireValue(b.scopeHash === e.scopeHash, 'The evidence changed. Review the current terms and files again.'); const t = await tx.selectFrom('consent_templates').selectAll().where('purpose', '=', b.purpose).where('active', '=', true).where('notice_version', '=', 'demo-en-1').executeTakeFirstOrThrow(); requireValue(new Date(t.valid_to) > new Date(), 'The current notice expired.'); await tx.updateTable('customer_consents').set({ status: 'SUPERSEDED' }).where('application_id', '=', id).where('purpose', '=', b.purpose).where('status', '=', 'GRANTED').execute(); await insert(tx, 'customer_consents', a.tenant, { customer_id: app.customer_id, application_id: id, template_id: t.id, bank_id: b.purpose === 'BANK_SHARE' ? e.r!.bank_id : null, purpose: b.purpose, status: b.accept ? 'GRANTED' : 'DECLINED', scope_hash: e.scopeHash, granted_at: b.accept ? new Date() : null, channel: 'DEMO_CUSTOMER_ROLEPLAY' }); await bump(tx, a, app); await audit(tx, a, b.accept ? 'RECIPIENT_PERMISSION_ACCEPTED' : 'RECIPIENT_PERMISSION_DECLINED', id, { purpose: b.purpose }); return {}; }); }
// Read only persisted state, including on a repeated request after response loss.
// Queued/accepted delivery is separate from the application's saved submission.
async function submissionReceipt(tx:Tx, id:string, snapshot:string, repeated:boolean) {
    const app=await tx.selectFrom('finance_applications').select(['id','dm_reference','status','last_submitted_at','row_version']).where('id','=',id).executeTakeFirstOrThrow();
    const deliveries=await tx.selectFrom('outbound_submissions as s').innerJoin('outbound_events as e','e.id','s.event_id')
        .select(['s.id','s.target','s.state','s.attempt_count','s.next_retry_at','s.receipt_reference','s.last_error'])
        .where('e.application_id','=',id).where('e.snapshot_id','=',snapshot).orderBy('s.target').execute();
    return {applicationId:app.id,snapshot,reference:app.dm_reference,status:app.status,submittedAt:app.last_submitted_at,applicationVersion:Number(app.row_version),repeated,deliveries};
}
export async function submit(a: Actor, id: string, b: any) {
    guardEnvironment();
    try { return await tenant(a.tenant, async (tx) => {
        await permission(tx, a, 'submission.send');
        const app = await application(tx, a, id);
        const old = await tx.selectFrom('application_submission_snapshots').select(['id', 'sha256']).where('application_id', '=', id).executeTakeFirst();
        if (old)
            return submissionReceipt(tx,id,old.id,true);
        requireValue(typeof b.key === 'string' && /^[a-zA-Z0-9-]{8,80}$/.test(b.key), 'Provide a submission request key.');
        try { assertVersion(app,b.version); }
        catch { throw new ConflictException('This purchase changed after review. Review the updated saved details before submitting again.'); }
        const e = await evidence(tx, a, app);
        if (e.blockers.length)
            throw new ConflictException({ message: 'Resolve preflight blockers before submitting.', blockers: e.blockers });
        if(b.scopeHash !== e.scopeHash)throw new ConflictException('The reviewed evidence changed. Review the updated saved details before submitting again.');
        const c = await tx.selectFrom('customers').selectAll().where('id', '=', app.customer_id).executeTakeFirstOrThrow();
        const dealer=await tx.selectFrom('dealer_branches as b').innerJoin('dealers as d','d.id','b.dealer_id').select(['d.code','d.name','b.name as branch','b.city','b.state']).where('b.id','=',app.branch_id).executeTakeFirstOrThrow();
        const vehicleNames=await tx.selectFrom('vehicle_prices as p').innerJoin('vehicle_variants as v','v.id','p.variant_id').innerJoin('vehicle_models as m','m.id','v.model_id').innerJoin('vehicle_brands as b','b.id','m.brand_id').select(['b.name as brand','m.name as model','v.name as variant','p.source']).where('p.id','=',e.q!.price_id).executeTakeFirstOrThrow();
        const submissionAuthorization = demoAuthorization(a.user, e.scopeHash, ['CRM','BANK']);
        const snapshot = { schema: 'phase1-v3', submissionAuthorization, dealer, scope: e.scope, scopeHash: e.scopeHash, reference: app.dm_reference, customer: { code: c.code, name: c.full_name, contact: decrypt(c.mobile_cipher) }, vehicle: {...e.q,...vehicleNames}, loan: { principal: app.requested_loan, downPayment: app.down_payment, tenure: app.tenure }, selectedBank: { id: e.r!.bank_id, name: e.r!.bank_name, terms: e.r!.terms_version, rate: e.r!.annual_rate, emi: e.r!.emi, fee: e.r!.processing_fee, tax: e.r!.fee_tax, total: e.r!.cash_outflow }, financialSummary: { netIncome: e.f!.net_income, otherIncome: e.f!.other_income, totalExistingEmi: e.f!.total_existing_emi, otherObligations: e.f!.other_obligations, score: e.f!.score, source: e.f!.data_source }, documents: e.docs };
        // Finish and read back every object before inserting any submission row.
        // A failed transaction may leave private unreferenced objects for bounded
        // reconciliation; it can never leave a partial submission in PostgreSQL.
        let key:string,sha:string; const payloads:any={};
        try {
            key=privateWrite(snapshot); sha=hash(objectRead(key)); requireValue(JSON.stringify(privateRead(key,sha))===JSON.stringify(snapshot),'Stored snapshot verification failed.');
            for(const target of ['CRM','BANK']) {
                const payload=projectRecipient(snapshot,e.policies[target].definition), objectKey=privateWrite(payload), objectHash=hash(objectRead(objectKey));
                requireValue(JSON.stringify(privateRead(objectKey,objectHash))===JSON.stringify(payload),'Stored payload verification failed.');
                payloads[target]={objectKey,objectHash};
            }
        } catch { throw new ServiceUnavailableException({message:'Private evidence storage could not be verified. Nothing was submitted. Recheck saved evidence and retry.',blockers:[{step:4,code:'STORAGE_UNAVAILABLE',href:`/applications/${id}?step=4`,message:'Ask the demo owner to restore private storage; no destination was queued.'}]}); }
        const snap = await insert(tx, 'application_submission_snapshots', a.tenant, { application_id: id, selection_id: e.s!.id, quote_id: e.q!.id, financial_profile_id: e.f!.id, created_by: a.user, dealer_consent_id: null, bank_consent_id: null, version: 1, object_key: key, sha256: sha, schema_version: 'phase1-v3', frozen_at: new Date() });
        const ev = await insert(tx, 'outbound_events', a.tenant, { application_id: id, snapshot_id: snap.id, event_type: 'PURCHASE_SUBMISSION', event_version: 1, event_key: 'submit:' + id, queued_at: new Date(), status: 'QUEUED' });
        for (const target of ['CRM', 'BANK']) {
            const endpoint=e.scope.destinations[target], docList=e.docs.filter(d=>d.recipient===target);
            const sub = await insert(tx, 'outbound_submissions', a.tenant, { event_id: ev.id, endpoint_id: endpoint.id, target, payload_key: payloads[target].objectKey, payload_hash: payloads[target].objectHash, payload_schema_version: 'allowlist-v2', idempotency_key: `${id}:${target}:v1`, state: 'QUEUED', next_retry_at: new Date() });
            for (const d of docList)
                await insert(tx, 'outbound_submission_documents', a.tenant, { submission_id: sub.id, document_version_id: d.versionId, confirmed_match_id: d.matchId, approved_review_id: d.reviewId, document_type_snapshot: d.documentType, delivery_method: 'LOCAL_PRIVATE_REFERENCE' });
        }
        await insert(tx, 'request_keys', a.tenant, { application_id: id, operation: 'SUBMIT', operation_key: b.key, payload_hash: e.scopeHash, result_id: snap.id });
        await insert(tx, 'application_status_history', a.tenant, { application_id: id, from_status: app.status, to_status: 'SUBMITTED', source: 'DEMO', reason: 'Immutable evidence frozen and two independent local deliveries queued.' });
        await bump(tx, a, app, { status: 'SUBMITTED', last_submitted_at: new Date(), step: 5 });
        await audit(tx, a, 'SUBMISSION_COMMITTED', id, {authorizationBasis:submissionAuthorization.basis});
        return submissionReceipt(tx,id,snap.id,false);
    }); } catch(error) {
        if(error instanceof HttpException)throw error;
        // A lost database commit acknowledgment may mean it was already saved.
        // Never claim rollback or retry the write here; the existing purchase
        // lock/snapshot lookup reconciles any subsequent request safely.
        throw new ServiceUnavailableException('Submission could not be confirmed. Reload this purchase to check its saved state before retrying. Keep the same application and reference.');
    }
}
export async function withdraw(a: Actor, id: string) { return tenant(a.tenant, async (tx) => { await permission(tx, a, 'purchase.write'); const app = await application(tx, a, id); if(app.withdrawn_at) return {repeated:true}; await tx.updateTable('customer_consents').set({ status: 'WITHDRAWN', withdrawn_at: new Date() }).where('application_id', '=', id).where('status', '=', 'GRANTED').execute(); await bump(tx, a, app, { withdrawn_at: new Date(), status: 'WITHDRAWN' }); await insert(tx, 'application_status_history', a.tenant, { application_id: id, from_status: app.status, to_status: 'WITHDRAWN', source: 'CUSTOMER_DEMO_ROLEPLAY', reason: 'Unsent delivery blocked. Completed simulator copies are not recalled.' }); await audit(tx, a, 'PERMISSION_WITHDRAWN', id); return {}; }); }
export async function retry(a: Actor, id: string) { return tenant(a.tenant, async (tx) => { await permission(tx, a, 'submission.send'); const sub = await tx.selectFrom('outbound_submissions as s').innerJoin('outbound_events as e', 'e.id', 's.event_id').selectAll('s').select('e.application_id').where('s.id', '=', id).forUpdate('s').executeTakeFirst(); if(!sub) throw new NotFoundException('Delivery not found in this workspace.'); await application(tx, a, sub.application_id); requireValue(['RETRY_WAIT', 'UNKNOWN_RECEIPT'].includes(sub.state) && sub.attempt_count < 3, 'Only a waiting destination within its three-attempt budget can be retried.'); await audit(tx, a, 'DESTINATION_RETRY_REQUESTED', sub.application_id, { target: sub.target }); return {retryAt:sub.next_retry_at,message:'Existing scheduled retry retained; the attempt budget and payload are unchanged.'}; }); }

export async function deliver(tx: Tx, tenantId: string, claimed: any) {
    guardEnvironment();
    // A stale/replaced or expired lease cannot perform even a local send.
    const sub=await tx.selectFrom('outbound_submissions').selectAll().where('id','=',claimed.id)
        .where('state','=','IN_PROGRESS').where('lease_token','=',claimed.lease_token)
        .where('lease_until','>',new Date()).forUpdate().executeTakeFirst();
    if(!sub || !claimed.lease_token) return;
    const ev=await tx.selectFrom('outbound_events').selectAll().where('id','=',sub.event_id).executeTakeFirstOrThrow();
    const app=await tx.selectFrom('finance_applications').selectAll().where('id','=',ev.application_id).forUpdate().executeTakeFirstOrThrow();
    const observe=async(state:string,message:string,receipt:string|null=null,attempt=false,next:Date|null=null)=>{
        const n=Number(sub.attempt_count)+(attempt?1:0);
        if(attempt) await insert(tx,'outbound_delivery_attempts',tenantId,{submission_id:sub.id,attempt_number:n,started_at:new Date(),completed_at:new Date(),transport_outcome:state,error_code:['SIMULATED_SENT','SIMULATED_PENDING'].includes(state)?null:'DEMO_TRANSPORT_OR_BOUNDARY',redacted_message:message,sender_reference:receipt});
        await tx.updateTable('outbound_submissions').set({state,attempt_count:n,...(attempt?{last_attempt_at:new Date()}:{}),next_retry_at:next,lease_token:null,lease_until:null,receipt_reference:receipt,last_error:state==='SIMULATED_SENT'?null:message}).where('id','=',sub.id).execute();
        await insert(tx,'application_status_history',tenantId,{application_id:app.id,from_status:app.status,to_status:app.status,source:'LOCAL_OUTBOUND',reason:`${sub.target} · ${state}: ${message}`});
    };
    // Reconciliation is evidence observation, not another share. Preserve a
    // recorded acceptance even if permission was subsequently withdrawn.
    const prior=await findIntakeReceipt(tx,sub.idempotency_key);
    if(prior) {
        if(prior.payload_hash!==sub.payload_hash || prior.submission_id!==sub.id) {
            await observe('BLOCKED','Local receipt does not match this exact submission/payload. No resend was made.'); return;
        }
        const pending=prior.acceptance_state==='PENDING';
        await observe(pending?'SIMULATED_PENDING':'SIMULATED_SENT',pending?'Local fixture acceptance is pending. No completion, sanction or approval is inferred.':'Exact local receipt reconciled without another send; this is not a bank decision.',prior.receipt_reference); return;
    }
    if(Number(sub.attempt_count)>=3) {
        await observe('EXHAUSTED','Three-attempt budget exhausted. Local lookup found no receipt; no new creation was made.'); return;
    }
    let snapshot:any,content:any,payload:any,contract:ReturnType<typeof endpointContract>;
    try {
        snapshot=await tx.selectFrom('application_submission_snapshots').selectAll().where('id','=',ev.snapshot_id).executeTakeFirstOrThrow();
        content=privateRead(snapshot.object_key,snapshot.sha256);
        payload=privateRead(sub.payload_key,sub.payload_hash);
        requireValue(content.scope.application===app.id && content.reference===app.dm_reference && content.scopeHash===hash(JSON.stringify(content.scope)),'Snapshot binding failed.');
    } catch { await observe('BLOCKED','Frozen snapshot or destination payload is unreadable or failed integrity checks. Restore exact evidence; no resend was made.'); return; }
    try { await simulationBoundary(tx,app.branch_id,app.simulation_dataset_id); }
    catch { await observe('BLOCKED','Simulation dataset disabled or mismatched; no outbound creation permitted.'); return; }
    try { await workerPermission(tx,{user:app.salesperson_id,branch:app.branch_id},'submission.send'); }
    catch { await observe('BLOCKED','Current staff assignment or submission permission revoked.'); return; }
    if(app.withdrawn_at) {
        await observe('BLOCKED','Submission withdrawn. Unsent deliveries are blocked; completed copies are not recalled.'); return;
    }
    if(snapshot.schema_version==='phase1-v3') {
        const authorization=content.submissionAuthorization;
        if(content.schema!=='phase1-v3' || !validDemoAuthorization(authorization,snapshot.created_by,content.scopeHash,sub.target,Object.keys(content.scope.destinations||{}))) {
            await observe('BLOCKED','Exact local presenter submission authorization is invalid. No send was made.'); return;
        }
        try { await workerPermission(tx,{user:authorization.actor,branch:app.branch_id},'submission.send'); }
        catch { await observe('BLOCKED','Submitting staff assignment or submission permission revoked.'); return; }
    } else {
    // Historical snapshots keep their original permission rules and receipts.
    const purpose=sub.target==='CRM'?'DEALER_SHARE':'BANK_SHARE';
    const grant=await tx.selectFrom('customer_consents as c').innerJoin('consent_templates as t','t.id','c.template_id')
        .select(['c.id','c.bank_id']).where('c.application_id','=',app.id).where('c.purpose','=',purpose)
        .where('c.status','=','GRANTED').where('c.scope_hash','=',content.scopeHash)
        .where('t.active','=',true).where('t.valid_from','<=',new Date()).where('t.valid_to','>',new Date()).executeTakeFirst();
    if(content.schema==='phase1-v3' || !grant || (sub.target==='BANK' && grant.bank_id!==content.scope.bank)) {
        await observe('BLOCKED','Sharing permission withdrawn, expired or no longer valid for this recipient. Completed copies are not recalled.'); return;
    }
    }
    try {
        const endpoint=await tx.selectFrom('integration_endpoints').selectAll().where('id','=',sub.endpoint_id).executeTakeFirst();
        contract=endpointContract(endpoint,sub.target,app.branch_id,content.scope.bank);
        // Old snapshots without this refinement remain frozen; they still pass
        // the strict local endpoint boundary, never gain fabricated approvals.
        const approved=content.scope.destinations?.[sub.target];
        requireValue(!content.scope.destinations || JSON.stringify(approved)===JSON.stringify(contract),'Endpoint version changed.');
    } catch { await observe('BLOCKED','Local destination configuration changed or is invalid. The approved payload was not sent.'); return; }
    try {
        if(sub.payload_schema_version==='allowlist-v2') {
            const binding=content.scope.recipientPolicies?.[sub.target];
            const policy=binding?await tx.selectFrom('recipient_policy_versions').selectAll().where('id','=',binding.id).executeTakeFirst():null;
            requireValue(policy && policy.version===binding.version && policy.sha256===binding.sha256 && policyHash(policySchema.parse(policy.definition))===policy.sha256,'Policy mismatch');
            requireValue(JSON.stringify(payload)===JSON.stringify(projectRecipient(content,policy.definition)),'Projection mismatch');
        }
        requireValue(Array.isArray(payload.documents),'Missing document inventory');
        for(const d of payload.documents) {
            const binding=await tx.selectFrom('outbound_submission_documents as sd').innerJoin('document_lead_matches as m','m.id','sd.confirmed_match_id').innerJoin('document_reviews as r','r.id','sd.approved_review_id')
                .select(['m.status','m.application_id','m.document_version_id','m.superseded_at','r.decision','r.document_version_id as reviewed_version'])
                .where('sd.submission_id','=',sub.id).where('sd.document_version_id','=',d.version).executeTakeFirst();
            requireValue(binding && binding.status==='CONFIRMED' && binding.application_id===app.id && binding.document_version_id===d.version && binding.reviewed_version===d.version && !binding.superseded_at && binding.decision==='APPROVED','Invalid review/match');
            const v=await tx.selectFrom('document_versions').selectAll().where('id','=',d.version).executeTakeFirstOrThrow();
            requireValue(v.scan_status==='CLEAN' && v.sha256===d.sha256,'Unsafe document'); objectRead(v.object_key,d.sha256);
        }
    } catch { await observe('BLOCKED','Exact document, review, recipient policy or payload integrity failed. No sharing was performed.'); return; }
    const n=Number(sub.attempt_count)+1;
    const result=await sendLocalIntake(tx,tenantId,sub,app.simulation_dataset_id,app.scenario_code,n);
    if(result.state==='RETRY_WAIT' && n>=contract.maxAttempts) result.state='EXHAUSTED';
    const next=['RETRY_WAIT','UNKNOWN_RECEIPT'].includes(result.state)?(n<contract.maxAttempts?nextAttemptAt(contract,n):new Date()):null;
    await observe(result.state,result.error||'Local simulator accepted the immutable payload; this is not a bank decision.',result.receipt,true,next);
}
