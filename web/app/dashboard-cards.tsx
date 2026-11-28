'use client';
import Link from 'next/link';
import {useId} from 'react';
import {DashboardIcon} from './dashboard-icons';

const cards = [
    { label: 'Saved purchases', status: '', icon: 'folder' },
    { label: 'Leads created', status: 'LEAD_CREATED', icon: 'person' },
    { label: 'Submitted', status: 'SUBMITTED', icon: 'send' },
    { label: 'Withdrawn', status: 'WITHDRAWN', icon: 'minus' }
] as const;

export function DashboardCards({ counts, onOpen }: {
    counts: { status: string; count: string | number }[];
    onOpen: () => void;
}) {
    const id = useId();
    return <div className="dashboard-kpi-strip" role="group" aria-label="Current branch purchase totals">
        {cards.map(card => {
            const count = card.status ? counts.find(row => row.status === card.status)?.count || 0
                : counts.reduce((total, row) => total + Number(row.count), 0);
            const countId = `${id}-${card.status || 'all'}`;
            return <Link key={card.label} className="dashboard-kpi-segment"
                href={card.status ? `/leads?status=${card.status}` : '/leads'}
                aria-label={`View ${card.label.toLowerCase()}`} aria-describedby={countId} onClick={onOpen}>
                <span className={`dashboard-icon-tile dashboard-icon-${card.icon}`}><DashboardIcon name={card.icon}/></span>
                <span className="dashboard-kpi-value"><span>{card.label}</span><strong id={countId} className="stat">{BigInt(count).toLocaleString('en-IN')}</strong></span>
                <span className="dashboard-kpi-arrow"><DashboardIcon name="arrow"/></span>
            </Link>;
        })}
    </div>;
}
