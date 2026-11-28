import {test, expect, type Page, type Route} from '@playwright/test';
import {readFileSync, mkdirSync, writeFileSync} from 'node:fs';

test.use({actionTimeout:15000});
const cfg = JSON.parse(readFileSync('.local/bootstrap.json', 'utf8'));
const evidence = process.env.DASHBOARD_EVIDENCE_DIR || 'test-results/dashboard-controls-20261127';
mkdirSync(evidence, {recursive:true});
const searchLabel = 'Search reference, fictional name or exact demo contact';
const refs = (page:Page) => page.locator('.dashboard-reference');
const results = (page:Page) => page.getByRole('region', {name:'Recent work results'});
async function login(page:Page) {
    await page.goto('/');
    await page.getByLabel('Username').fill('riya');
    await page.getByLabel('Password',{exact:true}).fill(cfg.demoPassword);
    await page.getByRole('button',{name:'Sign in to workspace',exact:true}).click();
    await expect(page.getByRole('heading',{name:'Recent work',exact:true})).toBeVisible();
    await expect(results(page)).toHaveAttribute('aria-busy','false');
    await expect(refs(page).first()).toBeVisible();
}
async function currentRows(page:Page, query:Record<string,string> = {}) {
    const response = await page.request.get('/api/v1/applications?' + new URLSearchParams(query));
    expect(response.ok()).toBe(true);
    const data = await response.json();
    await expect(results(page)).toHaveAttribute('aria-busy','false');
    await expect(refs(page)).toHaveText(data.rows.map((row:any)=>row.dm_reference||row.draft_reference));
    return data;
}
async function clear(page:Page) {
    await page.getByRole('button',{name:'Clear filters',exact:true}).click();
    await expect(page).toHaveURL(/\/dashboard$/);
    await currentRows(page);
}

for(const [width,height] of [[1366,768],[1024,768],[768,1024],[390,844]]) {
    test(`ACTION01 Leads Resume/View match dashboard actions ${width}x${height}`,async({page,browserName})=>{
        await page.setViewportSize({width,height});await login(page);
        const styles = (element:Element) => {
            const css=getComputedStyle(element);
            return {background:css.backgroundColor,color:css.color,radius:css.borderRadius,
                padding:css.padding,fontSize:css.fontSize,minHeight:css.minHeight};
        };
        const dashboardStyle=await page.locator('.dashboard-row-action').first().evaluate(styles);
        expect(dashboardStyle.background).toBe('rgb(34, 88, 213)');expect(dashboardStyle.color).toBe('rgb(255, 255, 255)');
        const branch=await page.getByLabel('Authorized branch').inputValue();
        const writes:string[]=[];page.on('request',request=>{
            if(request.url().includes('/api/v1/')&&request.method()!=='GET')writes.push(request.method()+' '+new URL(request.url()).pathname);
        });
        for(const [status,action] of [['LEAD_CREATED','Resume'],['SUBMITTED','View']]) {
            const response=await page.request.get('/api/v1/applications?status='+status);expect(response.ok()).toBe(true);
            const data=await response.json();expect(data.rows.length).toBeGreaterThan(0);
            const saved=data.rows[0],reference=saved.dm_reference||saved.draft_reference;
            await page.goto('/leads?status='+status);
            await expect(page.locator('.lead-row b')).toHaveText(data.rows.map((row:any)=>row.dm_reference||row.draft_reference));
            await expect(page.locator('aside nav button.active')).toHaveText(/Leads/);
            await expect(page.getByLabel('Authorized branch')).toHaveValue(branch);
            await expect(page.locator('.workspace-stage')).toHaveAttribute('data-scene','workflow');
            const row=page.locator('.lead-row').first(),visual=row.locator('.record-action');
            await expect(visual).toHaveText(action);
            expect(await visual.evaluate(styles)).toEqual(dashboardStyle);
            await expect(row.locator('button,a,[tabindex]')).toHaveCount(0); // One native row button, no nested interactive control.
            await row.focus();await expect(row).toBeFocused();await expect(visual).toBeInViewport();
            const bounds=await visual.boundingBox();expect(bounds!.height).toBeGreaterThanOrEqual(44);
            expect(bounds!.x).toBeGreaterThanOrEqual(0);expect(bounds!.x+bounds!.width).toBeLessThanOrEqual(width);
            expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
            await page.screenshot({path:`${evidence}/${browserName}-leads-${action.toLowerCase()}-${width}x${height}.png`});
            if(action==='Resume') {
                await visual.hover();await expect(visual).toHaveCSS('background-color','rgb(23, 71, 180)');
                await visual.click(); // Clicking the visible action retains the existing row navigation.
            } else await page.keyboard.press('Enter');
            await expect(page).toHaveURL(new RegExp('/applications/'+saved.id+'$'));
            await expect(page.locator('.purchase-savebar,.documents-context-heading,.vehicle-context-heading,.finance-context-heading,.review-context-heading')).toContainText(reference);
            await page.goBack();await expect(page).toHaveURL(new RegExp('/leads\\?status='+status+'$'));
            await page.reload();await expect(page.locator('.lead-row').first().locator('.record-action')).toHaveText(action);
        }
        expect(writes).toEqual([]);
        writeFileSync(`${evidence}/${browserName}-actions-${width}x${height}.json`,JSON.stringify({width,height,branch,dashboardStyle,businessWrites:writes},null,2));
    });
}

