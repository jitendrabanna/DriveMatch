import {reviewPresentation} from '../outbound/presentation.js';
import {attachmentState} from '../document/attachment.js';
import { hasCurrentCustomerAssurance } from '../../shared/customer-assurance.js';
import { sampleSourceIssue } from '../../shared/document-samples.js';
import { customerName } from '../simulation/customer-name.js';
import { BadRequestException } from '@nestjs/common';
import { sql } from 'kysely';
import { Actor,decrypt,encrypt,hash,insert,privateRead,requireValue,tenant,uuid } from '../../shared/platform.js';
import { PurchaseContext,runPurchaseAction } from '../../shared/purchase-transaction.js';
import { application,assertVersion,current,history,invalidate } from '../application/state.js';
import { audit } from '../audit/service.js';
import { quote } from '../catalogue/service.js';
import { savedVehicle } from '../catalogue/vehicle-view.js';
import * as customerActions from '../customer/service.js';
import { profile } from '../customer/service.js';
import { evaluate } from '../eligibility/service.js';
import { permission } from '../identity/authorization.js';
import { simulationBoundary,loadProfileScenario } from '../simulation/service.js';
export async function createDraft(a: Actor, b: any) { return tenant(a.tenant, async (tx) => { await permission(tx, a, 'purchase.write'); requireValue(typeof b.key === 'string' && /^[a-zA-Z0-9-]{8,80}$/.test(b.key), 'Provide a stable draft operation key.'); const payloadHash = hash(JSON.stringify({ scenario: b.scenarioId, customer: b.customerId || null })); await sql `select pg_advisory_xact_lock(hashtextextended(${a.tenant + a.user + b.key},0))`.execute(tx); const existing = await tx.selectFrom('finance_applications').selectAll().where('salesperson_id', '=', a.user).where('draft_operation_key', '=', b.key).executeTakeFirst(); if (existing) {
    requireValue(existing.draft_payload_hash === payloadHash, 'This request key already belongs to different draft inputs.');
    return { id: existing.id };
} const scenario = await tx.selectFrom('simulation_customer_profiles').selectAll().where('id', '=', b.scenarioId).executeTakeFirst(); requireValue(scenario, 'Select a supplied fictional scenario.'); await simulationBoundary(tx, a.branch, scenario.dataset_id); await loadProfileScenario(tx,scenario.dataset_id,scenario.scenario_code); let c; if (b.customerId) {
    c = await tx.selectFrom('customers').selectAll().where('id', '=', b.customerId).where('branch_id', '=', a.branch).executeTakeFirst();
    requireValue(c, 'Select an existing customer in this branch.');
}
else
    c = await insert(tx, 'customers', a.tenant, { branch_id: a.branch, code: 'C-' + uuid().slice(0, 8), full_name: customerName(scenario.full_name), mobile_cipher: encrypt(scenario.mobile_alias), mobile_lookup: hash(scenario.mobile_alias), simulation_profile_id: scenario.id }); const app = await insert(tx, 'finance_applications', a.tenant, { draft_reference: 'DRAFT-' + uuid().slice(0, 8).toUpperCase(), draft_operation_key: b.key, draft_payload_hash: payloadHash, customer_id: c.id, branch_id: a.branch, salesperson_id: a.user, simulation_dataset_id: scenario.dataset_id, scenario_code: scenario.scenario_code }); await history(tx, a, app, 'DRAFT', 'Purchase saved with explicit fictional scenario.'); await audit(tx, a, 'PURCHASE_CREATED', app.id); return { id: app.id }; }); }
