import { customerName } from '../simulation/customer-name.js';
import { Actor,insert,requireValue,tenant } from '../../shared/platform.js';
import { PurchaseContext,runPurchaseAction } from '../../shared/purchase-transaction.js';
import { assertVersion,current,history,invalidate } from '../application/state.js';
import { profile } from '../customer/service.js';
import { quoteTotal } from '../eligibility/calculation.js';
import { permission } from '../identity/authorization.js';
import {quotationValues,sameCurrentQuote,quotationExpiry} from './quotation-values.js';
import {priceFingerprint,previewProof,checkPreviewProof} from './preview-proof.js';
export async function masters(a: Actor) { return tenant(a.tenant, async (tx) => { await permission(tx, a, 'purchase.read'); const samples = await tx.selectFrom('simulation_customer_identifiers as i').innerJoin('simulation_customer_profiles as p','p.id','i.profile_id').innerJoin('simulation_datasets as d','d.id','p.dataset_id').innerJoin('simulation_settings as s','s.dataset_id','d.id').select(['i.profile_id','i.identifier_type','i.sample_value','p.full_name','p.scenario_code']).where('i.branch_id','=',a.branch).where('s.branch_id','=',a.branch).where('i.active','=',true).where('s.active','=',true).where('d.enabled','=',true).orderBy('p.scenario_code').execute();
const examples:Record<string,any>={};for(const row of samples){examples[row.profile_id]||={name:customerName(row.full_name)};examples[row.profile_id][row.identifier_type.toLowerCase()]=row.sample_value;}
return { lookupExamples:Object.values(examples), scenarios: await tx.selectFrom('simulation_customer_profiles as sp').innerJoin('simulation_settings as ss','ss.dataset_id','sp.dataset_id').innerJoin('simulation_datasets as sd','sd.id','sp.dataset_id').select(['sp.id','sp.scenario_code','sp.full_name','sp.mobile_alias','sp.reason']).where('ss.branch_id','=',a.branch).where('ss.active','=',true).where('sd.enabled','=',true).orderBy('sp.scenario_code').execute().then(rows => rows.map(row => ({ ...row, full_name: customerName(row.full_name) }))), customers: await tx.selectFrom('customers').select(['id', 'full_name', 'code']).where('branch_id', '=', a.branch).execute(), prices: await tx.selectFrom('vehicle_prices as p').innerJoin('vehicle_variants as v', 'v.id', 'p.variant_id').innerJoin('vehicle_models as m', 'm.id', 'v.model_id').innerJoin('vehicle_brands as b', 'b.id', 'm.brand_id').innerJoin('dealer_brand_mappings as bm', 'bm.brand_id', 'b.id').select(['p.id', 'p.variant_id', 'p.colour', 'p.version', 'p.ex_showroom', 'p.registration', 'p.insurance', 'p.accessories', 'p.other_charges', 'p.discount', 'p.source', 'p.valid_from', 'p.valid_to', 'v.fuel', 'v.transmission', 'm.code as model_code','m.category as body_type','m.display_order','p.image_path','p.colour_hex','v.model_year', 'v.name as variant', 'm.name as model', 'b.name as brand']).where('p.branch_id', '=', a.branch).where('bm.branch_id', '=', a.branch).where('bm.active', '=', true).where('p.active', '=', true).where('v.active', '=', true).where('m.active', '=', true).where('b.active', '=', true).orderBy('b.name').orderBy('m.name').orderBy('v.name').orderBy('p.version','desc').orderBy('p.id').execute().then(rows=>rows.map(row=>({...row,on_road_total:quoteTotal(row)}))), banks: await tx.selectFrom('dealer_bank_participations as p').innerJoin('banks as b', 'b.id', 'p.bank_id').select(['b.id', 'b.name']).where('p.branch_id', '=', a.branch).where('p.enabled', '=', true).execute(), notices: await tx.selectFrom('consent_templates').select(['purpose', 'notice_text', 'notice_version']).where('active', '=', true).execute() }; }); }
async function currentPrice(context: PurchaseContext) {
    const { tx, a, id, kind, b, app, customer, scenario, consent } = context;
    requireValue(await profile(tx, customer.id), 'Complete the profile first.');
    requireValue(typeof b.priceId==='string'&&/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(b.priceId),'Select an available vehicle.');
    const p = await tx.selectFrom('vehicle_prices as p').innerJoin('vehicle_variants as v', 'v.id', 'p.variant_id').innerJoin('vehicle_models as m', 'm.id', 'v.model_id').innerJoin('vehicle_brands as brand', 'brand.id', 'm.brand_id').innerJoin('dealer_brand_mappings as bm', 'bm.brand_id', 'm.brand_id').selectAll('p').where('p.id', '=', b.priceId).where('p.branch_id', '=', a.branch).where('bm.branch_id', '=', a.branch).where('bm.active', '=', true).where('v.active', '=', true).where('m.active', '=', true).where('brand.active', '=', true).where('p.active', '=', true).forShare('p').executeTakeFirst();
    requireValue(p && new Date(p.valid_from) <= new Date() && new Date(p.valid_to) > new Date(), 'This price is expired, inactive or unavailable in your branch.');
    return p;
}
async function saveQuote(context: PurchaseContext) {
    const {tx,a,id,b,app}=context,p=await currentPrice(context),values=quotationValues(p);
    const prior = await current(tx, 'application_vehicle_quotes', id);
    const until=b.previewToken===undefined?quotationExpiry(p.valid_to):checkPreviewProof(b.previewToken,a,id,priceFingerprint(p,values));
    // Continue/retry on an unchanged current quotation is read-only: it must not
    // invalidate a working comparison or create another version after response loss.
    if(prior&&sameCurrentQuote(prior,p,values))return {quoteId:prior.id,reused:true};
    assertVersion(app,b.version);
    await tx.updateTable('application_vehicle_quotes').set({ is_current: false }).where('application_id', '=', id).execute();
    const saved=await insert(tx, 'application_vehicle_quotes', a.tenant, { application_id: id, price_id: p.id, version: (prior?.version || 0) + 1, colour: p.colour, ...values, quoted_at: new Date(), valid_until: until });
    await invalidate(tx, a, app);
    // A quotation revision does not undo lead creation. Comparison/checklist and
    // permission invalidation above still requires the existing downstream review.
    await history(tx, a, app, app.dm_reference ? app.status : 'QUOTED',
        app.dm_reference ? `Vehicle quotation v${saved.version} saved for the existing lead; comparison and sharing must be refreshed.` : 'A versioned synthetic vehicle quotation was saved.');
    await tx.updateTable('finance_applications').set({ step: 2 }).where('id', '=', id).execute();
    return {quoteId:saved.id,reused:false};
}
export function quote(a: Actor, id: string, b: any) { return runPurchaseAction(a, id, 'quote', b, saveQuote); }
export function quotationPreview(a:Actor,id:string,priceId:string){return runPurchaseAction(a,id,'quote',{priceId},async context=>{
 const p=await currentPrice(context),values=quotationValues(p),prior=await current(context.tx,'application_vehicle_quotes',id),persisted=sameCurrentQuote(prior,p,values),until=persisted&&prior?new Date(prior.valid_until):quotationExpiry(p.valid_to);
 return {quoted_at:persisted&&prior?prior.quoted_at:null,price_id:p.id,variant_id:p.variant_id,colour:p.colour,...values,valid_until:until,persisted_quote_id:persisted&&prior?prior.id:null,preview_token:previewProof(a,id,priceFingerprint(p,values),until)};
});}
