import { customerName } from '../simulation/customer-name.js';
import { Actor,insert,requireValue,tenant } from '../../shared/platform.js';
import { PurchaseContext,runPurchaseAction } from '../../shared/purchase-transaction.js';
import { current,history,invalidate } from '../application/state.js';
import { profile } from '../customer/service.js';
import { quoteTotal } from '../eligibility/calculation.js';
import { permission } from '../identity/authorization.js';
export async function masters(a: Actor) { return tenant(a.tenant, async (tx) => { await permission(tx, a, 'purchase.read'); return { scenarios: await tx.selectFrom('simulation_customer_profiles as sp').innerJoin('simulation_settings as ss','ss.dataset_id','sp.dataset_id').innerJoin('simulation_datasets as sd','sd.id','sp.dataset_id').select(['sp.id','sp.scenario_code','sp.full_name','sp.mobile_alias','sp.reason']).where('ss.branch_id','=',a.branch).where('ss.active','=',true).where('sd.enabled','=',true).orderBy('sp.scenario_code').execute().then(rows => rows.map(row => ({ ...row, full_name: customerName(row.full_name) }))), customers: await tx.selectFrom('customers').select(['id', 'full_name', 'code']).where('branch_id', '=', a.branch).execute(), prices: await tx.selectFrom('vehicle_prices as p').innerJoin('vehicle_variants as v', 'v.id', 'p.variant_id').innerJoin('vehicle_models as m', 'm.id', 'v.model_id').innerJoin('vehicle_brands as b', 'b.id', 'm.brand_id').innerJoin('dealer_brand_mappings as bm', 'bm.brand_id', 'b.id').select(['p.id', 'p.variant_id', 'p.colour', 'p.version', 'p.ex_showroom', 'p.registration', 'p.insurance', 'p.accessories', 'p.other_charges', 'p.discount', 'p.source', 'p.valid_to', 'v.name as variant', 'm.name as model', 'b.name as brand']).where('p.branch_id', '=', a.branch).where('bm.branch_id', '=', a.branch).where('bm.active', '=', true).where('p.active', '=', true).where('v.active', '=', true).where('m.active', '=', true).where('b.active', '=', true).orderBy('b.name').orderBy('m.name').orderBy('v.name').orderBy('p.version','desc').orderBy('p.id').execute(), banks: await tx.selectFrom('dealer_bank_participations as p').innerJoin('banks as b', 'b.id', 'p.bank_id').select(['b.id', 'b.name']).where('p.branch_id', '=', a.branch).where('p.enabled', '=', true).execute(), notices: await tx.selectFrom('consent_templates').select(['purpose', 'notice_text', 'notice_version']).where('active', '=', true).execute() }; }); }
async function saveQuote(context: PurchaseContext) {
    const { tx, a, id, kind, b, app, customer, scenario, consent } = context;
    requireValue(await profile(tx, customer.id), 'Complete the profile first.');
    const p = await tx.selectFrom('vehicle_prices as p').innerJoin('vehicle_variants as v', 'v.id', 'p.variant_id').innerJoin('vehicle_models as m', 'm.id', 'v.model_id').innerJoin('vehicle_brands as brand', 'brand.id', 'm.brand_id').innerJoin('dealer_brand_mappings as bm', 'bm.brand_id', 'm.brand_id').selectAll('p').where('p.id', '=', b.priceId).where('p.branch_id', '=', a.branch).where('bm.branch_id', '=', a.branch).where('bm.active', '=', true).where('v.active', '=', true).where('m.active', '=', true).where('brand.active', '=', true).where('p.active', '=', true).executeTakeFirst();
    requireValue(p && new Date(p.valid_from) <= new Date() && new Date(p.valid_to) > new Date(), 'This price is expired, inactive or unavailable in your branch.');
    const prior = await current(tx, 'application_vehicle_quotes', id);
    await tx.updateTable('application_vehicle_quotes').set({ is_current: false }).where('application_id', '=', id).execute();
    const fields: any = {};
    for (const key of ['ex_showroom', 'registration', 'insurance', 'accessories', 'other_charges', 'discount'])
        fields[key] = p[key];
    await insert(tx, 'application_vehicle_quotes', a.tenant, { application_id: id, price_id: p.id, version: (prior?.version || 0) + 1, colour: p.colour, ...fields, on_road_total: quoteTotal(fields), quoted_at: new Date(), valid_until: new Date(Math.min(new Date(p.valid_to).getTime(), Date.now() + 86400000)) });
    await invalidate(tx, a, app);
    await history(tx, a, app, 'QUOTED', 'A versioned synthetic vehicle quotation was saved.');
    await tx.updateTable('finance_applications').set({ step: 2 }).where('id', '=', id).execute();
    return {};
}
export function quote(a: Actor, id: string, b: any) { return runPurchaseAction(a, id, 'quote', b, saveQuote); }
