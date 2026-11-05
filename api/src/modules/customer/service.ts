import { fieldValue,requireField } from '../../shared/validation.js';
import { BadRequestException,ConflictException } from '@nestjs/common';
import { Actor,Tx,encrypt,hash,hmac,insert,requireValue,uuid } from '../../shared/platform.js';
import { PurchaseContext,runPurchaseAction } from '../../shared/purchase-transaction.js';
import { bump,history,invalidate } from '../application/state.js';
import { audit } from '../audit/service.js';
import { money } from '../eligibility/calculation.js';
import { currentDemoCode } from '../simulation/service.js';
export async function profile(tx: Tx, customer: string) { return tx.selectFrom('customer_financial_profiles').selectAll().where('customer_id', '=', customer).where('is_current', '=', true).executeTakeFirst(); }
async function handle(context: PurchaseContext) {
    const { tx, a, id, kind, b, app, customer, scenario, consent } = context;
    if (kind === 'profile-consent') {
        requireValue(typeof b.accept === 'boolean', 'Choose Accept or Decline.');
        const template = await tx.selectFrom('consent_templates').selectAll().where('purpose', '=', 'PROFILE').where('active', '=', true).executeTakeFirstOrThrow();
        await tx.updateTable('customer_consents').set({ status: 'SUPERSEDED' }).where('application_id', '=', id).where('purpose', '=', 'PROFILE').execute();
        await insert(tx, 'customer_consents', a.tenant, { customer_id: customer.id, application_id: id, template_id: template.id, purpose: 'PROFILE', status: b.accept ? 'GRANTED' : 'DECLINED', granted_at: b.accept ? new Date() : null, channel: 'DEMO_CUSTOMER_ROLEPLAY', scope_hash: hash(id + template.notice_version) });
        await audit(tx, a, b.accept ? 'DEMO_PROFILE_ACCEPTED' : 'DEMO_PROFILE_DECLINED', id);
        await bump(tx, a, app);
        return {};
    }
    if (kind === 'challenge') {
        const old = await tx.selectFrom('otp_challenges as o').innerJoin('customer_verifications as v', 'v.id', 'o.verification_id').selectAll('o').where('v.application_id', '=', id).orderBy('o.created_at', 'desc').executeTakeFirst();
        if (old && new Date(old.resend_after) > new Date())
            throw new ConflictException('Please wait until the displayed resend countdown ends.');
        const config = await tx.selectFrom('simulation_settings').selectAll().where('branch_id', '=', a.branch).where('active', '=', true).executeTakeFirstOrThrow();
        if (old)
            await tx.updateTable('otp_challenges').set({ invalidated_at: new Date() }).where('id', '=', old.id).execute();
        const ver = await insert(tx, 'customer_verifications', a.tenant, { customer_id: customer.id, application_id: id, consent_id: consent.id, verification_type: 'CONTACT', provider: 'LOCAL_DEMO', data_source: 'SIMULATED', status: 'PENDING' });
        const nonce = uuid(), code = currentDemoCode(nonce);
        await insert(tx, 'otp_challenges', a.tenant, { verification_id: ver.id, session_id: a.session, purpose: 'CONTACT', destination_masked: scenario.mobile_alias, otp_hmac: hmac(nonce + code), nonce, expires_at: new Date(Date.now() + config.otp_expiry_seconds * 1000), resend_after: new Date(Date.now() + config.otp_cooldown_seconds * 1000), max_attempts: config.otp_max_attempts });
        await bump(tx, a, app);
        return {verificationId:ver.id};
    }
    if (kind === 'code' || kind === 'verify') {
        const ch = await tx.selectFrom('otp_challenges as o').innerJoin('customer_verifications as v', 'v.id', 'o.verification_id').selectAll('o').select('v.consent_id').where('v.application_id', '=', id).orderBy('o.created_at', 'desc').forUpdate('o').executeTakeFirst();
        requireValue(ch && (!b.verificationId || ch.verification_id===b.verificationId) && ch.consent_id === consent.id && ch.session_id === a.session && !ch.invalidated_at && !ch.consumed_at && new Date(ch.expires_at) > new Date() && ch.attempt_count < ch.max_attempts, 'This challenge is expired, used, locked or belongs to another session or permission. Request a new demo code.');
        if (kind === 'code')
            return { code: currentDemoCode(ch.nonce), challengeId: ch.id, expiresAt: ch.expires_at };
        const ok = /^\d{6}$/.test(b.code || '') && hmac(ch.nonce + b.code) === ch.otp_hmac && scenario.expected_verification !== 'FAIL';
        await tx.updateTable('otp_challenges').set({ attempt_count: Number(ch.attempt_count) + 1, consumed_at: ok ? new Date() : null }).where('id', '=', ch.id).execute();
        if (!ok)
            return { error: 'Demo code not accepted. Attempts are recorded; SC02 deliberately fails verification.' };
        await tx.updateTable('customer_verifications').set({ status: 'SIMULATED_VERIFIED', verified_at: new Date() }).where('id', '=', ch.verification_id).execute();
        await history(tx, a, app, 'VERIFIED', 'Contact verified in customer role-play; identity remains separate.');
        return {};
    }
    if (kind === 'retrieve') {
        const verified = await tx.selectFrom('customer_verifications').select(['id', 'status']).where('application_id', '=', id).where('consent_id', '=', consent.id).where('verification_type', '=', 'CONTACT').orderBy('created_at', 'desc').executeTakeFirst();
        requireValue(verified?.status === 'SIMULATED_VERIFIED', 'Complete the current contact challenge before running the separate identity simulation.');
        await insert(tx, 'customer_verifications', a.tenant, { customer_id: customer.id, application_id: id, consent_id: consent.id, verification_type: 'IDENTITY', provider: 'LOCAL_FIXTURE', data_source: 'SIMULATED', status: 'SIMULATED_VERIFIED', verified_at: new Date() });
        if (!await profile(tx, customer.id)) {
            // Purchase scenario controls outcomes; customer provenance controls the retrieved profile.
            const source=await tx.selectFrom('simulation_customer_profiles').selectAll().where('id','=',customer.simulation_profile_id).executeTakeFirstOrThrow();
            await insert(tx, 'customer_financial_profiles', a.tenant, { customer_id: customer.id, version: 1, net_income: source.net_income, other_income: source.other_income, total_existing_emi: source.total_existing_emi, other_obligations: source.other_obligations, score: source.score, score_source: 'SIMULATED', observed_at: new Date(), data_source: 'SIMULATED' });
            await insert(tx, 'customer_addresses', a.tenant, { customer_id: customer.id, address_type: 'HOME', address_cipher: encrypt('Fictional demonstration residence'), city: 'Demo City', state: 'Demo State', country: 'IN' });
            await insert(tx, 'customer_employment', a.tenant, { customer_id: customer.id, employment_type: source.employment_type, employer: 'Fictional Employer', occupation: 'Demo professional' });
        }
        await history(tx, a, app, 'PROFILE_READY', 'Separate identity simulation and fictional profile retrieval complete.');
        return {};
    }
    if (kind === 'profile') {
        const prior = await profile(tx, customer.id);
        requireValue(prior, 'Retrieve the synthetic profile first.');
        requireField(typeof b.reason === 'string' && b.reason.trim().length >= 5 && b.reason.length <= 300, 'reason', 'Give a correction reason of 5–300 characters.');
        const fields: any = {};
        for (const key of ['net_income', 'other_income', 'total_existing_emi', 'other_obligations'])
            fields[key] = b[key] === '' ? null : fieldValue(key, () => money(b[key])).toFixed(2);
        requireField(fields.net_income !== null, 'net_income', 'Net income is required; unknown is not zero.');
        for (const key of ['address', 'city', 'state', 'employer', 'occupation'])
            requireField(typeof b[key] === 'string' && b[key].trim().length > 0 && b[key].length <= 200, key, 'Complete address and employment fields (maximum 200 characters).');
        requireValue(['SALARIED', 'SELF_EMPLOYED'].includes(b.employment_type), 'Select an employment type.');
        await tx.updateTable('customer_financial_profiles').set({ is_current: false }).where('id', '=', prior.id).execute();
        await insert(tx, 'customer_financial_profiles', a.tenant, { customer_id: customer.id, version: prior.version + 1, ...fields, score: prior.score, score_source: prior.score_source, observed_at: prior.observed_at, data_source: 'DECLARED_DEMO', correction_reason: b.reason });
        await tx.updateTable('customer_addresses').set({ is_current: false }).where('customer_id', '=', customer.id).execute();
        await insert(tx, 'customer_addresses', a.tenant, { customer_id: customer.id, address_type: 'HOME', address_cipher: encrypt(b.address), city: b.city, state: b.state, country: 'IN' });
        await tx.updateTable('customer_employment').set({ is_current: false }).where('customer_id', '=', customer.id).execute();
        await insert(tx, 'customer_employment', a.tenant, { customer_id: customer.id, employment_type: b.employment_type, employer: b.employer, occupation: b.occupation });
        await invalidate(tx, a, app);
        await bump(tx, a, app, { step: 0 });
        await audit(tx, a, 'PROFILE_VERSION_SAVED', id);
        return {};
    }
    throw new BadRequestException('Unknown customer action.');
}
export function execute(a: Actor, id: string, kind: string, b: any) { return runPurchaseAction(a, id, kind, b, handle); }
