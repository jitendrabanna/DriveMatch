import { application } from '../modules/application/state.js';
import { permission } from '../modules/identity/authorization.js';
import { simulationBoundary, loadProfileScenario, type SimulationCapability } from '../modules/simulation/service.js';
import { Actor,Tx,requireValue,tenant } from './platform.js';
import { hasCurrentCustomerAssurance } from './customer-assurance.js';
export type PurchaseContext = {
    tx: Tx;
    a: Actor;
    id: string;
    kind: string;
    b: any;
    app: any;
    customer: any;
    scenario: any;
    consent: any;
};
export async function runPurchaseAction(a: Actor, id: string, kind: string, b: any, handler: (context: PurchaseContext) => Promise<any>) {
    return tenant(a.tenant, async (tx) => {
        await permission(tx, a, 'purchase.write');
        // Exact quote/evaluate/select retries may return persisted results without mutation.
        // Those handlers check the version immediately before any new write.
        const app = await application(tx, a, id, true, ['quote', 'evaluate', 'select'].includes(kind) ? undefined : b.version);
        // Serialize profile versions across two applications belonging to the same customer.
        const customer = await tx.selectFrom('customers').selectAll().where('id', '=', app.customer_id).forUpdate().executeTakeFirstOrThrow();
        const capabilities:SimulationCapability[]= ['challenge','code','verify'].includes(kind)?['otp']:kind==='retrieve'?['otp','identity']:['evaluate','select'].includes(kind)?['eligibility','offer']:[];
        await simulationBoundary(tx, a.branch, app.simulation_dataset_id,capabilities);
        const scenario = await loadProfileScenario(tx, app.simulation_dataset_id, app.scenario_code);
        const consent = kind === 'profile-consent' ? null : await tx.selectFrom('customer_consents').selectAll().where('application_id', '=', id).where('purpose', '=', 'PROFILE').where('status', '=', 'GRANTED').executeTakeFirst();
        const needsProfile = ['profile', 'quote', 'evaluate', 'select'].includes(kind);
        if (kind !== 'profile-consent' && !needsProfile)
            requireValue(consent, 'Customer must accept the profile-retrieval notice first.');
        if (needsProfile)
            requireValue(await hasCurrentCustomerAssurance(tx, id, consent?.id), 'Retrieve the customer from the simulated database in the Customer step before continuing.');
        return handler({ tx, a, id, kind, b, app, customer, scenario, consent });
    });
}
