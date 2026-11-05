import { sql } from 'kysely';
import { db,guardEnvironment,tenant,uuid } from './core.js';
import { processDocument } from './modules/document/service.js';
import { deliver } from './modules/outbound/service.js';
import { assertRuntimeSecurity } from './shared/runtime-security.js';
guardEnvironment();
let stopped = false;
process.on('SIGTERM', () => { stopped = true; });
process.on('SIGINT', () => { stopped = true; });
async function tick() { guardEnvironment(); const tenants = (await sql<{
    id: string;
}> `select * from demo_tenants()`.execute(db)).rows; for (const t of tenants) {
    await tenant(t.id, async (tx) => { const v = await tx.selectFrom('document_versions').selectAll().where('scan_status', '=', 'PENDING').forUpdate().skipLocked().limit(1).executeTakeFirst(); if (v)
        await processDocument(tx, t.id, v); });
    const claimed = await tenant(t.id, async (tx) => { const s = await tx.selectFrom('outbound_submissions').selectAll().where(eb => eb.or([eb.and([eb('state', 'in', ['QUEUED', 'RETRY_WAIT', 'UNKNOWN_RECEIPT']), eb('next_retry_at', '<=', new Date())]), eb.and([eb('state', '=', 'IN_PROGRESS'), eb('lease_until', '<', new Date())])])).forUpdate().skipLocked().limit(1).executeTakeFirst(); if (!s)
        return null; const token = uuid(); await tx.updateTable('outbound_submissions').set({ state: 'IN_PROGRESS', lease_token: token, lease_until: new Date(Date.now() + 30000) }).where('id', '=', s.id).execute(); return { id: s.id, token }; });
    if (claimed)
        await new Promise(r => setTimeout(r, 500));
    if (claimed)
        await tenant(t.id, async (tx) => { const s = await tx.selectFrom('outbound_submissions').selectAll().where('id', '=', claimed.id).where('lease_token', '=', claimed.token).forUpdate().executeTakeFirst(); if (s)
            await deliver(tx, t.id, s); });
} }
async function loop() { while (!stopped) {
    try {
        await tick();
    }
    catch {
        console.error(JSON.stringify({ event: 'WORKER_CYCLE_FAILED', action: 'Inspect scoped job state; no request payload logged.' }));
    }
    await new Promise(r => setTimeout(r, 1000));
} await db.destroy(); }
assertRuntimeSecurity().then(loop).catch(()=>{console.error(JSON.stringify({event:'WORKER_STARTUP_BLOCKED',action:'Check local runtime database isolation. No configuration values logged.'}));process.exitCode=1;});
