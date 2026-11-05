import { ConflictException,NotFoundException } from '@nestjs/common';
import { Actor,Tx,insert } from '../../shared/platform.js';
export function assertVersion(app: any, version?: number) {
    if (version !== undefined && (!Number.isSafeInteger(version) || version !== Number(app.row_version)))
        throw new ConflictException('This purchase changed in another tab. Reload the saved version before continuing.');
}
export async function application(tx: Tx, a: Actor, id: string, edit = false, version?: number) { const app = await tx.selectFrom('finance_applications').selectAll().where('id', '=', id).where('branch_id', '=', a.branch).forUpdate().executeTakeFirst(); if (!app)
    throw new NotFoundException('Purchase not found in this workspace.'); if (edit && (app.last_submitted_at || app.withdrawn_at))
    throw new ConflictException('This purchase is read-only. Submitted evidence and withdrawn work cannot be edited.'); assertVersion(app, version); return app; }
export async function bump(tx: Tx, a: Actor, app: any, values: any = {}) { await tx.updateTable('finance_applications').set({ ...values, row_version: Number(app.row_version) + 1, updated_at: new Date(), updated_by: a.user }).where('id', '=', app.id).execute(); }
export async function invalidate(tx: Tx, a: Actor, app: any, comparison = true) { if (comparison) {
    await tx.updateTable('eligibility_checks').set({ status: 'STALE' }).where('application_id', '=', app.id).execute();
    await tx.updateTable('application_offer_selections').set({ is_current: false, superseded_at: new Date() }).where('application_id', '=', app.id).where('is_current', '=', true).execute();
    await tx.updateTable('application_document_requirements').set({ is_current: false }).where('application_id', '=', app.id).execute();
} await tx.updateTable('customer_consents').set({ status: 'SUPERSEDED' }).where('application_id', '=', app.id).where('purpose', 'in', ['DEALER_SHARE', 'BANK_SHARE']).where('status', '=', 'GRANTED').execute(); }
export async function history(tx: Tx, a: Actor, app: any, status: string, reason: string) { await insert(tx, 'application_status_history', a.tenant, { application_id: app.id, from_status: app.status, to_status: status, source: 'DEMO', reason }); await bump(tx, a, app, { status }); }
export async function current(tx: Tx, table: string, app: string) { return tx.selectFrom(table).selectAll().where('application_id', '=', app).where('is_current', '=', true).executeTakeFirst(); }