for(const [width,height] of [[1366,768],[1920,1080],[1024,768],[768,1024],[390,844]]) {
    test(`DASHCTL01 responsive live dashboard ${width}x${height}`,async({page,browserName})=>{
        await page.setViewportSize({width,height}); await login(page);
        const data = await currentRows(page);
        await expect(page.locator('.dashboard-kpi-strip')).toHaveCount(1);
        await expect(page.locator('.dashboard-kpi-segment')).toHaveCount(4);
        await expect(page.getByRole('link',{name:'View saved purchases'}).locator('.stat')).toHaveText(BigInt(data.counts.reduce((n:number,r:any)=>n+Number(r.count),0)).toLocaleString('en-IN'));
        await expect(page.getByRole('columnheader')).toHaveText(['Reference','Customer','Status','Date/time (IST)','Action']);
        await expect(page.getByRole('button',{name:'Filters',exact:true})).toHaveAttribute('aria-expanded','true');
        await expect(page.locator('aside nav button.active')).toHaveText(/Dashboard/);
        await expect(page.locator('.workspace-stage')).toHaveAttribute('data-scene','home');
        for(const row of data.rows) {
            const tr=page.locator(`[data-purchase-id="${row.id}"]`);
            await expect(tr.locator('.masked-contact')).toContainText(row.masked_contact);
            expect(row.masked_contact).toMatch(/^•••• /);
            await expect(tr.locator('time')).toHaveText(new Date(row.updated_at).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'}));
            await expect(tr.getByRole('button')).toHaveText(/^(View|Resume)/);
        }
        const grid=await page.locator('.dashboard-kpi-strip').evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(' ').length);
        expect(grid).toBe(width>1100?4:width>520?2:1);
        if(width>1100) {
            const strip=await page.locator('.dashboard-kpi-strip').boundingBox();
            expect(strip!.height).toBeGreaterThanOrEqual(96);expect(strip!.height).toBeLessThanOrEqual(112);
        }
        expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
        await page.getByRole('button',{name:'Filters',exact:true}).focus();
        await expect(page.getByRole('button',{name:'Filters',exact:true})).toBeFocused();
        await page.keyboard.press('Space'); await expect(page.locator('#dashboard-advanced-filters')).toBeHidden();
        await page.keyboard.press('Space'); await expect(page.locator('#dashboard-advanced-filters')).toBeVisible();
        await page.evaluate(()=>scrollTo(0,0));
        await page.screenshot({path:`${evidence}/${browserName}-dashboard-${width}x${height}.png`,fullPage:true});
        const panel=await page.locator('.dashboard-recent-work').boundingBox();
        // Capture from scroll-top so the sticky app header cannot cover the panel title.
        await page.screenshot({path:`${evidence}/${browserName}-controls-${width}x${height}.png`,fullPage:true,clip:panel!});
        if(width<=1100) {
            await refs(page).first().focus();await page.keyboard.press('Tab');
            const action=page.locator('.dashboard-row-action').first();
            await expect(action).toBeFocused();await expect(action).toBeInViewport();
            await expect.poll(()=>action.evaluate(e=>{
                const button=e.getBoundingClientRect(),table=e.closest('.dashboard-results')!.getBoundingClientRect();
                return button.left>=table.left&&button.right<=table.right;
            })).toBe(true);
            // Link traversal differs with WebKit's native keyboard settings;
            // check focus recovery without requiring an exact scroll offset.
            await refs(page).first().focus();await expect(refs(page).first()).toBeFocused();
            await expect.poll(()=>refs(page).first().evaluate(e=>{
                const link=e.getBoundingClientRect(),table=e.closest('.dashboard-results')!.getBoundingClientRect();
                return link.left>=table.left&&link.right<=table.right;
            })).toBe(true);
        }
        await page.getByRole('button',{name:'Sign out',exact:true}).click();
    });
}

