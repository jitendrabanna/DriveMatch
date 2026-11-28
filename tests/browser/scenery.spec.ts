import {pdf} from '../optional-attachment-helper';
import {test, expect, type Page} from '@playwright/test';
import {readFileSync, mkdirSync, writeFileSync} from 'node:fs';

const cfg = JSON.parse(readFileSync('.local/bootstrap.json', 'utf8'));
const evidence = process.env.SCENERY_EVIDENCE_DIR || 'test-results/visual-shell-20261127';
mkdirSync(evidence, {recursive: true});
async function login(page: Page) {
    await page.goto('/');
    await page.getByLabel('Username').fill('riya');
    await page.getByLabel('Password', {exact: true}).fill(cfg.demoPassword);
    await page.getByRole('button', {name: 'Sign in to workspace', exact: true}).click();
    await expect(page.getByRole('heading', {name: 'A clear view of your day.'})).toBeVisible();
}
async function noOverflow(page: Page) {
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
}
async function scene(page: Page, name: string) {
    await expect(page.locator('.workspace-stage')).toHaveAttribute('data-scene', name);
    const url = name === 'home' ? 'home-vehicle-showroom-v2.webp' : 'workflow-consultation.webp';
    expect(await page.locator('.workspace-stage').evaluate(e => getComputedStyle(e, '::before').backgroundImage)).toContain(url);
}
async function shot(page: Page, browser: string, name: string) {
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({path: `${evidence}/${browser}-${name}.png`});
}
for (const [width, height] of [[1366,768],[1920,1080],[1024,768],[768,1024],[390,844]]) {
    test(`SCENERY responsive route/theme and live controls ${width}x${height}`, async ({page, browserName}) => {
        await page.setViewportSize({width, height}); await login(page); await scene(page, 'home');
        await expect(page.locator('aside nav button.active')).toHaveText(/Dashboard/);
        await expect(page.getByRole('button', {name: 'Sign out', exact: true})).toBeVisible();
        await expect(page.locator('.dashboard-kpi-strip')).toHaveCount(1);
        await expect(page.locator('.dashboard-kpi-segment')).toHaveCount(4);
        const counts = await (await page.request.get('/api/v1/dashboard')).json();
        const total = counts.counts.reduce((n:number, row:any) => n + Number(row.count), 0);
        await expect(page.getByRole('link', {name: 'View saved purchases'}).locator('.stat')).toHaveText(BigInt(total).toLocaleString('en-IN'));
        expect(await page.locator('.card').first().evaluate(e => getComputedStyle(e).backgroundColor)).toBe('rgb(255, 255, 255)');
        if (width > 1200) {
            await expect(page.locator('.header-journey')).toBeVisible();
            const header = await page.locator('header').boundingBox(); expect(header!.height).toBe(88);
            const car = await page.locator('.header-journey').boundingBox();
            const badge = await page.locator('header > .badge').boundingBox();
            const account = await page.locator('.identity').boundingBox();
            expect(car!.x).toBeGreaterThanOrEqual(badge!.x + badge!.width);
            expect(car!.x + car!.width).toBeLessThanOrEqual(account!.x);
        } else await expect(page.locator('.header-journey')).toBeHidden();
        await noOverflow(page); await shot(page, browserName, `dashboard-${width}x${height}`);
        await page.getByRole('button', {name: /Leads/}).click(); await scene(page, 'workflow');
        await expect(page.locator('aside nav button.active')).toHaveText(/Leads/);
        await page.reload(); await scene(page, 'workflow');
        await page.getByRole('button', {name: 'New application', exact: false}).click();
        const input = page.getByLabel('Mobile Number / Aadhaar Number / PAN Number');
        await input.fill('not-an-identifier'); await input.press('Enter');
        await expect(page.locator('#customer-identifier-error')).toBeVisible();
        await expect(input).toHaveAttribute('aria-invalid', 'true');
        await expect(input).toBeFocused();
        await expect(page.getByRole('button', {name: 'Continue to Vehicle'})).toHaveCount(0);
        await noOverflow(page); await shot(page, browserName, `customer-error-${width}x${height}`);
        await input.fill('0000000001'); await input.press('Enter');
        await expect(page.getByText('Asha', {exact: true})).toBeVisible();
        await expect(page.getByRole('button', {name: 'Continue to Vehicle'})).toBeEnabled();
        await scene(page, 'workflow'); await noOverflow(page);
        await shot(page, browserName, `customer-${width}x${height}`);
        await page.getByRole('button', {name: /Dashboard/}).click(); await scene(page, 'home');
        await page.goBack(); await scene(page, 'workflow');
        await page.getByRole('button', {name: 'Sign out', exact: true}).click();
        await expect(page.locator('.header-journey')).toHaveCount(0);
    });
}