export async function details(a: Actor, id: string) {
    return tenant(a.tenant, async (tx) => {
        await permission(tx, a, 'purchase.read');
        const app = await application(tx, a, id);
        const c = await tx.selectFrom('customers').selectAll().where('id', '=', app.customer_id).executeTakeFirstOrThrow();
        const checks = await tx.selectFrom('eligibility_checks').selectAll().where('application_id', '=', id).orderBy('created_at', 'desc').execute();
        const results = checks[0] ? await tx.selectFrom('eligibility_bank_results as r').innerJoin('banks as b', 'b.id', 'r.bank_id').selectAll('r').select('b.name as bank_name').where('r.check_id', '=', checks[0].id).orderBy('b.code').execute() : [];
        const requirements = await tx.selectFrom('application_document_requirements as r').innerJoin('document_types as t', 't.id', 'r.document_type_id').selectAll('r').select(['t.name', 't.code', 't.recipient']).where('r.application_id', '=', id).where('r.is_current', '=', true).orderBy('t.code').execute();
        // Concurrent transactions can start in the opposite order to their
        // version allocation. Timestamps must not choose an obsolete original.
        const quote = await current(tx, 'application_vehicle_quotes', id);
        const savedCar = await savedVehicle(tx,a,quote?.price_id);
        const docs: any[] = await tx.selectFrom('documents as d').innerJoin('document_versions as v', 'v.document_id', 'd.id').innerJoin('document_types as t', 't.id', 'd.document_type_id').select(['d.id as document_id', 'd.document_type_id', 't.name', 't.code', 'v.id', 'v.version', 'v.file_name', 'v.mime_type', 'v.sha256', 'v.scan_status', 'v.uploaded_at','v.byte_count','v.page_count']).where('d.application_id', '=', id).orderBy('d.created_at', 'desc').orderBy('d.id').orderBy('v.version', 'desc').execute();
        if (docs.length) await permission(tx,a,'document.read');
        for (const doc of docs) {
            doc.sourceIssue = doc.code !== 'GENERAL' && doc.scan_status === 'CLEAN' ? await sampleSourceIssue(tx,doc.sha256,id,doc.document_type_id,doc.name,quote?.id) : null;
            doc.reviewHistory = await tx.selectFrom('document_reviews as r').innerJoin('users as u','u.id','r.assigned_user_id').select(['r.id','r.decision','r.completed_at','r.notes','r.assigned_user_id','u.full_name as reviewer']).where('r.document_version_id','=',doc.id).orderBy('r.created_at','desc').execute();
            doc.review = doc.reviewHistory[0];
            doc.extraction = await tx.selectFrom('ocr_jobs').select(['id','engine','engine_version','status','input_sha256','fixture_id','completed_at']).where('document_version_id','=',doc.id).orderBy('created_at','desc').executeTakeFirst();
            doc.reviewedFields = doc.review ? await tx.selectFrom('document_review_fields').select(['field_code', 'corrected_cipher']).where('review_id', '=', doc.review.id).execute().then(rows => rows.map(r => ({ field: r.field_code, value: decrypt(r.corrected_cipher) }))) : [];
            doc.match = await tx.selectFrom('document_lead_matches').select(['status', 'application_id', 'requirement_id']).where('document_version_id', '=', doc.id).where('application_id', '=', id).where('superseded_at', 'is', null).executeTakeFirst();
            doc.fields = await tx.selectFrom('ocr_extracted_fields as f').innerJoin('ocr_jobs as j', 'j.id', 'f.job_id').select(['f.field_code', 'f.original_cipher', 'f.confidence', 'f.bounding_box', 'f.page', 'j.engine']).where('j.document_version_id', '=', doc.id).execute();
            doc.fields = doc.fields.map((f: any) => ({ ...f, value: decrypt(f.original_cipher), original_cipher: undefined }));
            doc.scan = await tx.selectFrom('document_scan_runs').select(['engine_version', 'signature_version', 'verdict', 'reason', 'scanned_at']).where('document_version_id', '=', doc.id).orderBy('created_at', 'desc').executeTakeFirst();
        }
        const event = await tx.selectFrom('outbound_events').selectAll().where('application_id', '=', id).executeTakeFirst();
        const deliveries: any[] = event ? await tx.selectFrom('outbound_submissions').select(['id', 'target', 'state', 'attempt_count', 'next_retry_at', 'receipt_reference', 'last_error', 'payload_hash','last_attempt_at']).where('event_id', '=', event.id).execute() : [];
        for (const d of deliveries) {
            const receipt=await tx.selectFrom('simulator_receipts').select(['received_at','acceptance_state']).where('submission_id','=',d.id).where('payload_hash','=',d.payload_hash).executeTakeFirst();
            d.received_at=receipt?.received_at||null;
            d.receipt_confirmed=!!receipt&&receipt.acceptance_state==='ACCEPTED';
            d.attempts = await tx.selectFrom('outbound_delivery_attempts').select(['attempt_number', 'transport_outcome', 'redacted_message', 'completed_at', 'sender_reference']).where('submission_id', '=', d.id).orderBy('attempt_number').execute();
        }
        const frozen = await tx.selectFrom('application_submission_snapshots').select(['id', 'version', 'sha256', 'schema_version', 'frozen_at', 'object_key']).where('application_id', '=', id).executeTakeFirst();
        let snapshot = null, snapshotProblem:string|null=null;
        if (frozen) { try {
            const content = privateRead(frozen.object_key, frozen.sha256);
            requireValue(content.scope.application === id && content.reference === app.dm_reference, 'Saved snapshot binding does not match this purchase.');
            const { object_key, ...metadata } = frozen;
            const vehicle={...content.vehicle};delete vehicle.artwork;
            vehicle.image_path=content.vehicle?.artwork?`/api/v1/applications/${id}/snapshot-vehicle`:null;
            snapshot = { ...metadata, summary: { reference: content.reference, customer: { code: content.customer.code, name: content.customer.name }, vehicle, loan: content.loan, selectedBank: content.selectedBank }, documents: content.documents };
        } catch {snapshotProblem='Frozen evidence is unavailable or failed integrity validation. The submission remains saved. Ask the demo owner to restore the exact evidence; do not submit a replacement.';} }
        const verifications = await tx.selectFrom('customer_verifications').select(['id', 'verification_type', 'status', 'reason']).where('application_id', '=', id).orderBy('created_at', 'desc').execute();
        const challenge = verifications.length ? await tx.selectFrom('otp_challenges as o').innerJoin('customer_verifications as v', 'v.id', 'o.verification_id').select(['o.id', 'o.expires_at', 'o.resend_after', 'o.attempt_count', 'o.max_attempts', 'o.consumed_at', 'o.invalidated_at', 'o.session_id', 'v.consent_id']).where('v.application_id', '=', id).orderBy('o.created_at', 'desc').executeTakeFirst() : null;
        const consents = await tx.selectFrom('customer_consents').select(['id', 'purpose', 'status', 'scope_hash', 'granted_at', 'withdrawn_at']).where('application_id', '=', id).orderBy('created_at', 'desc').execute();
        const customerReady = await hasCurrentCustomerAssurance(tx,id,consents.find(c=>c.purpose==='PROFILE'&&c.status==='GRANTED')?.id);
        const customerLookup = await tx.selectFrom('application_customer_lookups').select(['source','source_version','retrieved_at']).where('application_id','=',id).executeTakeFirst();
        const savedSelection=await tx.selectFrom('customer_draft_commits as s').innerJoin('simulation_customer_identifiers as i','i.id','s.identifier_id').select(['i.sample_value as identifier','s.profile_id as sourceProfileId','s.financial_profile_id as financialProfileId','s.saved_at']).where('s.application_id','=',id).orderBy('s.saved_at','desc').executeTakeFirst()
            || await tx.selectFrom('application_customer_lookups as s').innerJoin('simulation_customer_identifiers as i','i.id','s.identifier_id').select(['i.sample_value as identifier','s.profile_id as sourceProfileId','s.retrieved_at as saved_at']).where('s.application_id','=',id).executeTakeFirst();
        const { session_id, consent_id, ...publicChallenge } = challenge || {};
        const reviewDisplay=app.last_submitted_at?null:await reviewPresentation(tx,a,app,quote);
        return { app, reviewRevision:reviewDisplay?.revision,reviewPresentation:reviewDisplay?.presentation,customerReady, savedSelection: savedSelection || null, customerLookup: customerLookup ? {...customerLookup,status:customerReady?'SIMULATED_PROFILE_RETRIEVED':'RETRIEVAL_UNAVAILABLE'} : null, customer: await customerActions.customerProfileIdentity(tx,c.id,a.branch), financialProfile: await profile(tx, c.id), profileHistory: await tx.selectFrom('customer_financial_profiles').select(['version', 'data_source', 'correction_reason', 'captured_at']).where('customer_id', '=', c.id).orderBy('version', 'desc').execute(), address: await tx.selectFrom('customer_addresses').select(['city', 'state', 'postal_code', 'country', 'address_cipher']).where('customer_id', '=', c.id).where('is_current', '=', true).executeTakeFirst().then(x => x ? { city: x.city, state: x.state, postal_code: x.postal_code, country: x.country, address: decrypt(x.address_cipher)||null } : null), employment: await tx.selectFrom('customer_employment').select(['employment_type', 'employer', 'occupation', 'city', sql<string|null>`start_date::text`.as('start_date')]).where('customer_id', '=', c.id).where('is_current', '=', true).executeTakeFirst(), quote, savedVehicle: savedCar, selection: await current(tx, 'application_offer_selections', id), check: checks[0], results, requirements, attachment:await attachmentState(tx,id), documents: docs, verifications, challenge: challenge ? { ...publicChallenge, sessionAvailable: session_id === a.session, permissionCurrent: consents.some(v => v.id === consent_id && v.status === 'GRANTED') } : null, consents, deliveries, timeline: await tx.selectFrom('application_status_history').select(['to_status', 'reason', 'changed_at']).where('application_id', '=', id).orderBy('changed_at').execute(), snapshot, snapshotProblem };
    });
}
export async function list(a: Actor, q: string, status: string, page: number) { return tenant(a.tenant, async (tx) => { await permission(tx, a, 'purchase.read'); let query = tx.selectFrom('finance_applications as f').innerJoin('customers as c', 'c.id', 'f.customer_id').select(['f.id', 'f.draft_reference', 'f.dm_reference', 'f.status', 'f.created_at', 'f.updated_at', 'f.scenario_code', 'f.step', 'c.full_name']).where('f.branch_id', '=', a.branch); if (q)
    query = query.where(eb => eb.or([eb('f.draft_reference', 'ilike', `%${q.slice(0, 80)}%`), eb('f.dm_reference', 'ilike', `%${q.slice(0, 80)}%`), eb('c.full_name', 'ilike', `%${q.slice(0, 80)}%`)])); if (status)
    query = query.where('f.status', '=', status); const rows = await query.orderBy('f.updated_at', 'desc').limit(11).offset(Math.max(0, page) * 10).execute(); const counts = await tx.selectFrom('finance_applications').select(['status', sql<string> `count(*)`.as('count')]).where('branch_id', '=', a.branch).groupBy('status').execute(); return { rows: rows.slice(0, 10), hasMore: rows.length > 10, counts }; }); }