test('DASHCTL02 real filters individually/combined, IST dates, collapse, pagination and clear',async({page,browserName})=>{
    await page.setViewportSize({width:1440,height:900});await login(page);
    const writes:string[]=[];page.on('request',r=>{if(r.url().includes('/api/v1/')&&r.method()!=='GET')writes.push(r.method()+' '+new URL(r.url()).pathname);});
    const branch=await page.getByLabel('Authorized branch').inputValue();
    const initial=await currentRows(page), master=await(await page.request.get('/api/v1/masters')).json();
    expect(initial.hasMore).toBe(true);
    await page.getByRole('button',{name:'Next',exact:true}).click();await currentRows(page,{page:'1'});await expect(page.getByText('Page 2',{exact:true})).toBeVisible();
    const name=initial.rows[0].full_name;
    await page.getByLabel(searchLabel).fill(name);await currentRows(page,{q:name});await expect(page.getByText('Page 1',{exact:true})).toBeVisible();await clear(page);
    await page.getByRole('combobox',{name:'Status',exact:true}).selectOption('SUBMITTED');await currentRows(page,{status:'SUBMITTED'});await page.reload();await currentRows(page,{status:'SUBMITTED'});await clear(page);
    const bank=master.banks[0].id, vehicle=master.prices[0].variant_id;
    await page.getByRole('combobox',{name:'Bank',exact:true}).selectOption(bank);await currentRows(page,{bank});await clear(page);
    await page.getByRole('combobox',{name:'Vehicle',exact:true}).selectOption(vehicle);await currentRows(page,{vehicle});await clear(page);
    const day=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(initial.rows[0].created_at));
    await page.getByLabel('Created from (IST)',{exact:true}).fill(day);const from=await currentRows(page,{from:day});
    for(const row of from.rows)expect(Date.parse(row.created_at)).toBeGreaterThanOrEqual(Date.parse(day+'T00:00:00+05:30'));
    await clear(page);await page.getByLabel('Created through (IST)',{exact:true}).fill(day);const through=await currentRows(page,{to:day});
    for(const row of through.rows)expect(Date.parse(row.created_at)).toBeLessThan(Date.parse(day+'T00:00:00+05:30')+86400000);
    await page.getByLabel('Created from (IST)',{exact:true}).fill(day);await page.getByRole('combobox',{name:'Vehicle',exact:true}).selectOption(vehicle);await page.getByRole('combobox',{name:'Bank',exact:true}).selectOption(bank);
    await page.getByRole('combobox',{name:'Status',exact:true}).selectOption('LEAD_CREATED');await page.getByLabel(searchLabel).fill(name);
    const combined={q:name,status:'LEAD_CREATED',bank,vehicle,from:day,to:day};await currentRows(page,combined);
    const toggle=page.getByRole('button',{name:/^Filters/});await expect(toggle).toContainText('4');await toggle.click();
    await expect(page.locator('#dashboard-advanced-filters')).toBeHidden();await currentRows(page,combined);await toggle.click();
    await expect(page.getByRole('combobox',{name:'Bank',exact:true})).toHaveValue(bank);await expect(page.getByRole('combobox',{name:'Vehicle',exact:true})).toHaveValue(vehicle);await expect(page.getByLabel('Created from (IST)',{exact:true})).toHaveValue(day);
    await clear(page);await expect(page.getByLabel(searchLabel)).toHaveValue('');await expect(page.getByRole('combobox',{name:'Status',exact:true})).toHaveValue('');
    for(const label of ['Bank','Vehicle'])await expect(page.getByRole('combobox',{name:label,exact:true})).toHaveValue('');
    for(const label of ['Created from (IST)','Created through (IST)'])await expect(page.getByLabel(label,{exact:true})).toHaveValue('');
    await expect(page.getByLabel('Authorized branch')).toHaveValue(branch);
    await page.getByLabel(searchLabel).fill('no-match-dashboard-controls');await currentRows(page,{q:'no-match-dashboard-controls'});await expect(page.getByText('No purchases match this view. Create an application to begin.')).toBeVisible();
    expect(writes).toEqual([]);writeFileSync(`${evidence}/${browserName}-filter-evidence.json`,JSON.stringify({branch,bank,vehicle,day,combined,initialCount:initial.rows.length,hasMore:initial.hasMore,fromRows:from.rows.length,throughRows:through.rows.length,businessWrites:writes},null,2));
});

