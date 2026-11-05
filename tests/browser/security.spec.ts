import {test,expect,Page} from '@playwright/test';
import {readFileSync} from 'node:fs';
const cfg=JSON.parse(readFileSync('.local/bootstrap.json','utf8'));
const fixture=JSON.parse(readFileSync('test-results/security-fixtures.json','utf8'));
async function login(page:Page) {await page.goto('/');await page.getByLabel('Demo username').fill('boundary');await page.getByLabel('Password',{exact:true}).fill(cfg.boundaryPassword);await page.getByRole('button',{name:'Sign in to workspace',exact:true}).click();await expect(page.getByRole('heading',{name:'A clear view of your day.'})).toBeVisible();}
test('S9-UI1 offline actions do not dispatch; reconnect reads server state only',async({page,browserName})=>{
 await login(page);await page.setViewportSize({width:390,height:844});await page.goto(`/applications/${fixture.application}?step=4`);
 await page.getByRole('button',{name:'Accept dealer sharing',exact:true}).click();await page.getByRole('button',{name:'Accept bank sharing',exact:true}).click();
 const submit=page.getByRole('button',{name:'Submit to both local destinations'});await expect(submit).toBeEnabled();
 const posts:string[]=[];page.on('request',r=>{if(r.method()==='POST')posts.push(r.url());});
 await page.context().setOffline(true);await expect(page.getByText('Connection lost.',{exact:true})).toBeVisible();await submit.click();
 await expect(page.getByText(/Last confirmed save:/)).toBeVisible();await page.screenshot({path:`test-results/screenshots/security-offline-${browserName}.png`,fullPage:true});
 await page.context().setOffline(false);await expect(page.getByText('Connected. Server-saved state reloaded; no upload or submission was resent.')).toBeVisible();
 expect(posts).toHaveLength(0);const saved=await(await page.request.get('/api/v1/applications/'+fixture.application)).json();expect(saved.app.last_submitted_at).toBeNull();expect(saved.deliveries).toHaveLength(0);
});
test('S9-UI2 logout clears other tabs and back navigation; no persistent private browser stores',async({page,context})=>{
 await login(page);await page.goto(`/applications/${fixture.application}?step=3`);await expect(page.getByRole('button',{name:'Review exact version'}).first()).toBeVisible();
 const other=await context.newPage();await other.goto(`/applications/${fixture.application}?step=3`);await expect(other.getByRole('button',{name:'Review exact version'}).first()).toBeVisible();
 await page.getByRole('button',{name:'Sign out',exact:true}).click();await expect(other.getByRole('heading',{name:'Welcome to your showroom'})).toBeVisible();await expect(other.locator('.documents')).toHaveCount(0);
 expect((await other.request.get('/api/v1/documents/'+fixture.document+'/original')).status()).toBe(401);
 await other.goBack();await other.goto(`/applications/${fixture.application}`);await expect(other.getByRole('heading',{name:'Welcome to your showroom'})).toBeVisible();
 const stores=await other.evaluate(async()=>({local:Object.keys(localStorage),session:Object.keys(sessionStorage),caches:await caches.keys(),workers:(await navigator.serviceWorker.getRegistrations()).length,databases:typeof indexedDB.databases==='function'?(await indexedDB.databases()).length:0}));
 expect(stores).toEqual({local:[],session:[],caches:[],workers:0,databases:0});await other.close();
});
test('S9-UI3 transport loss while browser reports online has explicit recovery and private response headers',async({page,browserName})=>{
 await login(page);await page.goto(`/applications/${fixture.application}?step=5`);await expect(page.locator('.workspace')).toBeVisible();
 await page.route('**/api/v1/masters',route=>route.abort('failed'));
 await expect(page.getByRole('button',{name:'Reconnect and reload saved state'})).toBeVisible({timeout:10000});
 expect(await page.evaluate(()=>navigator.onLine)).toBe(true);
 await page.unroute('**/api/v1/masters');const posts:string[]=[];page.on('request',r=>{if(r.method()==='POST')posts.push(r.url());});
 await page.getByRole('button',{name:'Reconnect and reload saved state'}).click();await expect(page.getByText('Connected. Server-saved state reloaded; no upload or submission was resent.')).toBeVisible();expect(posts).toHaveLength(0);
 const file=await page.request.get('/api/v1/documents/'+fixture.document+'/preview');expect(file.status()).toBe(200);expect(file.headers()['cache-control']).toContain('no-store');expect(file.headers()['cross-origin-resource-policy']).toBe('same-origin');
 await page.screenshot({path:`test-results/screenshots/security-reconnected-${browserName}.png`,fullPage:true});
});
