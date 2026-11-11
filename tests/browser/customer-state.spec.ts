import {test,expect,type Page} from '@playwright/test';
import {readFileSync,mkdirSync} from 'node:fs';
const cfg=JSON.parse(readFileSync('.local/bootstrap.json','utf8')),root=process.env.DM_TEST_EVIDENCE_DIR||'test-results/customer-state-20261105';
const input=(page:Page)=>page.getByLabel('Mobile Number / Aadhaar Number / PAN Number');
const next=(page:Page)=>page.getByRole('button',{name:'Continue to Vehicle'});
async function login(page:Page){await page.goto('/');await page.getByLabel('Demo username').fill('riya');await page.getByLabel('Password',{exact:true}).fill(cfg.demoPassword);await page.getByRole('button',{name:'Sign in to workspace'}).click();await page.getByRole('button',{name:/New application/}).click();}
for(const [width,height] of [[390,844],[768,1024],[1024,768],[1440,900],[1920,1080]])test(`Read-only search and saved identity restored at ${width}x${height}`,async({page,browserName})=>{
 await page.setViewportSize({width,height});await login(page);let saves=0;page.on('request',r=>{if(r.url().endsWith('/customer-lookups/continue'))saves++;});
 for(const identifier of ['0000000001','000000000001','demoa0001a']){await input(page).fill(identifier);const response=page.waitForResponse(r=>r.url().endsWith('/customer-lookups'));await input(page).press('Enter');const preview=await(await response).json();expect(preview.app).toBeUndefined();expect(preview.id).toBeUndefined();await expect(page.getByRole('region',{name:'Customer Profile',exact:true}).getByText('Asha',{exact:true})).toBeVisible();}
 expect(saves).toBe(0);await page.reload();await expect(input(page)).toHaveValue('');await expect(next(page)).toHaveCount(0);expect(saves).toBe(0);
 await input(page).fill('demoa0001a');await input(page).press('Enter');await expect(next(page)).toBeEnabled();await next(page).click();await expect(page.getByRole('heading',{name:'Choose a vehicle',exact:true})).toBeVisible();expect(saves).toBe(1);
 const id=new URL(page.url()).pathname.split('/').pop();let saved=await(await page.request.get('/api/v1/applications/'+id)).json();expect(saved.app.dm_reference).toBeNull();expect(saved.deliveries).toEqual([]);const profile=saved.financialProfile;
 await page.getByRole('radio',{name:/Demo Aurora City/}).check();await page.getByRole('button',{name:'Continue to Finance'}).click();await expect(page.getByRole('heading',{name:'Find suitable financing'})).toBeVisible();
 await page.getByRole('button',{name:'1 Customer',exact:true}).click();await expect(input(page)).toHaveValue('DEMOA0001A');await expect(page.getByRole('region',{name:'Customer Profile',exact:true}).getByText('Asha',{exact:true})).toBeVisible();await page.reload();await expect(input(page)).toHaveValue('DEMOA0001A');
 await next(page).click();await expect(page.getByRole('heading',{name:'Choose a vehicle',exact:true})).toBeVisible();expect(new URL(page.url()).pathname).toBe('/applications/'+id);expect(saves).toBe(1);
 saved=await(await page.request.get('/api/v1/applications/'+id)).json();expect(saved.financialProfile).toEqual(profile);expect(saved.quote).toBeTruthy();expect(saved.app.dm_reference).toBeNull();
 await page.getByRole('button',{name:'1 Customer',exact:true}).click();await expect(input(page)).toHaveValue('DEMOA0001A');mkdirSync(root,{recursive:true});await page.screenshot({path:`${root}/${browserName}-state-${width}.png`,fullPage:true});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);expect(await page.evaluate(()=>({local:Object.keys(localStorage),session:Object.keys(sessionStorage)}))).toEqual({local:[],session:[]});await page.getByRole('button',{name:'Sign out',exact:true}).click();
});
test('Lost Continue response and repeated click reuse one server receipt',async({page})=>{
 await login(page);await input(page).fill('0000000005');await input(page).press('Enter');await expect(next(page)).toBeEnabled();let lost=true;const ids:string[]=[],keys:string[]=[];
 await page.route('**/api/v1/customer-lookups/continue',async route=>{keys.push(route.request().postDataJSON().key);const response=await route.fetch();expect(response.ok()).toBe(true);ids.push((await response.json()).id);if(lost){lost=false;await route.abort('failed');}else await route.fulfill({response});});
 await next(page).evaluate(button=>{(button as HTMLButtonElement).click();(button as HTMLButtonElement).click();});await expect(page.locator('#customer-lookup-error')).toContainText('same save request');expect(ids).toHaveLength(1);await expect(page).toHaveURL(/\/new$/);
 await next(page).click();await expect(page.getByRole('heading',{name:'Choose a vehicle',exact:true})).toBeVisible();expect(ids).toHaveLength(2);expect(new Set(ids).size).toBe(1);expect(new Set(keys).size).toBe(1);await page.getByRole('button',{name:'Sign out',exact:true}).click();
});
