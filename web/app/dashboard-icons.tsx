type IconName = 'folder' | 'person' | 'send' | 'minus' | 'search' | 'filter' | 'chevron' | 'arrow' | 'plus';

/** Local line icons, following the existing inline-SVG approach. */
export function DashboardIcon({name}: {name: IconName}) {
    const paths: Record<IconName, string> = {
        plus: 'M12 5v14M5 12h14',
        folder: 'M3 7V5a1 1 0 0 1 1-1h5l2 3h9a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7Z',
        person: 'M14 20v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2M12 7a3 3 0 1 1-6 0 3 3 0 0 1 6 0M19 8v6M16 11h6',
        send: 'm21 3-7 18-4-7-7-4L21 3Zm0 0L10 14',
        minus: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM8 12h8',
        search: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6',
        filter: 'M3 4h18l-7 8v7l-4 2v-9L3 4Z',
        chevron: 'm6 9 6 6 6-6',
        arrow: 'M4 12h16m-6-6 6 6-6 6'
    };
    return <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d={paths[name]}/></svg>;
}
