import { application } from '../modules/application/state.js';
import { permission } from '../modules/identity/authorization.js';
import { simulationBoundary, loadProfileScenario } from '../modules/simulation/service.js';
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
        // Exact evaluate/select retries may return persisted results without mutation.
        // Those handlers check the version immediately before any new write.
        const app = await application(tx, a, id, true, ['evaluate', 'select'].includes(kind) ? undefined : b.version);
        // Serialize profile versions across two applications belonging to the same customer.
        const customer = await tx.selectFrom('customers').selectAll().where('id', '=', app.customer_id).forUpdate().executeTakeFirstOrThrow();
        await simulationBoundary(tx, a.branch, app.simulation_dataset_id);
        const scenario = await loadProfileScenario(tx, app.simulation_dataset_id, app.scenario_code);
        const consent = kind === 'profile-consent' ? null : await tx.selectFrom('customer_consents').selectAll().where('application_id', '=', id).where('purpose', '=', 'PROFILE').where('status', '=', 'GRANTED').executeTakeFirst();
        if (kind !== 'profile-consent')
            requireValue(consent, 'Customer must accept the profile-retrieval notice first.');
        if (['profile', 'quote', 'evaluate', 'select'].includes(kind))
            requireValue(await hasCurrentCustomerAssurance(tx, id, consent?.id), 'Complete this purchase’s current contact challenge and separate identity simulation before continuing.');
        return handler({ tx, a, id, kind, b, app, customer, scenario, consent });
    });
}