test('SCENERY actual movement, pause, still fallback and reduced motion', async ({page, browserName}) => {
    await page.setViewportSize({width:1366, height:768}); await page.emulateMedia({reducedMotion:'no-preference'}); await login(page);
    const car = page.locator('.header-suv-travel');
    await expect(car.locator('img')).toHaveJSProperty('complete', true);
    await expect(car.locator('img')).not.toHaveJSProperty('naturalWidth', 0);
    expect(await car.evaluate(e => getComputedStyle(e).animationDuration)).toBe('10s');
    const branding = await page.locator('header .brand').boundingBox();
    const account = await page.locator('.logout').boundingBox();
    const wheels = car.locator('.header-suv-wheel');
    await expect(wheels).toHaveCount(2);
    const wheelTransforms = () => wheels.evaluateAll(elements => elements.map(e => getComputedStyle(e).transform));
    const wheelStart = await wheelTransforms();
    await expect.poll(wheelTransforms).not.toEqual(wheelStart);
    const regionWidth = (await page.locator('.header-journey').boundingBox())!.width;
    const wheelDuration = await wheels.first().evaluate(e => parseFloat(getComputedStyle(e).animationDuration));
    expect(wheelDuration).toBeCloseTo(10 * Math.PI * (90 * 62 / 194) / (regionWidth + 200), 3);
    const start = await car.evaluate(e => e.getBoundingClientRect().x);
    await expect.poll(async () => Math.abs(await car.evaluate(e => e.getBoundingClientRect().x) - start)).toBeGreaterThan(15);
    await page.getByRole('button', {name:'Pause header animation'}).click();
    await expect(car).toHaveCSS('animation-play-state', 'paused');
    for (const wheel of await wheels.all()) await expect(wheel).toHaveCSS('animation-play-state', 'paused');
    // CSS pause reaches the compositor at the next frame; await that commit.
    await car.evaluate(e => Promise.all(e.getAnimations({subtree:true}).map(animation => animation.ready)));
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const paused = await car.evaluate(e => e.getBoundingClientRect().x);
    const wheelPaused = await wheelTransforms();
    await page.waitForTimeout(350);
    expect(await car.evaluate(e => e.getBoundingClientRect().x)).toBeCloseTo(paused, 1);
    expect(await wheelTransforms()).toEqual(wheelPaused);
    expect(await page.locator('header .brand').boundingBox()).toEqual(branding);
    expect(await page.locator('.logout').boundingBox()).toEqual(account);
    await shot(page, browserName, 'header-paused');
    await page.locator('header').screenshot({path:`${evidence}/${browserName}-rolling-wheels-paused.png`});
    await page.getByRole('button', {name:'Resume header animation'}).click();
    await expect(car).toHaveCSS('animation-play-state', 'running');
    await expect.poll(wheelTransforms).not.toEqual(wheelPaused);
    await page.emulateMedia({reducedMotion:'reduce'});
    await expect(car).toHaveCSS('animation-name','none');
    await expect(car.locator('.header-suv-wheel-layer')).toBeHidden();
    for (const wheel of await wheels.all()) await expect(wheel).toHaveCSS('animation-name', 'none');
    await expect(page.locator('.header-motion-control')).toBeHidden();
    await expect(car.locator('img')).toBeVisible();
    const reduced = await car.evaluate(e => e.getBoundingClientRect().x);
    await page.waitForTimeout(350);
    expect(await car.evaluate(e => e.getBoundingClientRect().x)).toBe(reduced);
    await shot(page, browserName, 'header-reduced-motion');
    writeFileSync(`${evidence}/${browserName}-motion.json`, JSON.stringify({durationSeconds:10,start,paused,reduced,brandingStationary:true,accountStationary:true,format:'original alpha WebP + CSS translation and rotating photo-rim layers',wheelDurationSeconds:wheelDuration,wheelStart,wheelPaused,bothWheelsStopAndResume:true,reducedMotion:'original still; wheel layers hidden and all animation stopped'}, null, 2));
});

