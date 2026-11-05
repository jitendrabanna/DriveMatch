import { ForbiddenException,UnauthorizedException } from '@nestjs/common';
import { sql } from 'kysely';
import { randomBytes } from 'node:crypto';
import { Actor,db,hash,insert,passwordValid,requireValue,tenant } from '../../shared/platform.js';
import { audit } from '../audit/service.js';
import { authorizedBranches,membership } from '../identity/authorization.js';
export async function login(username: string, password: string, branch?: string) { requireValue(typeof username === 'string' && username.length < 80 && typeof password === 'string' && password.length <= 200, 'Enter your local demo username and password.'); const result = await sql<any> `select * from resolve_login(${username})`.execute(db), u = result.rows[0]; if (!u || u.status !== 'ACTIVE' || u.locked_until && new Date(u.locked_until) > new Date() || !passwordValid(password, u.password_hash)) {
    await sql `select record_login_attempt(${username},false)`.execute(db);
    throw new UnauthorizedException('Invalid or unavailable demo account.');
} await sql `select record_login_attempt(${username},true)`.execute(db); return tenant(u.tenant_id, async (tx) => { const branches = await authorizedBranches(tx, u.user_id); requireValue(branches.length > 0, 'No active branch assignment. Ask the demo owner to review this account.'); const selected = branch || branches[0]?.id; await membership(tx, u.user_id, selected); const token = randomBytes(32).toString('hex'), csrf = randomBytes(24).toString('hex'); await insert(tx, 'staff_sessions', u.tenant_id, { user_id: u.user_id, branch_id: selected, token_hash: hash(token), csrf_hash: hash(csrf), expires_at: new Date(Date.now() + 8 * 3600000) }); return { token, csrf, branches, branch: selected }; }); }
export async function authenticate(token: string | undefined, csrf?: string, write = false): Promise<Actor> { if (!token)
    throw new UnauthorizedException('Sign in to resume your saved work.'); const result = await sql<any> `select * from resolve_session(${hash(token)})`.execute(db); const found = result.rows[0]; if (!found)
    throw new UnauthorizedException('Your session expired. Sign in again; saved work is preserved.'); return tenant(found.tenant_id, async (tx) => { const s = await tx.selectFrom('staff_sessions').selectAll().where('id', '=', found.session_id).forUpdate().executeTakeFirstOrThrow(); if (s.revoked_at || new Date(s.expires_at).getTime()<=Date.now() || new Date(s.last_seen).getTime()<=Date.now()-30*60000) throw new UnauthorizedException('Your session expired. Sign in again; saved work is preserved.'); await membership(tx, s.user_id, s.branch_id); if (write && (!csrf || hash(csrf) !== s.csrf_hash))
    throw new ForbiddenException('Reload this page before continuing (CSRF check).'); await tx.updateTable('staff_sessions').set({ last_seen: new Date() }).where('id', '=', s.id).execute(); const user = await tx.selectFrom('users').select('full_name').where('id', '=', s.user_id).executeTakeFirstOrThrow(); return { tenant: found.tenant_id, user: s.user_id, branch: s.branch_id, session: s.id, csrf: s.csrf_hash, name: user.full_name }; }); }

export async function switchBranch(a: Actor, branch: string) {
    requireValue(typeof branch === 'string' && /^[a-f0-9-]{36}$/i.test(branch), 'Select an authorized branch.');
    return tenant(a.tenant, async tx => {
        // Serialize switching with the current session and reject a second use of a rotated session.
        const current = await tx.selectFrom('staff_sessions').selectAll().where('id', '=', a.session).forUpdate().executeTakeFirstOrThrow();
        if (current.revoked_at || new Date(current.expires_at) <= new Date()) throw new UnauthorizedException('Sign in again to choose a branch.');
        await membership(tx, a.user, a.branch);
        await membership(tx, a.user, branch);
        const token = randomBytes(32).toString('hex'), csrf = randomBytes(24).toString('hex');
        await tx.updateTable('staff_sessions').set({ revoked_at: new Date() }).where('id', '=', a.session).execute();
        await insert(tx, 'staff_sessions', a.tenant, { user_id: a.user, branch_id: branch, token_hash: hash(token), csrf_hash: hash(csrf), expires_at: current.expires_at });
        await audit(tx, { ...a, branch }, 'STAFF_BRANCH_SELECTED', undefined, { fromBranch: a.branch, toBranch: branch });
        return { token, csrf };
    });
}
