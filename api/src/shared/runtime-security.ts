import { sql } from 'kysely';
import { db } from './platform.js';

// Run with the same connection identity used by HTTP requests and workers.
// A reachable database is insufficient when its role could bypass isolation.
export async function assertRuntimeSecurity(database = db) {
    const { rows } = await sql<any>`select current_user as name, rolsuper, rolbypassrls,
        rolcreatedb, rolcreaterole from pg_roles where rolname=current_user`.execute(database);
    const role = rows[0];
    if (!role || role.name !== 'drivematch_runtime' || role.rolsuper || role.rolbypassrls || role.rolcreatedb || role.rolcreaterole)
        throw new Error('UNSAFE_RUNTIME_DATABASE_ROLE');
    const unsafe = await sql<any>`select c.relname from pg_class c
        join pg_namespace n on n.oid=c.relnamespace
        where n.nspname='public' and c.relkind in ('r','p') and (
          pg_has_role(current_user,c.relowner,'MEMBER') or
          (exists(select 1 from pg_attribute a where a.attrelid=c.oid and a.attname='tenant_id' and not a.attisdropped)
           and (not c.relrowsecurity or not c.relforcerowsecurity)))`.execute(database);
    if (unsafe.rows.length) throw new Error('UNSAFE_DATABASE_OWNERSHIP_OR_RLS');
}