test('DASHCTL03 pending/error/retry and out-of-order searches cannot replace current results',async({page})=>{
    await login(page);
    const initial=await currentRows(page);
    const reference=initial.rows[0].dm_reference||initial.rows[0].draft_reference;
    for(const outcome of ['success','failure']) {
        let release:(()=>void)|undefined;let held=false, finished=false;
        await page.route('**/api/v1/applications?**',async(route:Route)=>{
            if(new URL(route.request().url()).searchParams.get('q')==='held-old-search') {
                const response=outcome==='success'?await route.fetch():undefined;
                held=true;await new Promise<void>(resolve=>{release=resolve;});
                if(response)await route.fulfill({response});
                else await route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({message:'Old search failure must be ignored.'})});
                finished=true;
            } else await route.continue();
        });
        await page.getByLabel(searchLabel).fill('held-old-search');await expect.poll(()=>held).toBe(true);
        await expect(page.getByText('Updating purchases…',{exact:true})).toBeVisible();await expect(refs(page)).toHaveCount(0);
        await page.getByLabel(searchLabel).fill(reference);await currentRows(page,{q:reference});release!();
        await expect.poll(()=>finished).toBe(true);await expect(page.locator('.error[role=alert]')).toHaveCount(0);await currentRows(page,{q:reference});
        await page.unroute('**/api/v1/applications?**');
    }
    let fail=true;
    await page.route('**/api/v1/applications?**',async route=>{
        if(fail) await route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({message:'Temporary test service failure. Try again.'})});else await route.continue();
    });
    await page.getByLabel(searchLabel).fill('');await expect(page.locator('.error[role=alert]')).toContainText('Purchases could not be loaded.');await expect(page.locator('.error[role=alert]')).toBeFocused();
    await expect(refs(page)).toHaveCount(0);await expect(page.getByText('No purchases match this view. Create an application to begin.')).toHaveCount(0);
    fail=false;await page.getByRole('button',{name:'Retry loading',exact:true}).click();await currentRows(page);await expect(page.locator('.error[role=alert]')).toHaveCount(0);
});

test('DASHCTL05 authenticated branch counts and cross-tenant record denial remain enforced',async({page})=>{
    await login(page);const primary=await currentRows(page),primarySession=await(await page.request.get('/api/v1/session')).json();
    const reference=primary.rows[0].dm_reference||primary.rows[0].draft_reference;
    await page.getByRole('button',{name:'Sign out',exact:true}).click();
    expect((await page.request.get('/api/v1/applications')).status()).toBe(401);
    await expect(page).toHaveURL(/\/$/);await page.goto('/');
    await page.getByLabel('Username').fill('boundary');await page.getByLabel('Password',{exact:true}).fill(cfg.boundaryPassword);
    await page.getByRole('button',{name:'Sign in to workspace',exact:true}).click();await expect(page.getByRole('heading',{name:'Recent work',exact:true})).toBeVisible();
    const boundary=await currentRows(page),session=await(await page.request.get('/api/v1/session')).json();
    expect(session.branch).not.toBe(primarySession.branch);
    await expect(page.getByRole('link',{name:'View saved purchases'}).locator('.stat')).toHaveText(BigInt(boundary.counts.reduce((n:number,r:any)=>n+Number(r.count),0)).toLocaleString('en-IN'));
    await page.getByLabel(searchLabel).fill(reference);const deniedSearch=await currentRows(page,{q:reference});expect(deniedSearch.rows).toHaveLength(0);
    expect([403,404]).toContain((await page.request.get('/api/v1/applications/'+primary.rows[0].id)).status());
    await page.getByRole('button',{name:'Sign out',exact:true}).click();
});

