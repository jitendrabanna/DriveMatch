import { ForbiddenException,UnauthorizedException } from '@nestjs/common';
import { Actor,Tx } from '../../shared/platform.js';
export async function currentSession(tx: Tx, a: Actor) {
    if (!a.session) throw new UnauthorizedException('Sign in to resume your saved work.');
    const s = await tx.selectFrom('staff_sessions').select(['id','expires_at','last_seen','revoked_at'])
        .where('id','=',a.session).where('user_id','=',a.user).where('branch_id','=',a.branch).forShare().executeTakeFirst();
    if (!s || s.revoked_at || new Date(s.expires_at).getTime() <= Date.now() || new Date(s.last_seen).getTime() <= Date.now()-30*60000)
        throw new UnauthorizedException('Your session expired. Sign in again; saved work is preserved.');
}
export async function authorizedBranches(tx: Tx, user: string) {
    return tx.selectFrom('user_role_assignments as a')
        .innerJoin('users as u', 'u.id', 'a.user_id')
        .innerJoin('dealer_branches as b', 'b.id', 'a.branch_id')
        .innerJoin('roles as r', 'r.id', 'a.role_id')
        .select(['b.id', 'b.name']).distinct()
        .where('a.user_id', '=', user).where('a.active', '=', true)
        .where('u.status', '=', 'ACTIVE').where('b.active', '=', true).where('r.active', '=', true)
        .where('a.valid_from', '<=', new Date())
        .where(eb => eb.or([eb('a.valid_to', 'is', null), eb('a.valid_to', '>', new Date())]))
        .orderBy('b.name').execute();
}
export async function membership(tx: Tx, user: string, branch: string) { const row = await tx.selectFrom('user_role_assignments as a').innerJoin('users as u', 'u.id', 'a.user_id').innerJoin('dealer_branches as b', 'b.id', 'a.branch_id').innerJoin('roles as r', 'r.id', 'a.role_id').select('a.id').where('a.user_id', '=', user).where('a.branch_id', '=', branch).where('a.active', '=', true).where('u.status', '=', 'ACTIVE').where('b.active', '=', true).where('r.active', '=', true).where('a.valid_from', '<=', new Date()).where(eb => eb.or([eb('a.valid_to', 'is', null), eb('a.valid_to', '>', new Date())])).executeTakeFirst(); if (!row)
    throw new ForbiddenException('Your current staff assignment is inactive or outside this branch.'); }
export async function permission(tx: Tx, a: Actor, code: string) { await currentSession(tx,a); await workerPermission(tx,a,code); }
// Worker identity is constructed from persisted application ownership, never request data.
export async function workerPermission(tx: Tx, a: Pick<Actor,'user'|'branch'>, code: string) { await membership(tx, a.user, a.branch); const row = await tx.selectFrom('user_role_assignments as a').innerJoin('roles as r', 'r.id', 'a.role_id').innerJoin('role_permissions as rp', 'rp.role_id', 'a.role_id').innerJoin('permissions as p', 'p.id', 'rp.permission_id').select('p.id').where('a.user_id', '=', a.user).where('a.branch_id', '=', a.branch).where('a.active', '=', true).where('a.valid_from', '<=', new Date()).where(eb => eb.or([eb('a.valid_to', 'is', null), eb('a.valid_to', '>', new Date())])).where('r.active', '=', true).where('p.code', '=', code).executeTakeFirst(); if (!row)
    throw new ForbiddenException('Your role cannot perform this action.'); }
