import { Decimal } from 'decimal.js';
Decimal.set({ precision: 40, rounding: Decimal.ROUND_HALF_UP });
export const money = (x: unknown): Decimal => { if (typeof x !== 'string' || !/^\d{1,12}(\.\d{1,2})?$/.test(x))
    throw new Error('Enter a non-negative INR amount with at most two decimal places.'); return new Decimal(x); };
export function quoteTotal(q: Record<string, unknown>) { const total = ['ex_showroom', 'registration', 'insurance', 'accessories', 'other_charges'].reduce((v, k) => v.plus(money(q[k])), new Decimal(0)).minus(money(q.discount)); if (total.lte(0))
    throw new Error('Discount must be less than the quotation.'); return total.toFixed(2); }
export function calculate(principal: string, annualRate: string, months: number, fee: string | null, taxRate: string) { if (typeof annualRate !== 'string' || !/^\d{1,4}(\.\d{1,6})?$/.test(annualRate) || typeof taxRate !== 'string' || !/^\d{1,3}(\.\d{1,6})?$/.test(taxRate) || new Decimal(taxRate).gt(100)) throw new Error('Invalid rate or illustrative tax.'); const p = money(principal), r = new Decimal(annualRate).div(1200); if (p.lte(0) || !Number.isInteger(months) || months < 1 || months > 84 || r.lt(0) || r.gt(1))
    throw new Error('Invalid loan, tenure or rate.'); const emi = (r.isZero() ? p.div(months) : p.mul(r).mul(r.plus(1).pow(months)).div(r.plus(1).pow(months).minus(1))).toDecimalPlaces(2); let balance = p, total = new Decimal(0), last = emi; const schedule = []; for (let month = 1; month <= months; month++) {
    const interest = balance.mul(r).toDecimalPlaces(2);
    const payment = month === months ? balance.plus(interest) : Decimal.min(emi, balance.plus(interest));
    balance = balance.plus(interest).minus(payment);
    total = total.plus(payment);
    last = payment;
    schedule.push({ month, interest: interest.toFixed(2), payment: payment.toFixed(2), balance: balance.toFixed(2) });
} const feeD = fee === null ? null : money(fee), tax = feeD?.mul(taxRate).div(100).toDecimalPlaces(2); return { emi: emi.toFixed(2), final_instalment: last.toFixed(2), total_repayment: total.toFixed(2), processing_fee: feeD?.toFixed(2) ?? null, fee_tax: tax?.toFixed(2) ?? null, cash_outflow: feeD && tax ? total.plus(feeD).plus(tax).toFixed(2) : null, schedule }; }
