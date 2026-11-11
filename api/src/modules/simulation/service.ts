import { Tx, hmac, insert, requireValue, uuid } from '../../shared/platform.js';
export function canonicalOrigin() {
    const value=process.env.CANONICAL_ORIGIN || '';
    let url:URL; try { url=new URL(value); } catch { throw new Error('INVALID_LOCAL_ORIGIN'); }
    if (!['http:','https:'].includes(url.protocol) || !['localhost','127.0.0.1','[::1]'].includes(url.hostname) || url.origin!==value)
        throw new Error('ONLY_LOOPBACK_DEMO_ORIGIN_SUPPORTED');
    return value;
}
export function guardEnvironment() { canonicalOrigin(); if (process.env.DM_MODE !== 'DEMO' || process.env.BUSINESS_PROVIDER !== 'LOCAL_SIMULATOR')
    throw new Error('Only explicitly isolated DEMO/LOCAL_SIMULATOR is permitted'); }
export type SimulationCapability='otp'|'identity'|'eligibility'|'offer';
export async function simulationBoundary(tx: Tx, branch: string, dataset: string, capabilities:readonly SimulationCapability[]=['eligibility','offer']) {
    guardEnvironment();
    const s = await tx.selectFrom('simulation_settings as s').innerJoin('simulation_datasets as d', 'd.id', 's.dataset_id').select(['s.dataset_id', 's.outbound_mode', 's.otp_enabled', 's.identity_enabled', 's.eligibility_enabled', 's.offer_enabled', 'd.enabled']).where('s.branch_id', '=', branch).where('s.active', '=', true).executeTakeFirst();
    requireValue(s && s.dataset_id === dataset && s.enabled && s.outbound_mode === 'LOCAL_SIMULATOR', 'The demo dataset is disabled or does not match this workspace. Only the configured local simulation is permitted.');
    // Database profile retrieval has no OTP/identity-simulation dependency. Legacy
    // verification actions must explicitly require their own simulator capability.
    const enabled:Record<SimulationCapability,boolean>={otp:s.otp_enabled,identity:s.identity_enabled,eligibility:s.eligibility_enabled,offer:s.offer_enabled};
    for(const capability of capabilities)requireValue(enabled[capability],`The ${capability} simulator is disabled for this workspace.`);
}

export function currentDemoCode(nonce: string) {
    guardEnvironment();
    return String(parseInt(hmac(nonce).slice(0, 8), 16) % 1000000).padStart(6, '0');
}

export async function loadProfileScenario(tx: Tx, dataset: string, code: string) {
    guardEnvironment();
    const scenario=await tx.selectFrom('simulation_customer_profiles as p')
        .innerJoin('simulation_scenario_behaviors as b', join=>join.onRef('b.profile_id','=','p.id').onRef('b.version','=','p.version'))
        .selectAll('p').select(['b.id as behavior_id','b.missing_fee_bank_id','b.failed_target','b.failure_attempts','b.accepted_timeout_target'])
        .where('p.scenario_code', '=', code).where('p.dataset_id', '=', dataset).executeTakeFirst();
    requireValue(scenario,'The selected scenario has no matching versioned simulator behavior. No fallback is permitted.');
    return scenario;
}

// Local transport adapters share the caller's database transaction. They never make network calls.
export async function findIntakeReceipt(tx: Tx, idempotencyKey: string) {
    guardEnvironment();
    return tx.selectFrom('simulator_receipts').selectAll().where('idempotency_key', '=', idempotencyKey).executeTakeFirst();
}

export async function sendLocalIntake(tx: Tx, tenantId: string, sub: any, dataset: string, code: string, attempt: number) {
    guardEnvironment();
    requireValue(['CRM', 'BANK'].includes(sub.target), 'Unknown local destination.');
    const scenario=await loadProfileScenario(tx,dataset,code);
    if (scenario.failed_target === sub.target && attempt <= scenario.failure_attempts) {
        return {state: 'RETRY_WAIT', error: 'Synthetic transport failure; other destination is unaffected.', receipt: null};
    }
    const receipt = 'SIM-' + sub.target + '-' + uuid().slice(0, 12);
    await insert(tx, 'simulator_receipts', tenantId, {
        submission_id: sub.id, idempotency_key: sub.idempotency_key, payload_hash: sub.payload_hash,
        receipt_reference: receipt, received_at: new Date(), simulation_behavior_id: scenario.behavior_id
    });
    if (scenario.accepted_timeout_target === sub.target && attempt === 1) {
        return {state: 'UNKNOWN_RECEIPT', receipt: null,
            error: 'Simulator accepted the payload but the acknowledgment timed out. Receipt lookup must precede another creation.'};
    }
    return {state: 'SIMULATED_SENT', error: null, receipt};
}
