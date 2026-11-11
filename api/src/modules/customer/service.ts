import { fieldValue,requireField } from '../../shared/validation.js';
import { BadRequestException,ConflictException } from '@nestjs/common';
import {sql} from 'kysely';
import { Actor,Tx,decrypt,encrypt,hash,hmac,insert,requireValue,uuid } from '../../shared/platform.js';
import { PurchaseContext,runPurchaseAction } from '../../shared/purchase-transaction.js';
import { bump,history,invalidate } from '../application/state.js';
import { audit } from '../audit/service.js';
import { money } from '../eligibility/calculation.js';
import { currentDemoCode } from '../simulation/service.js';
import {maskCustomerIdentifier} from './identifier.js';
export async function profile(tx: Tx, customer: string) { return tx.selectFrom('customer_financial_profiles').selectAll().where('customer_id', '=', customer).where('is_current', '=', true).executeTakeFirst(); }
export async function customerProfileIdentity(tx:Tx,customerId:string,branchId:string){
    const c=await tx.selectFrom('customers as c').leftJoin('simulation_customer_profiles as s','s.id','c.simulation_profile_id')
        .select(['c.id','c.full_name','c.code','c.mobile_cipher','c.email_cipher','c.simulation_profile_id',sql<string|null>`coalesce(c.date_of_birth,s.date_of_birth)::text`.as('birth_date')])
        .where('c.id','=',customerId).where('c.branch_id','=',branchId).executeTakeFirstOrThrow();
    const identifiers=c.simulation_profile_id?await tx.selectFrom('simulation_customer_identifiers').select(['identifier_type','sample_value'])
        .where('profile_id','=',c.simulation_profile_id).where('branch_id','=',branchId).where('active','=',true).execute():[];
    const identifier=(type:string)=>{const matches=identifiers.filter(i=>i.identifier_type===type);return matches.length===1?matches[0].sample_value:null;};
    return {id:c.id,name:c.full_name,code:c.code,contact:decrypt(c.mobile_cipher),mobile:identifier('MOBILE'),aadhaarMasked:maskCustomerIdentifier('AADHAAR',identifier('AADHAAR')),panMasked:maskCustomerIdentifier('PAN',identifier('PAN')),email:decrypt(c.email_cipher)||null,dateOfBirth:c.birth_date};
}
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
        const source=await tx.selectFrom('simulation_customer_profiles').selectAll().where('id','=',customer.simulation_profile_id).executeTakeFirstOrThrow();
        await ensureSimulatedProfile(tx,a.tenant,customer,source);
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

export async function ensureSimulatedProfile(tx:Tx,tenantId:string,customer:any,source:any) {
    if (await profile(tx,customer.id)) return;
    await insert(tx, 'customer_financial_profiles', tenantId, { customer_id: customer.id, version: 1, net_income: source.net_income, other_income: source.other_income, total_existing_emi: source.total_existing_emi, other_obligations: source.other_obligations, score: source.score, score_source: 'SIMULATED', observed_at: new Date(), data_source: 'SIMULATED' });
    // This source master supplies employment type, but no address/employer/occupation.
    // Preserve existing related records; missing source fields must remain unknown.
    const employment=await tx.selectFrom('customer_employment').select('id').where('customer_id','=',customer.id).where('is_current','=',true).executeTakeFirst();
    if(!employment && source.employment_type)await insert(tx,'customer_employment',tenantId,{customer_id:customer.id,employment_type:source.employment_type});
}
