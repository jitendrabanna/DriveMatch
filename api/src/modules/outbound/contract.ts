import { requireValue } from '../../shared/platform.js';

// Versioned endpoint rows are seeded configuration. Only this reviewed local
// contract is executable; a changed URL or retry budget cannot enable egress.
export function endpointContract(row: any, target: string, branch: string, bank?: string) {
    requireValue(row && row.active && row.branch_id === branch && row.target === target &&
        row.environment === 'DEMO' && row.url === `simulator://${target.toLowerCase()}` &&
        row.operation === 'CREATE' && row.http_method === 'LOCAL' && row.auth_type === 'NONE_LOCAL_ONLY' && !row.secret_reference &&
        (row.bank_id == null || (target === 'BANK' && row.bank_id === bank)) &&
        Number.isInteger(row.config_version) && row.config_version > 0,
        'Restore the approved local destination configuration. No external fallback is permitted.');
    const retry = typeof row.retry_policy === 'string' ? JSON.parse(row.retry_policy) : row.retry_policy;
    requireValue(row.max_retry === 3 && retry && Object.keys(retry).sort().join(',') === 'delaysSeconds,jitterMaxMs' &&
        JSON.stringify(retry.delaysSeconds) === '[5,30]' && retry.jitterMaxMs === 500,
        'Restore the reviewed three-attempt retry policy (5s, 30s and bounded jitter).');
    return { id: row.id, version: row.config_version, target, bank: target === 'BANK' ? bank : null,
        url: row.url, operation: row.operation, environment: row.environment,
        maxAttempts: row.max_retry, delaysSeconds: retry.delaysSeconds as number[], jitterMaxMs: retry.jitterMaxMs };
}

export function nextAttemptAt(contract: ReturnType<typeof endpointContract>, completedAttempt: number) {
    return new Date(Date.now() + contract.delaysSeconds[completedAttempt - 1] * 1000 + Math.floor(Math.random() * contract.jitterMaxMs));
}
