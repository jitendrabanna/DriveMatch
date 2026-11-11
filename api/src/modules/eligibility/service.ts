import { fieldValue,requireField } from '../../shared/validation.js';
import { Decimal } from 'decimal.js';
import { Actor,encrypt,hash,insert,privateWrite,requireValue } from '../../shared/platform.js';
import { PurchaseContext,runPurchaseAction } from '../../shared/purchase-transaction.js';
import { assertVersion,bump,current,invalidate } from '../application/state.js';
import { audit } from '../audit/service.js';
import { profile } from '../customer/service.js';
import { calculate,money } from '../eligibility/calculation.js';
async function evaluateWithinTransaction(context: PurchaseContext) {
    const { tx, a, id, kind, b, app, customer, scenario, consent } = context;
    const q = await current(tx, 'application_vehicle_quotes', id), f = await profile(tx, customer.id);
    requireValue(q && f && new Date(q.valid_until) > new Date(), 'Save a current vehicle quotation and financial profile first.');
    // Optional for existing API consumers; the automatic Finance UI always supplies
    // the exact read context. Check it under the existing customer/purchase locks
    // before either reusing a result or writing a new comparison.
    if (b.context !== undefined) {
        requireValue(Number.isSafeInteger(b.version) && b.version > 0, 'A current purchase revision is required to compare offers. Reload Finance.');
        const expected = b.context;
        requireValue(expected && typeof expected === 'object' && !Array.isArray(expected) &&
            expected.applicationId === id && expected.customerId === customer.id &&
            expected.profileId === f.id && expected.quoteId === q.id &&
            expected.quoteVersion === q.version && expected.onRoadTotal === q.on_road_total,
            'The customer profile or vehicle quotation changed. Reload Finance before comparing.');
    }
    const p = fieldValue('principal', () => money(b.principal)), d = fieldValue('downPayment', () => money(b.downPayment));
    requireField(p.gt(0), 'principal', 'Requested loan must be greater than zero.');
    requireField(p.plus(d).equals(q.on_road_total), 'downPayment', 'Principal plus down payment must equal the saved on-road total.');
    requireField(Number.isInteger(b.tenure) && b.tenure >= 12 && b.tenure <= 84, 'tenure', 'Tenure must be 12–84 whole months.');
    const input = { quote: q.id, profile: f.id, principal: p.toFixed(2), downPayment: d.toFixed(2), tenure: b.tenure };
    const inputHash = hash(JSON.stringify(input));
    const saved = await tx.selectFrom('eligibility_checks').selectAll().where('application_id', '=', id).where('status', '=', 'CURRENT').where('input_hash', '=', inputHash).where('expires_at', '>', new Date()).executeTakeFirst();
    // The application and customer row locks serialize concurrent saves. Reuse
    // exact current inputs without invalidating the selected offer or permissions.
    if (saved) {
        // Older checks may have a longer TTL than one of their bank results.
        // Do not reuse an expired active result. Already-unavailable outcomes
        // remain known outcomes and must not cause endless refresh requests.
        const expired = await tx.selectFrom('eligibility_bank_results').select('id').where('check_id','=',saved.id).where('outcome','!=','UNAVAILABLE').where('valid_until','<=',new Date()).executeTakeFirst();
        if (!expired) return { checkId: saved.id, reused: true };
    }
    assertVersion(app, b.version);
    await invalidate(tx, a, app);
    const check = await insert(tx, 'eligibility_checks', a.tenant, { application_id: id, financial_profile_id: f.id, vehicle_quote_id: q.id, data_source: 'SIMULATED', simulation_profile_id: scenario.id, input_hash: hash(JSON.stringify(input)), input_snapshot_key: privateWrite(input), calculation_version: 'decimal-monthly-v1', completed_at: new Date(), status: 'CURRENT', expires_at: new Date(Math.min(new Date(q.valid_until).getTime(), Date.now() + 1800000)) });
    const candidates = await tx.selectFrom('bank_offer_scopes as s').innerJoin('bank_offers as o', 'o.id', 's.offer_id').innerJoin('dealer_bank_participations as p', 'p.id', 's.participation_id').innerJoin('banks as b', 'b.id', 'p.bank_id').innerJoin('simulation_bank_offers as sim', 'sim.offer_scope_id', 's.id').selectAll('o').select(['s.id as scope_id', 's.available', 'p.enabled', 'p.valid_to as participation_expiry', 'b.code as bank_code', 'sim.id as sim_id', 'sim.available as simulated_available', 'sim.reason_override', 'sim.scenario_profile_id']).where('p.branch_id', '=', a.branch).where('sim.dataset_id','=',app.simulation_dataset_id).where('sim.version','=',scenario.version).where(eb=>eb.or([eb('sim.scenario_profile_id','is',null),eb('sim.scenario_profile_id','=',scenario.id)])).orderBy('b.code').execute();
    // An exact success-scenario fixture supersedes only that bank's generic fixture.
    // Other scenarios retain their unavailable/missing-fee outcomes and old receipts.
    const offers = candidates.filter(o=>o.scenario_profile_id!==null||!candidates.some(s=>s.bank_id===o.bank_id&&s.scenario_profile_id===scenario.id));
    requireValue(new Set(offers.map(o=>o.bank_id)).size===offers.length,'Ambiguous bank fixture configuration.');
    let comparisonExpiry = new Date(check.expires_at).getTime();
    for (const o of offers) {
        const ruleSet = await tx.selectFrom('eligibility_rule_sets').selectAll().where('bank_id', '=', o.bank_id).where('publication_status', '=', 'PUBLISHED').executeTakeFirstOrThrow();
        const incomeRule = await tx.selectFrom('eligibility_rules').selectAll().where('rule_set_id', '=', ruleSet.id).where('input_attribute', '=', 'net_income').where('active', '=', true).executeTakeFirstOrThrow();
        requireValue(incomeRule.operator === 'GTE', 'Unsupported configured rule operator.');
        let outcome = 'INDICATIVE_MATCH', reason = 'Illustrative criteria met; no lender decision.';
        if (!o.available || !o.simulated_available || !o.enabled || !o.active || new Date(o.valid_from) > new Date() || new Date(o.valid_to) < new Date() || new Date(o.participation_expiry) < new Date()) {
            outcome = 'UNAVAILABLE';
            reason = o.reason_override || 'Offer is unavailable or expired.';
        }
        else if (scenario.expected_eligibility === 'INELIGIBLE' || f.net_income === null || new Decimal(f.net_income).lt(String(incomeRule.expected_value)) || p.lt(o.min_loan) || p.gt(o.max_loan) || p.div(q.on_road_total).mul(100).gt(o.max_ltv) || b.tenure < o.min_tenure || b.tenure > o.max_tenure) {
            outcome = 'INELIGIBLE';
            reason = 'Outside illustrative income, loan, tenure or LTV limits.';
        }
        if (outcome === 'INDICATIVE_MATCH' && [f.other_income, f.total_existing_emi, f.other_obligations].some(v => v === null)) {
            outcome = 'REVIEW_REQUIRED';
            reason = 'Complete unknown financial amounts; unknown is not treated as zero.';
        }
        const missing = scenario.missing_fee_bank_id === o.bank_id || o.fee_value === null;
        const costs = calculate(p.toFixed(2), o.annual_rate, b.tenure, missing ? null : o.fee_value, o.tax_rate);
        if (missing && outcome === 'INDICATIVE_MATCH') {
            outcome = 'REVIEW_REQUIRED';
            reason = 'Required processing fee was not supplied. This offer cannot be selected.';
        }
        if (outcome === 'INDICATIVE_MATCH' && new Decimal(costs.emi).plus(f.total_existing_emi || 0).plus(f.other_obligations || 0).gt(new Decimal(f.net_income).mul('0.60'))) {
            outcome = 'INELIGIBLE';
            reason = 'Illustrative monthly commitments exceed 60% of net income.';
        }
        const { schedule, ...cost } = costs;
        if (outcome === 'UNAVAILABLE') {
            for (const key of Object.keys(cost))
                (cost as any)[key] = null;
        }
        const rules = await tx.selectFrom('eligibility_rule_sets').select('id').where('bank_id', '=', o.bank_id).executeTakeFirstOrThrow();
        const bankResult = await insert(tx, 'eligibility_bank_results', a.tenant, { check_id: check.id, offer_scope_id: o.scope_id, simulation_offer_id: o.sim_id, simulation_behavior_id: scenario.behavior_id, rule_set_id: rules.id, bank_id: o.bank_id, outcome, reason, loan_amount: p.toFixed(2), tenure: b.tenure, annual_rate: o.annual_rate, ...cost, quoted_at: new Date(), valid_until: new Date(Math.min(new Date(o.valid_to).getTime(), new Date(check.expires_at).getTime())), terms_version: o.terms_key });
        if (outcome !== 'UNAVAILABLE') comparisonExpiry = Math.min(comparisonExpiry, new Date(bankResult.valid_until).getTime());
        await insert(tx, 'eligibility_rule_results', a.tenant, { bank_result_id: bankResult.id, rule_id: incomeRule.id, observed_cipher: encrypt(f.net_income === null ? 'UNKNOWN' : f.net_income), outcome: f.net_income === null ? 'UNKNOWN' : new Decimal(f.net_income).gte(String(incomeRule.expected_value)) ? 'PASS' : 'FAIL', reason: incomeRule.reason, evaluated_at: new Date() });
    }
    await tx.updateTable('eligibility_checks').set({expires_at:new Date(comparisonExpiry)}).where('id','=',check.id).execute();
    const ranked = await tx.selectFrom('eligibility_bank_results').select(['id', 'cash_outflow']).where('check_id', '=', check.id).where('outcome', '=', 'INDICATIVE_MATCH').where('cash_outflow', 'is not', null).orderBy('cash_outflow').execute();
    for (let i = 0; i < ranked.length; i++)
        await tx.updateTable('eligibility_bank_results').set({ cost_rank: i + 1 }).where('id', '=', ranked[i].id).execute();
    await bump(tx, a, app, { requested_loan: p.toFixed(2), down_payment: d.toFixed(2), tenure: b.tenure, step: 2 });
    await audit(tx, a, 'COMPARISON_SAVED', id);
    return { checkId: check.id, reused: false };
}
export function evaluate(a: Actor, id: string, b: any) { return runPurchaseAction(a, id, 'evaluate', b, evaluateWithinTransaction); }
