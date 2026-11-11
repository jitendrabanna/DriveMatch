import { Actor,Tx,insert } from '../../shared/platform.js';
export function redactedAuditDetails(detail: Record<string, string> = {}) {
    const safe: Record<string,string> = {};
    if (['CRM','BANK'].includes(detail.target)) safe.target=detail.target;
    if (['PROFILE','DEALER_SHARE','BANK_SHARE'].includes(detail.purpose)) safe.purpose=detail.purpose;
    if (detail.authorizationBasis === 'LOCAL_DEMO_STAFF_SUBMISSION') safe.authorizationBasis=detail.authorizationBasis;
    for (const key of ['fromBranch','toBranch'])
        if (/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(detail[key] || '')) safe[key]=detail[key];
    return safe;
}
export async function audit(tx: Tx, a: Actor, action: string, applicationId?: string, detail?: Record<string, string>) { await insert(tx, 'audit_events', a.tenant, { actor_id: a.user, actor_type: 'STAFF', service: 'DriveMatch', action, application_id: applicationId || null, channel: 'DEMO', outcome: 'RECORDED', after_redacted: JSON.stringify(redactedAuditDetails(detail)) }); }
