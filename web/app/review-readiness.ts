type RecordData = Record<string, any>;
export type ReviewReadiness = 'checking' | 'unavailable' | 'blocked' | 'expired' | 'ready';

// A green server result belongs to one saved application revision and expires
// with its evidence. Never inherit readiness from a failed or mismatched read.
export function reviewReadiness(purchase: RecordData | null, check: RecordData | null, now: number): ReviewReadiness {
    if (!purchase || !check || check.applicationId !== purchase.app.id) return 'checking';
    if (check.validationError) return 'unavailable';
    if (check.checking || check.applicationVersion !== purchase.app.row_version || (purchase.reviewRevision && check.reviewRevision !== purchase.reviewRevision)) return 'checking';
    if (!check.ready || check.blockers?.length) return 'blocked';
    const deadline = Date.parse(check.validUntil);
    if (!Number.isFinite(deadline) || deadline <= now) return 'expired';
    return 'ready';
}
