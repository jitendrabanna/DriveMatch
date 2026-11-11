import {test,expect,type Page} from '@playwright/test';
import {readFileSync,mkdirSync} from 'node:fs';
import {setup,get} from '../review-gates-helper';
const cfg=JSON.parse(readFileSync('.local/bootstrap.json','utf8'));
const root=(process.env.DM_TEST_EVIDENCE_DIR||'test-results/review-sequence-20261111/browser')+'/screenshots';
async function open(page:Page,id:string){
 await page.goto('/');await page.getByLabel('Demo username').fill('riya');await page.getByLabel('Password',{exact:true}).fill(cfg.demoPassword);
 await page.getByRole('button',{name:'Sign in to workspace'}).click();await expect(page.getByRole('button',{name:/New application/})).toBeVisible();
 await page.goto(`/applications/${id}?step=4`);await expect(page.getByRole('button',{name:'Submit to Dealer CRM',exact:true})).toBeEnabled();
}
test('RS-UI-01 committed receipt remains saved when frozen detail read fails',async({page,browserName})=>{
 const before=await setup();await page.setViewportSize({width:768,height:1024});await open(page,before.app.id);
 const detail=`**/api/v1/applications/${before.app.id}`;let writes=0,committed:any;
 await page.route('**/api/v1/applications/*/submit',async route=>{
  writes++;const response=await route.fetch();committed=await response.json();
  // Inject only a read failure after the real transaction has committed.
  await page.route(detail,r=>r.fulfill({status:503,contentType:'application/json',body:JSON.stringify({message:'Injected detail read outage'})}));
  await route.fulfill({response});
 });
 await page.getByRole('button',{name:'Submit to Dealer CRM',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Your purchase and submission are saved'})).toBeVisible();
 await expect(page.getByText(/Submission is saved\. Delivery details could not load/)).toBeVisible();
 await expect(page.getByText('Submission is saved. Loading frozen details…',{exact:true})).toBeVisible();
 await expect(page.getByText(/No submitted snapshot exists yet/)).toHaveCount(0);
 await expect(page.getByRole('button',{name:'Submit to Dealer CRM',exact:true})).toHaveCount(0);
 await expect(page.locator('[data-delivery-summary="CRM"]')).toHaveText('Dealer CRM delivery pending.');
 await expect(page.locator('[data-delivery-summary="BANK"]')).toHaveText('HDFC Bank delivery pending.');
 expect(writes).toBe(1);expect(committed.applicationId).toBe(before.app.id);expect(committed.status).toBe('SUBMITTED');expect(committed.deliveries).toHaveLength(2);
 mkdirSync(root,{recursive:true});await page.screenshot({path:`${root}/${browserName}-saved-read-recovery.png`,fullPage:true});
 await page.unroute(detail);await page.reload();await expect(page.getByRole('heading',{name:'Exact submitted documents'})).toBeVisible();
 await expect(page.getByText('Simulated sent',{exact:true})).toHaveCount(2,{timeout:30000});
 await expect(page.locator('[data-delivery-summary="CRM"]')).toHaveText('Dealer CRM delivery confirmed by the local simulator.');
 await expect(page.locator('[data-delivery-summary="BANK"]')).toHaveText('HDFC Bank delivery confirmed by the local simulator.');
 const saved=await get(before.app.id);expect(saved.snapshot.id).toBe(committed.snapshot);expect(saved.app.dm_reference).toBe(before.app.dm_reference);expect(saved.customer.id).toBe(before.customer.id);expect(saved.deliveries).toHaveLength(2);expect(writes).toBe(1);
 // Reopen by permanent saved route, then browser-back to Review: no second submit.
 await page.goto(`/applications/${before.app.id}`);await expect(page.getByRole('heading',{name:'Your purchase and submission are saved'})).toBeVisible();
 await page.goto(`/applications/${before.app.id}?step=4`);await expect(page.getByRole('button',{name:'Submit to Dealer CRM',exact:true})).toBeDisabled();expect(writes).toBe(1);
});
test('RS-UI-02 lost submit response reconciles saved state without repeating the write',async({page})=>{
 const before=await setup();await open(page,before.app.id);let writes=0,snapshot='';
 await page.route('**/api/v1/applications/*/submit',async route=>{
  writes++;const response=await route.fetch();expect(response.ok()).toBe(true);snapshot=(await response.json()).snapshot;await route.abort('failed');
 });
 await page.getByRole('button',{name:'Submit to Dealer CRM',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Your purchase and submission are saved'})).toBeVisible();
 await expect(page.getByText('Your submission was already saved. Its existing delivery progress has been loaded.',{exact:true})).toBeVisible();
 expect(writes).toBe(1);await page.reload();await expect(page.getByRole('heading',{name:'Your purchase and submission are saved'})).toBeVisible();
 await expect(page.getByText('Simulated sent',{exact:true})).toHaveCount(2,{timeout:30000});
 const saved=await get(before.app.id);expect(saved.snapshot.id).toBe(snapshot);expect(saved.app.dm_reference).toBe(before.app.dm_reference);expect(saved.deliveries).toHaveLength(2);expect(saved.deliveries.every((d:any)=>d.attempt_count===1)).toBe(true);expect(writes).toBe(1);
});
test('SAFE-UI-01 submit and recovery-read interruption never guesses success or repeats submission',async({page})=>{
 const before=await setup();await open(page,before.app.id);let writes=0,snapshot='';const detail=`**/api/v1/applications/${before.app.id}`;
 await page.route('**/api/v1/applications/*/submit',async route=>{
  writes++;const response=await route.fetch();expect(response.ok()).toBe(true);snapshot=(await response.json()).snapshot;
  await page.route(detail,r=>r.fulfill({status:503,contentType:'application/json',body:JSON.stringify({message:'Injected temporary recovery-read outage'})}));await route.abort('failed');
 });
 await page.getByRole('button',{name:'Submit to Dealer CRM',exact:true}).click();
 await expect(page.getByText(/Connection interrupted\. The result is not confirmed/)).toBeVisible();await expect(page).toHaveURL(/step=4$/);
 await expect(page.getByRole('heading',{name:'Your purchase and submission are saved'})).toHaveCount(0);await expect(page.getByRole('button',{name:'Submit to Dealer CRM',exact:true})).toBeDisabled();expect(writes).toBe(1);
 await page.unroute(detail);await page.getByRole('button',{name:/Reconnect/}).click();
 await expect(page.getByRole('button',{name:'Submit to Dealer CRM',exact:true})).toBeDisabled();await page.getByRole('button',{name:/View delivery and history/}).click();
 await expect(page.getByRole('heading',{name:'Your purchase and submission are saved'})).toBeVisible();await page.reload();expect(writes).toBe(1);
 const saved=await get(before.app.id);expect(saved.snapshot.id).toBe(snapshot);expect(saved.deliveries).toHaveLength(2);expect(saved.app.dm_reference).toBe(before.app.dm_reference);
});
