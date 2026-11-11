/** Local presenter intent, never customer consent or a lender decision. */
export const DEMO_SUBMISSION_BASIS = 'LOCAL_DEMO_STAFF_SUBMISSION' as const;
export type LocalDestination = 'CRM' | 'BANK';
export type DemoSubmissionAuthorization = {
    basis: typeof DEMO_SUBMISSION_BASIS;
    actor: string;
    scopeHash: string;
    destinations: LocalDestination[];
};

export function demoAuthorization(actor: string, scopeHash: string, destinations: LocalDestination[]): DemoSubmissionAuthorization {
    if (!/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(actor) || !/^[a-f0-9]{64}$/.test(scopeHash)
        || destinations.length === 0 || new Set(destinations).size !== destinations.length
        || destinations.some(target => target !== 'CRM' && target !== 'BANK'))
        throw new Error('Invalid local submission authorization.');
    return { basis: DEMO_SUBMISSION_BASIS, actor, scopeHash, destinations: [...destinations] };
}

/** The worker uses the hash-checked immutable snapshot and its persisted author. */
export function validDemoAuthorization(value: unknown, author: string | null, scopeHash: string, target: string, frozenDestinations: string[]): value is DemoSubmissionAuthorization {
    if (!value || typeof value !== 'object') return false;
    const v = value as DemoSubmissionAuthorization;
    try {
        const expected = demoAuthorization(v.actor, v.scopeHash, v.destinations);
        return v.basis === expected.basis && v.actor === author && v.scopeHash === scopeHash
            && v.destinations.includes(target as LocalDestination)
            && [...v.destinations].sort().join(',') === [...frozenDestinations].sort().join(',');
    } catch { return false; }
}
