import {test,expect,type Page} from '@playwright/test';
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
const cfg=JSON.parse(readFileSync('.local/bootstrap.json','utf8'));
const root='test-results/login-layout-20261128';mkdirSync(root+'/screenshots',{recursive:true});
const username=(page:Page)=>page.getByLabel('Username',{exact:true});
const password=(page:Page)=>page.getByLabel('Password',{exact:true});
const submit=(page:Page)=>page.getByRole('button',{name:'Sign in to workspace',exact:true});
async function open(page:Page){await page.goto('/');await expect(page.getByRole('heading',{name:'Welcome to your showroom'})).toBeVisible();}
async function fill(page:Page){await username(page).fill('riya');await password(page).fill(cfg.demoPassword);}
async function dashboard(page:Page){await expect(page.getByRole('heading',{name:'A clear view of your day.'})).toBeVisible();await expect(page).toHaveURL(/\/dashboard$/);}
async function geometry(page:Page){return page.evaluate(()=>{const r=(s:string)=>{const b=document.querySelector(s)!.getBoundingClientRect();return {x:b.x,y:b.y,width:b.width,height:b.height,bottom:b.bottom,right:b.right};};return {width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,scale:visualViewport?.scale,card:r('.login-card'),button:r('.login-submit'),brand:r('.login-brand'),scene:getComputedStyle(document.querySelector('.login-showroom')!).backgroundImage};});}
for(const [width,height] of [[1672,941],[1920,1080],[1366,768],[1024,768],[768,1024],[390,844]])test(`LOGIN01 empty composition ${width}x${height}`,async({page,browserName})=>{
    await page.setViewportSize({width,height});await open(page);
    await expect(username(page)).toBeEmpty();await expect(password(page)).toBeEmpty();await expect(page.locator('.login-card').getByRole('alert')).toHaveCount(0);
    await expect(page.locator('aside,.app-header,.header-journey')).toHaveCount(0);
    await expect(page.locator('main')).not.toContainText('.local/');await expect(page.getByText('Use your assigned demo account.')).toBeVisible();
    await expect(username(page)).toHaveAttribute('autocomplete','username');await expect(password(page)).toHaveAttribute('autocomplete','current-password');await expect(password(page)).toHaveAttribute('type','password');
    const image=await page.request.get('/scenery/login-showroom.webp');expect(image.ok()).toBe(true);expect(image.headers()['content-type']).toContain('image/webp');
    const g=await geometry(page);expect(g.scrollWidth).toBeLessThanOrEqual(width);expect(g.scale).toBe(1);expect(g.scene).toContain('login-showroom.webp');expect(g.card.right).toBeLessThanOrEqual(width);expect(g.button.height).toBeGreaterThanOrEqual(50);
    if(width===1672){expect(g.card.width).toBeGreaterThanOrEqual(430);expect(g.card.width).toBeLessThanOrEqual(520);expect(g.card.bottom).toBeLessThanOrEqual(height);expect(g.button.bottom).toBeLessThanOrEqual(height);}
    await page.screenshot({path:`${root}/screenshots/${browserName}-${width}-${height}.png`,fullPage:true});writeFileSync(`${root}/${browserName}-${width}-${height}.json`,JSON.stringify(g,null,2));
});
test('LOGIN02 keyboard Enter sign-in, session reuse and unchanged authenticated shell',async({page,browserName})=>{
    await open(page);await page.keyboard.press('Tab');await expect(username(page)).toBeFocused();
    expect(await username(page).evaluate(e=>getComputedStyle(e).outlineStyle)).not.toBe('none');await username(page).fill('riya');
    await page.keyboard.press('Tab');await expect(password(page)).toBeFocused();await password(page).fill(cfg.demoPassword);
    await page.keyboard.press('Tab');await expect(submit(page)).toBeFocused();await page.keyboard.press('Enter');await dashboard(page);
    await expect(page.locator('.workspace-stage')).toHaveAttribute('data-scene','home');await expect(page.locator('.dashboard-kpi-strip')).toBeVisible();await expect(page.locator('.header-journey')).toBeVisible();await expect(page.locator('.login-page')).toHaveCount(0);
    await page.goto('/?status=LEAD_CREATED');await expect(page).toHaveURL(/\/dashboard\?status=LEAD_CREATED$/);await expect(page.locator('.dashboard-kpi-strip')).toBeVisible();
    await page.getByRole('button',{name:/New application/}).click();await expect(page.getByRole('heading',{name:'Customer Details'})).toBeVisible();await expect(page.locator('.workspace-stage')).toHaveAttribute('data-scene','workflow');
    await expect(page.getByLabel('Mobile Number / Aadhaar Number / PAN Number')).toHaveCSS('font-size','16px');
    await page.screenshot({path:`${root}/screenshots/${browserName}-authenticated.png`,fullPage:true});
    await page.getByRole('button',{name:'Sign out',exact:true}).click();await expect(username(page)).toBeEmpty();await expect(password(page)).toBeEmpty();await expect(page.locator('.login-card').getByRole('alert')).toHaveCount(0);
});
test('LOGIN03 required inputs and actual invalid-account response',async({page})=>{
    await open(page);let requests=0;page.on('request',r=>{if(r.url().endsWith('/session/login'))requests++;});
    await submit(page).click();expect(requests).toBe(0);await expect(username(page)).toHaveAttribute('aria-invalid','true');
    await username(page).fill('login-layout-unknown');await password(page).fill('invalid-demo-input');await submit(page).click();
    await expect(page.locator('.login-card').getByRole('alert')).toHaveText('Invalid or unavailable demo account.');await expect(submit(page)).toBeEnabled();await expect(username(page)).toHaveValue('login-layout-unknown');
    expect(requests).toBe(1);await expect(page.locator('.login-page')).toBeVisible();
});
test('LOGIN04 pending form deduplicates repeated Enter and recovers server error',async({page})=>{
    await open(page);let calls=0,release!:()=>void;const held=new Promise<void>(r=>release=r);
    await page.route('**/api/v1/session/login',async route=>{calls++;await held;await route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({message:'Sign-in service temporarily unavailable. Please retry.'})});});
    await fill(page);await submit(page).click();await expect(page.getByRole('button',{name:'Signing in…'})).toBeDisabled();
    await page.locator('form').evaluate((form:HTMLFormElement)=>{form.requestSubmit();form.requestSubmit();});expect(calls).toBe(1);release();
    await expect(page.locator('.login-card').getByRole('alert')).toContainText('temporarily unavailable');await expect(submit(page)).toBeEnabled();await expect(username(page)).toHaveValue('riya');
    await page.unroute('**/api/v1/session/login');await submit(page).click();await dashboard(page);
});
test('LOGIN05 network failure, supported account errors and recovery',async({page,browserName})=>{
    await open(page);await fill(page);await page.route('**/api/v1/session/login',route=>route.abort('failed'));await submit(page).click();
    await expect(page.locator('.login-card').getByRole('alert')).toContainText('Connection interrupted');await expect(submit(page)).toBeEnabled();await page.unroute('**/api/v1/session/login');
    // UI-only transport fixtures; actual lockout/assignment rules are unchanged server code.
    for(const [status,message] of [[401,'Invalid or unavailable demo account.'],[400,'No active branch assignment. Ask the demo owner to review this account.']] as const){
        await page.route('**/api/v1/session/login',route=>route.fulfill({status,contentType:'application/json',body:JSON.stringify({message})}));
        await submit(page).click();await expect(page.locator('.login-card').getByRole('alert')).toHaveText(message);await expect(submit(page)).toBeEnabled();await page.unroute('**/api/v1/session/login');
    }
    await page.screenshot({path:`${root}/screenshots/${browserName}-recoverable-error.png`,fullPage:true});await submit(page).click();await dashboard(page);
});
test('LOGIN06 rejected saved session shows genuine expiry state',async({page,context})=>{
    await open(page);await fill(page);await submit(page).click();await dashboard(page);
    const saved=await context.cookies(),csrf=saved.find(x=>x.name==='dm_csrf')!.value;
    const response=await page.request.post('/api/v1/session/logout',{headers:{Origin:'http://localhost:7180','X-CSRF-Token':csrf}});expect(response.ok()).toBe(true);
    // Replay only this test's revoked session: actual server rejects it, no fake expiry event.
    await context.addCookies(saved);await page.reload();await expect(page.locator('.login-card').getByRole('alert')).toHaveText('Your session expired. Sign in to resume saved work.');
    await expect(password(page)).toBeEmpty();await fill(page);await submit(page).click();await dashboard(page);
});
test('LOGIN07 missing artwork and short mobile viewport remain usable',async({page,browserName})=>{
    await page.setViewportSize({width:390,height:480});await page.route('**/scenery/login-showroom.webp',route=>route.abort());await open(page);
    await password(page).focus();await expect(password(page)).toBeInViewport();await submit(page).scrollIntoViewIfNeeded();await expect(submit(page)).toBeInViewport();
    const g=await geometry(page);expect(g.scrollWidth).toBeLessThanOrEqual(390);expect(await page.locator('.login-page').evaluate(e=>getComputedStyle(e).backgroundColor)).toBe('rgb(237, 245, 255)');
    await page.screenshot({path:`${root}/screenshots/${browserName}-missing-artwork-mobile.png`,fullPage:true});await fill(page);await password(page).press('Enter');await dashboard(page);
});