async function selectWithinTransaction(context: PurchaseContext) {
    const { tx, a, id, kind, b, app, customer, scenario, consent } = context;
    const existing = await current(tx, 'application_offer_selections', id);
    const r = await tx.selectFrom('eligibility_bank_results as r').innerJoin('eligibility_checks as c', 'c.id', 'r.check_id').selectAll('r').select(['c.status as check_status', 'c.application_id', 'c.financial_profile_id', 'c.vehicle_quote_id', 'c.input_hash', 'c.expires_at as check_expiry']).where('r.id', '=', b.resultId).executeTakeFirst();
    requireValue(r && r.application_id === id && r.check_status === 'CURRENT' && r.financial_profile_id === (await profile(tx, customer.id))?.id && r.vehicle_quote_id === (await current(tx, 'application_vehicle_quotes', id))?.id && r.outcome === 'INDICATIVE_MATCH' && r.cash_outflow !== null && new Date(r.valid_until) > new Date(), 'This offer is unavailable or stale. Update the comparison first.');
    requireValue(new Date(r.check_expiry) > new Date() && r.input_hash === hash(JSON.stringify({ quote: r.vehicle_quote_id, profile: r.financial_profile_id, principal: app.requested_loan, downPayment: app.down_payment, tenure: app.tenure })) && r.loan_amount === app.requested_loan && r.tenure === app.tenure, 'This comparison no longer matches the current finance details or has expired. Wait for updated offers before selecting.');
    const liveOffer = await tx.selectFrom('bank_offer_scopes as s').innerJoin('bank_offers as o', 'o.id', 's.offer_id').innerJoin('dealer_bank_participations as p', 'p.id', 's.participation_id').innerJoin('banks as b', 'b.id', 'o.bank_id').select(['s.available', 'o.active', 'o.valid_from', 'o.valid_to', 'p.enabled', 'p.valid_from as participation_start', 'p.valid_to as participation_expiry', 'b.active as bank_active']).where('s.id', '=', r.offer_scope_id).executeTakeFirst();
    requireValue(liveOffer?.available && liveOffer.active && liveOffer.enabled && liveOffer.bank_active && new Date(liveOffer.valid_from) <= new Date() && new Date(liveOffer.participation_start) <= new Date() && new Date(liveOffer.valid_to) > new Date() && new Date(liveOffer.participation_expiry) > new Date(), 'This participating offer has been disabled or expired. Update the comparison.');
    if (existing?.result_id === b.resultId)
        return { reference: app.dm_reference };
    assertVersion(app, b.version);
    await invalidate(tx, a, app, false);
    // Retire only the active choice. Earlier choices keep their original
    // replacement timestamp, including choices retired by comparison refresh.
    await tx.updateTable('application_offer_selections').set({ is_current: false, superseded_at: new Date() }).where('application_id', '=', id).where('is_current', '=', true).execute();
    await insert(tx, 'application_offer_selections', a.tenant, { application_id: id, result_id: r.id, selected_by: a.user, selected_at: new Date() });
    let ref = app.dm_reference;
    if (!ref) {
        const seq = await sql<any> `select nextval('dm_reference_sequence') as n`.execute(tx);
        ref = `DM-${new Date().getUTCFullYear()}-${String(seq.rows[0].n).padStart(6, '0')}`;
    }
    await tx.updateTable('application_document_requirements').set({ is_current: false }).where('application_id', '=', id).execute();
    const rules = await tx.selectFrom('document_checklist_rules').selectAll().where('active', '=', true).where(eb => eb.or([eb('bank_id', 'is', null), eb('bank_id', '=', r.bank_id)])).execute();
    for (const rule of rules)
        await insert(tx, 'application_document_requirements', a.tenant, { application_id: id, document_type_id: rule.document_type_id, source_rule_id: rule.id, revision: app.row_version, minimum_count: rule.min_count, mandatory: rule.mandatory, generated_at: new Date() });
    await history(tx, a, app, 'LEAD_CREATED', app.dm_reference
        ? 'Offer explicitly confirmed; existing permanent reference retained. Nothing has been dispatched.'
        : 'Offer explicitly selected; permanent reference created. Nothing has been dispatched.');
    await tx.updateTable('finance_applications').set({ dm_reference: ref, lead_created_at: app.lead_created_at || new Date(), step: 3 }).where('id', '=', id).execute();
    return { reference: ref };
}
export function select(a: Actor, id: string, b: any) { return runPurchaseAction(a, id, 'select', b, selectWithinTransaction); }
export function action(a: Actor, id: string, kind: string, b: any) {
    if (['profile-consent', 'challenge', 'code', 'verify', 'retrieve', 'profile'].includes(kind))
        return customerActions.execute(a, id, kind, b);
    if (kind === 'quote')
        return quote(a, id, b);
    if (kind === 'evaluate')
        return evaluate(a, id, b);
    if (kind === 'select')
        return select(a, id, b);
    throw new BadRequestException('Unknown workflow action.');
}