test('DASHCTL04 saved Resume/View actions keep the application route and theme',async({page})=>{
    await login(page);
    // Existing saved records only; no new customer, quotation, lead or delivery is created.
    for(const [status,action] of [['LEAD_CREATED','Resume'],['SUBMITTED','View']]) {
        await page.getByRole('combobox',{name:'Status',exact:true}).selectOption(status);const data=await currentRows(page,{status});expect(data.rows.length).toBeGreaterThan(0);
        const row=data.rows[0], reference=row.dm_reference||row.draft_reference;
        await page.getByRole('button',{name:`${action} ${reference}`,exact:true}).click();
        await expect(page).toHaveURL(new RegExp('/applications/'+row.id+'$'));await expect(page.locator('.workspace-stage')).toHaveAttribute('data-scene','workflow');
        await expect(page.locator('.purchase-savebar,.documents-context-heading,.vehicle-context-heading,.finance-context-heading,.review-context-heading')).toContainText(reference);
        if(status==='SUBMITTED')await expect(page.getByRole('button',{name:'Submit to Dealer CRM',exact:true})).toHaveCount(0);
        await page.reload();await expect(page.locator('.purchase-savebar,.documents-context-heading,.vehicle-context-heading,.finance-context-heading,.review-context-heading')).toContainText(reference);
        await page.locator('aside').getByRole('button',{name:/Dashboard/}).click();await currentRows(page);
    }
});

for(const [width,height] of [[1366,768],[768,1024]]) {
    test(`DASHCTL06 signed-in root restores the compact dashboard ${width}x${height}`,async({page,browserName})=>{
        await page.setViewportSize({width,height});await login(page);
        const branch=await page.getByLabel('Authorized branch').inputValue();
        const writes:string[]=[];
        page.context().on('request',r=>{if(r.url().includes('/api/v1/')&&r.method()!=='GET')writes.push(r.method()+' '+new URL(r.url()).pathname);});
        // Reopening the bookmarked base URL with an existing session used to
        // fall through to the legacy list rather than the dashboard layout.
        await page.goto('/?status=LEAD_CREATED');
        await expect(page).toHaveURL(/\/dashboard\?status=LEAD_CREATED$/);
        const data=await currentRows(page,{status:'LEAD_CREATED'});
        await expect(page.locator('.dashboard-kpi-strip')).toHaveCount(1);
        await expect(page.locator('.lead-row')).toHaveCount(0);
        await expect(page.locator('aside nav button[aria-current=page]')).toHaveText(/Dashboard/);
        await expect(page.locator('.workspace-stage')).toHaveAttribute('data-scene','home');
        await expect(page.getByLabel('Authorized branch')).toHaveValue(branch);
        await expect(page.getByRole('columnheader')).toHaveText(['Reference','Customer','Status','Date/time (IST)','Action']);
        await page.reload();await currentRows(page,{status:'LEAD_CREATED'});
        const row=data.rows[0],reference=row.dm_reference||row.draft_reference;
        await expect(page.locator('.dashboard-row-action').first()).toHaveCSS('background-color','rgb(34, 88, 213)');
        await page.evaluate(()=>scrollTo(0,0));
        await page.screenshot({path:`${evidence}/${browserName}-root-restored-${width}x${height}.png`,fullPage:true});
        await page.getByRole('button',{name:`Resume ${reference}`,exact:true}).click();
        await expect(page).toHaveURL(new RegExp('/applications/'+row.id+'$'));
        await expect(page.locator('.purchase-savebar,.documents-context-heading,.vehicle-context-heading,.finance-context-heading,.review-context-heading')).toContainText(reference);
        await page.goBack();await expect(page).toHaveURL(/\/dashboard\?status=LEAD_CREATED$/);await currentRows(page,{status:'LEAD_CREATED'});
        const reopened=await page.context().newPage();await reopened.goto('/');
        await expect(reopened).toHaveURL(/\/dashboard$/);
        await expect(reopened.locator('.dashboard-kpi-strip')).toHaveCount(1);
        await expect(reopened.getByLabel('Authorized branch')).toHaveValue(branch);await reopened.close();
        expect(writes).toEqual([]);
        await page.getByRole('button',{name:'Sign out',exact:true}).click();await expect(page).toHaveURL(/\/$/);
        await page.reload();await expect(page.getByLabel('Username')).toBeVisible();
        await expect(page.locator('.dashboard-kpi-strip')).toHaveCount(0);
        expect((await page.request.get('/api/v1/applications')).status()).toBe(401);
    });
}
