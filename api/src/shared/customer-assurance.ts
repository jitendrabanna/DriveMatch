import { Tx } from './platform.js';
import { guardEnvironment } from '../modules/simulation/service.js';

// A server-created simulated lookup can satisfy demo onboarding. It does not
// assert identity verification or customer consent. Legacy assurance remains purchase-specific.
export async function hasCurrentCustomerAssurance(tx: Tx, applicationId: string, consentId: string | undefined) {
    // Neither a local lookup nor historical simulated verification is live KYC.
    guardEnvironment();
    const lookup = await tx.selectFrom('application_customer_lookups as l')
        .innerJoin('finance_applications as a','a.id','l.application_id')
        .innerJoin('customers as c','c.id','a.customer_id')
        .innerJoin('simulation_customer_identifiers as i','i.id','l.identifier_id')
        .innerJoin('simulation_customer_profiles as p','p.id','l.profile_id')
        .select('l.id').where('l.application_id','=',applicationId).where('a.mode','=','DEMO')
        .where('a.withdrawn_at','is',null).where('i.active','=',true)
        .whereRef('l.customer_id','=','a.customer_id').whereRef('l.branch_id','=','a.branch_id')
        .whereRef('l.profile_id','=','c.simulation_profile_id').whereRef('l.source_version','=','p.version')
        .whereRef('p.dataset_id','=','a.simulation_dataset_id').executeTakeFirst();
    if (lookup) {
        const refusal = await tx.selectFrom('customer_consents').select('status').where('application_id','=',applicationId)
            .where('purpose','=','PROFILE').orderBy('created_at','desc').executeTakeFirst();
        return !refusal || !['DECLINED','WITHDRAWN'].includes(refusal.status);
    }
    if (!consentId) return false;
    for (const type of ['CONTACT', 'IDENTITY']) {
        const latest = await tx.selectFrom('customer_verifications').select('status')
            .where('application_id', '=', applicationId).where('consent_id', '=', consentId)
            .where('verification_type', '=', type).orderBy('created_at', 'desc').executeTakeFirst();
        if (latest?.status !== 'SIMULATED_VERIFIED') return false;
    }
    return true;
}
