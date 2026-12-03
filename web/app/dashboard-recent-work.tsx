'use client';

import Link from 'next/link';
import {useEffect, useRef, useState} from 'react';
import {DashboardIcon} from './dashboard-icons';

export type DashboardFilters = {bank: string; vehicle: string; from: string; to: string};
type Row = {id: string; dm_reference?: string | null; draft_reference: string; full_name: string; masked_contact: string; scenario_code?: string; status: string; updated_at: string};
type Props = {
    title: 'Recent work' | 'Search purchases'; onNew: () => void;
    rows: Row[]; query: string; status: string; statuses: string[]; filters: DashboardFilters;
    banks: {id: string; name: string}[];
    vehicles: {variant_id: string; brand: string; model: string; variant: string}[];
    page: number; hasMore: boolean; loading: boolean; error: string;
    onQuery: (query: string) => void; onStatus: (status: string) => void;
    onFilter: (key: keyof DashboardFilters, value: string) => void; onClear: () => void;
    onPage: (page: number) => void; onOpen: (id: string) => void; onRetry: () => void;
    formatDate: (value: string) => string; statusLabel: (value: string) => string;
};

export function PurchaseSearch(props: Props) {
    const [expanded, setExpanded] = useState(true);
    const errorSummary = useRef<HTMLDivElement>(null);
    useEffect(() => { if (props.error) errorSummary.current?.focus(); }, [props.error]);
    const filterCount = Object.values(props.filters).filter(Boolean).length;
    const canClear = !!(props.query || props.status || filterCount || props.page);
    const vehicles = props.vehicles.filter((v, i, all) => all.findIndex(other => other.variant_id === v.variant_id) === i);
    return <section className="card dashboard-recent-work" aria-labelledby="recent-work-title">
        <div className="dashboard-panel-heading"><div><h2 id="recent-work-title">{props.title}</h2>
            <p>Search by reference, customer name or exact contact. Use filters to narrow results.</p></div>
            <button type="button" className="purchase-new-action" onClick={props.onNew}><DashboardIcon name="plus"/>New application</button>
        </div>
        <div className="dashboard-toolbar">
            <label className="dashboard-search"><span className="dashboard-visually-hidden">Search reference, fictional name or exact demo contact</span>
                <DashboardIcon name="search"/><input value={props.query} onChange={e => props.onQuery(e.target.value)} placeholder="Reference, customer or contact"/>
            </label>
            <label className="dashboard-status"><span className="dashboard-visually-hidden">Status</span>
                <select value={props.status} onChange={e => props.onStatus(e.target.value)}><option value="">All statuses</option>{props.statuses.map(status => <option key={status} value={status}>{props.statusLabel(status)}</option>)}</select>
            </label>
            <button type="button" className="secondary dashboard-filter-toggle" aria-controls="dashboard-advanced-filters" aria-expanded={expanded} onClick={() => setExpanded(value => !value)}>
                <DashboardIcon name="filter"/>Filters{filterCount > 0 && <span className="dashboard-filter-count" aria-label={`${filterCount} active advanced filters`}>{filterCount}</span>}<span className="dashboard-chevron"><DashboardIcon name="chevron"/></span>
            </button>
        </div>
        <div id="dashboard-advanced-filters" className="dashboard-filter-band" hidden={!expanded}>
            <label className="field">Bank<select value={props.filters.bank} onChange={e => props.onFilter('bank', e.target.value)}><option value="">All banks</option>{props.banks.map(bank => <option key={bank.id} value={bank.id}>{bank.name}</option>)}</select></label>
            <label className="field">Vehicle<select value={props.filters.vehicle} onChange={e => props.onFilter('vehicle', e.target.value)}><option value="">All vehicles</option>{vehicles.map(vehicle => <option key={vehicle.variant_id} value={vehicle.variant_id}>{vehicle.brand} {vehicle.model} {vehicle.variant}</option>)}</select></label>
            <label className="field">Created from (IST)<input type="date" value={props.filters.from} onChange={e => props.onFilter('from', e.target.value)}/></label>
            <label className="field">Created through (IST)<input type="date" value={props.filters.to} onChange={e => props.onFilter('to', e.target.value)}/></label>
            <button type="button" className="secondary dashboard-clear" onClick={props.onClear} disabled={!canClear}>Clear filters</button>
        </div>
        <div className="dashboard-results" role="region" aria-label={props.title+' results'} tabIndex={0} aria-busy={props.loading} onFocusCapture={event => {
            const target = event.target;
            if (target instanceof HTMLElement && target.matches('a,button')) target.scrollIntoView({block: 'nearest', inline: 'nearest'});
        }}>
            <table><caption className="dashboard-visually-hidden">Saved purchases in the authorized branch</caption>
                <thead><tr>{['Reference','Customer','Status','Date/time (IST)','Action'].map(label => <th scope="col" key={label}>{label}</th>)}</tr></thead>
                <tbody>
                    {props.loading ? <tr><td colSpan={5} className="dashboard-result-message"><span role="status">Updating purchases…</span></td></tr>
                    : props.error ? <tr><td colSpan={5}><div ref={errorSummary} className="error dashboard-results-error" role="alert" tabIndex={-1}><b>Purchases could not be loaded.</b><p>{props.error}</p><button className="secondary" type="button" onClick={props.onRetry}>Retry loading</button></div></td></tr>
                    : props.rows.length ? props.rows.map(row => {
                        const reference = row.dm_reference || row.draft_reference;
                        const action = ['SUBMITTED','WITHDRAWN'].includes(row.status) ? 'View' : 'Resume';
                        return <tr key={row.id} data-purchase-id={row.id}>
                            <td><Link className="dashboard-reference" href={`/applications/${row.id}`}>{reference}</Link></td>
                            <td><span className="dashboard-customer-name">{row.full_name}</span><small className="masked-contact">{row.masked_contact}{row.scenario_code && <> · {row.scenario_code}</>}</small></td>
                            <td><span className="badge">{props.statusLabel(row.status)}</span></td>
                            <td><time dateTime={row.updated_at}>{props.formatDate(row.updated_at)}</time></td>
                            <td><button type="button" className="dashboard-row-action record-action" aria-label={`${action} ${reference}`} onClick={() => props.onOpen(row.id)}>{action}<DashboardIcon name="arrow"/></button></td>
                        </tr>;
                    }) : <tr><td colSpan={5} className="dashboard-result-message"><p>No purchases match this view. Create an application to begin.</p></td></tr>}
                </tbody>
            </table>
        </div>
        <div className="dashboard-pagination"><span>Page {props.page + 1}</span><div>
            <button type="button" className="secondary" disabled={props.loading || !!props.error || props.page === 0} onClick={() => props.onPage(props.page - 1)}>Previous</button>
            <button type="button" className="secondary" disabled={props.loading || !!props.error || !props.hasMore} onClick={() => props.onPage(props.page + 1)}>Next</button>
        </div></div>
    </section>;
}