test('SCENERY unavailable artwork leaves navigation and customer lookup usable', async ({page, browserName}) => {
    await page.setViewportSize({width:1366,height:768});
    await page.route('**/scenery/**', route => route.abort());
    await login(page); await noOverflow(page);
    await expect(page.locator('.header-suv-vehicle')).toBeHidden();
    await expect(page.getByRole('link', {name:'View saved purchases'})).toBeVisible();
    await page.getByRole('button', {name:'New application',exact:false}).click();
    const field=page.getByLabel('Mobile Number / Aadhaar Number / PAN Number');
    await field.fill('0000000001'); await field.press('Enter');
    await expect(page.getByText('Asha',{exact:true})).toBeVisible();
    await expect(page.getByRole('button',{name:'Continue to Vehicle'})).toBeEnabled();
    await shot(page,browserName,'missing-artwork');
});

test('SCENERY persisted customer-to-review smoke, five steps, no outbound submission', async ({page, browserName}) => {
    await page.setViewportSize({width:1366,height:768}); await login(page);
    let submits=0; page.on('request',r=>{if(r.method()==='POST' && /\/submit$/.test(r.url()))submits++;});
    await page.getByRole('button',{name:'New application',exact:false}).click();
    const field=page.getByLabel('Mobile Number / Aadhaar Number / PAN Number');
    await field.fill('0000000001'); await field.press('Enter');
    await page.getByRole('button',{name:'Continue to Vehicle'}).click();
    await expect(page.getByRole('heading',{name:'Choose a vehicle',exact:true})).toBeVisible();
    const appId=page.url().split('/applications/')[1].split('?')[0];
    await page.getByRole('radio',{name:/Maruti Suzuki Swift/}).check();
    await page.getByRole('button',{name:'Continue to Finance'}).click();
    await expect(page.getByRole('heading',{name:'HDFC Bank',exact:true})).toBeVisible();
    await page.locator('.finance-offers .card').first().getByRole('radio').check();
    await expect(page.getByRole('button',{name:/Confirm selection & create lead/})).toBeEnabled();
    await page.getByRole('button',{name:/Confirm selection & create lead/}).click();
    await expect(page.getByRole('heading',{name:'Documents for this purchase'})).toBeVisible();
    await page.locator('.documents-step input[type=file]').setInputFiles({name:'showroom-support.pdf',mimeType:'application/pdf',buffer:await pdf('SHOWROOM SUPPORT')});
    await expect(page.locator('.attachment-file strong')).toHaveText('showroom-support.pdf',{timeout:60000});
    await expect(page.getByRole('button',{name:'Review submission →',exact:true})).toBeEnabled();
    for(let step=0;step<5;step++){
        await page.goto(`/applications/${appId}?step=${step}`); await scene(page,'workflow');
        await expect(page.locator('.stepper button')).toHaveCount(5);
        await expect(page.locator('aside nav button.active')).toHaveText(/Leads/);
    }
    const submit=page.getByRole('button',{name:'Submit to Dealer CRM',exact:true});
    await expect(submit).toBeEnabled();
    for(const [width,height] of [[1366,768],[1920,1080],[1024,768],[768,1024],[390,844]]) {
        await page.setViewportSize({width,height}); await noOverflow(page); await shot(page,browserName,`review-${width}x${height}`);
    }
    await page.reload(); await expect(submit).toBeEnabled();
    const saved=await(await page.request.get('/api/v1/applications/'+appId)).json();
    expect(saved.app.last_submitted_at).toBeNull();expect(saved.deliveries).toHaveLength(0);expect(submits).toBe(0);
    writeFileSync(`${evidence}/${browserName}-smoke.json`,JSON.stringify({applicationId:appId,reference:saved.app.dm_reference,documents:saved.documents.length,readyForSubmission:true,submissions:submits,deliveries:saved.deliveries.length},null,2));
});
