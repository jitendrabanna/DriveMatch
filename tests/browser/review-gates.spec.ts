import {test,expect,type Page} from '@playwright/test';
import {readFileSync,mkdirSync} from 'node:fs';
import {client as c,completeDocs} from '../integration';
import {setup,get,pre,sql,changeQuote} from '../review-gates-helper';
const cfg=JSON.parse(readFileSync('.local/bootstrap.json','utf8'));
const root=(process.env.DM_TEST_EVIDENCE_DIR||'test-results/review-gates-20261111/browser')+'/screenshots';
async function open(p:Page,id:string){await p.goto('/');await p.getByLabel('Demo username').fill('riya');await p.getByLabel('Password',{exact:true}).fill(cfg.demoPassword);await p.getByRole('button',{name:'Sign in to workspace'}).click();await expect(p.getByRole('button',{name:/New application/})).toBeVisible();await p.goto(`/applications/${id}?step=4`);await expect(p.getByRole('heading',{name:'Review before sharing',exact:true})).toBeVisible();}
const submit=(p:Page)=>p.getByRole('button',{name:'Submit to Dealer CRM',exact:true});
const green=(p:Page)=>p.getByText('All current submission checks pass.',{exact:true});
test('RG-UI-01 saved document changes automatically enable Review without recheck',async({page})=>{
 const d=await setup(false);await open(page,d.app.id);await expect(submit(page)).toBeDisabled();await expect(page.locator('.blocker')).toHaveCount(3);
 await completeDocs(d);await expect(submit(page)).toBeEnabled({timeout:15000});await expect(green(page)).toBeVisible();await expect(page.locator('.review-included-file')).toHaveCount(3);
 expect((await get(d.app.id)).consents).toEqual([]);expect((await get(d.app.id)).snapshot).toBeNull();
});
test('RG-UI-02 failed background check clears ready state and automatically recovers',async({page})=>{
 const d=await setup();await open(page,d.app.id);await expect(submit(page)).toBeEnabled();
 let requested=false,release!:()=>void;const pending=new Promise<void>(resolve=>{release=resolve;});
 await page.route('**/api/v1/applications/*/preflight',async r=>{requested=true;await pending;await r.fulfill({status:503,contentType:'application/json',body:JSON.stringify({message:'Test evidence dependency unavailable'})});});
 try{await expect.poll(()=>requested).toBe(true);await expect(submit(page)).toBeDisabled();await expect(green(page)).toHaveCount(0);await expect(page.getByText('Checking current evidence…',{exact:true})).toBeVisible();}finally{release();}
 await expect(page.getByText(/Current evidence could not be checked/)).toBeVisible();await expect(submit(page)).toBeDisabled();await expect(green(page)).toHaveCount(0);
 await page.unroute('**/api/v1/applications/*/preflight');await expect(submit(page)).toBeEnabled();await expect(green(page)).toBeVisible();expect((await get(d.app.id)).snapshot).toBeNull();
});
test('RG-UI-03 changed quotation retains actionable earlier-document blockers',async({page,browserName})=>{
 const d=await setup();await open(page,d.app.id);await expect(submit(page)).toBeEnabled();await changeQuote(d.app.id);
 await expect(submit(page)).toBeDisabled();await expect(page.locator('.blocker').filter({hasText:'earlier quotation'})).toHaveCount(3);await expect(green(page)).toHaveCount(0);
 mkdirSync(root,{recursive:true});await page.screenshot({path:`${root}/${browserName}-earlier-quotation-blocked.png`,fullPage:true});
 await page.locator('.blocker').filter({hasText:'earlier quotation'}).first().click();await expect(page).toHaveURL(/step=3$/);expect((await get(d.app.id)).snapshot).toBeNull();
});
test('RG-UI-04 actual saved-offer expiry automatically disables submission',async({page})=>{
 const d=await setup(),r=d.results.find((r:any)=>r.id===d.selection.result_id);
 sql(`update eligibility_bank_results set valid_until=now()+interval '14 seconds' where id='${r.id}'`);
 await open(page,d.app.id);await expect(submit(page)).toBeEnabled();
 await expect(page.locator('.blocker').filter({hasText:'current, complete offer'})).toBeVisible({timeout:25000});await expect(submit(page)).toBeDisabled();await expect(green(page)).toHaveCount(0);expect((await get(d.app.id)).snapshot).toBeNull();
});
test('RG-UI-05 stale green preflight cannot enable a newer saved revision',async({page})=>{
 const d=await setup(),old=await pre(d.app.id);await open(page,d.app.id);await expect(submit(page)).toBeEnabled();
 await page.route('**/api/v1/applications/*/preflight',r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(old)}));
 await c.request(`/applications/${d.app.id}/evaluations`,{principal:'600000.00',downPayment:'220000.00',tenure:60,version:d.app.row_version});
 await expect(submit(page)).toBeDisabled();await expect(green(page)).toHaveCount(0);await expect(page.getByText('Checking current evidence…',{exact:true})).toBeVisible();
 await page.unroute('**/api/v1/applications/*/preflight');await expect(page.locator('.blocker').filter({hasText:'current, complete offer'})).toBeVisible();expect((await get(d.app.id)).snapshot).toBeNull();
});
