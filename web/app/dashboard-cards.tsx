'use client';
import Link from 'next/link';

const cards = [
    { label: 'Saved purchases', status: '', description: 'All saved statuses in this branch' },
    { label: 'Leads created', status: 'LEAD_CREATED', description: 'Current status: lead created' },
    { label: 'Submitted', status: 'SUBMITTED', description: 'Current status: submitted' },
    { label: 'Withdrawn', status: 'WITHDRAWN', description: 'Current status: withdrawn' }
];

export function DashboardCards({ counts, onOpen }: {
    counts: { status: string; count: string | number }[];
    onOpen: () => void;
}) {
    return <div className="stats" aria-label="Current branch purchase totals">
        {cards.map(card => {
            const count = card.status ? counts.find(row => row.status === card.status)?.count || 0
                : counts.reduce((total, row) => total + Number(row.count), 0);
            return <Link key={card.label} className="card stat-link"
                href={card.status ? `/leads?status=${card.status}` : '/leads'}
                aria-label={`View ${card.label.toLowerCase()}`} onClick={onOpen}>
                <small>{card.label}</small><strong className="stat">{count}</strong>
                <span className="muted">{card.description}</span>
                <span className="stat-action">View purchases <span aria-hidden="true">→</span></span>
            </Link>;
        })}
    </div>;
}
