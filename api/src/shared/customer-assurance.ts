import { Tx } from './platform.js';

// Assurance belongs to this purchase and its current profile permission, even
// when the customer has a profile from an earlier purchase.
export async function hasCurrentCustomerAssurance(tx: Tx, applicationId: string, consentId: string | undefined) {
    if (!consentId) return false;
    for (const type of ['CONTACT', 'IDENTITY']) {
        const latest = await tx.selectFrom('customer_verifications').select('status')
            .where('application_id', '=', applicationId).where('consent_id', '=', consentId)
            .where('verification_type', '=', type).orderBy('created_at', 'desc').executeTakeFirst();
        if (latest?.status !== 'SIMULATED_VERIFIED') return false;
    }
    return true;
}
