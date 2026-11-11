import {test,expect,type Page} from '@playwright/test';
import {readFileSync,mkdirSync} from 'node:fs';
import {client as c,completeDocs} from '../integration';
import {saveLookup} from '../lookup-save-helper';
const cfg=JSON.parse(readFileSync('.local/bootstrap.json','utf8'));
const root=(process.env.DM_TEST_EVIDENCE_DIR||'test-results/review-repair-20261110/browser')+'/screenshots';
const get=(id:string)=>c.request('/applications/'+id);
async function setup(documents=true){
 await c.login();const id=(await saveLookup(c,'0000000001')).id,price=(await c.request('/catalogue')).prices.find((p:any)=>p.model==='City');
 await c.request(`/applications/${id}/quotes`,{priceId:price.id});await c.request(`/applications/${id}/evaluations`,{principal:'650000.00',downPayment:'170000.00',tenure:60});
 let d=await get(id);await c.request(`/applications/${id}/selection`,{resultId:d.results.find((r:any)=>r.bank_name==='HDFC Bank').id});d=await get(id);
 return documents?completeDocs(d):d;
}
async function open(p:Page,id:string){await p.goto('/');await p.getByLabel('Demo username').fill('riya');await p.getByLabel('Password',{exact:true}).fill(cfg.demoPassword);await p.getByRole('button',{name:'Sign in to workspace'}).click();await expect(p.getByRole('button',{name:/New application/})).toBeVisible();await p.goto(`/applications/${id}?step=4`);await expect(p.getByRole('heading',{name:'Review before sharing',exact:true})).toBeVisible();}
const submit=(p:Page)=>p.getByRole('button',{name:'Submit to Dealer CRM',exact:true});
for(const [width,height] of [[390,844],[768,1024],[1024,768],[1440,900],[1920,1080]])test(`REVIEW-UI-01 ready review one click and two persisted receipts ${width}x${height}`,async({page,browserName})=>{
 const d=await setup();await page.setViewportSize({width,height});await open(page,d.app.id);
 const summary=page.locator('.review-summary');
 const money=(value:string)=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR'}).format(Number(value));
 for(const [label,value] of [['Permanent purchase reference',d.app.dm_reference],['Customer',d.customer.name],['On-road quotation',money(d.quote.on_road_total)],['Requested loan',money(d.app.requested_loan)],['Down payment',money(d.app.down_payment)],['Selected lender',d.results.find((r:any)=>r.id===d.selection.result_id).bank_name],['Tenure',`${d.app.tenure} months`]])await expect(summary.locator('dt').filter({hasText:new RegExp('^'+label+'$')}).locator(' + dd')).toHaveText(value);
 await expect(page.locator('.review-page')).toHaveCount(1);await expect(page.getByRole('heading',{name:'Complete submission',exact:true})).toHaveCount(0);
 expect(await page.locator('.review-page').evaluate(e=>e.parentElement?.classList.contains('two-col'))).toBe(false);
 await expect(page.locator('.review-included-file')).toHaveCount(3);
 for(const doc of d.documents){const row=page.locator(`[data-version-id="${doc.id}"]`);await expect(row).toContainText(doc.file_name);await expect(row).toContainText(`Version ${doc.version}`);await expect(row.locator('code')).toHaveText(doc.sha256);}
 await expect(submit(page)).toHaveCount(1);await expect(submit(page)).toBeEnabled();await expect(page.getByRole('heading',{name:'Customer sharing choices'})).toHaveCount(0);await expect(page.getByRole('button',{name:/Accept (dealer|bank) sharing|Decline/})).toHaveCount(0);
 await expect(page.getByRole('button',{name:'Submit to both local destinations',exact:true})).toHaveCount(0);
 await expect(page.getByText(/Permission:|Not granted for this version|review each recipient separately|Customer must separately accept/i)).toHaveCount(0);
 await expect(page.getByRole('heading',{name:'Final submission',exact:true})).toBeVisible();
 await expect(page.getByText('All current submission checks pass.',{exact:true})).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 await submit(page).focus();await expect(submit(page)).toBeFocused();await page.evaluate(()=>window.scrollTo(0,0));mkdirSync(root,{recursive:true});await page.screenshot({path:`${root}/${browserName}-review-${width}x${height}.png`,fullPage:true});
 let writes=0,sharing=0,dialogs=0;page.on('request',r=>{if(r.url().endsWith('/sharing'))sharing++;});
 page.on('dialog',async dialog=>{dialogs++;await dialog.dismiss();});
 await expect(page.getByRole('dialog')).toHaveCount(0);
 await page.route('**/api/v1/applications/*/submit',async r=>{writes++;await new Promise(resolve=>setTimeout(resolve,600));const res=await r.fetch();await r.fulfill({response:res});});
 await submit(page).evaluate(b=>{(b as HTMLButtonElement).click();(b as HTMLButtonElement).click();});
 await expect(page).toHaveURL(/step=4$/);await expect(page.getByRole('button',{name:'Submitting…',exact:true})).toBeDisabled();
 await expect(page.getByRole('heading',{name:'Your purchase and submission are saved'})).toBeVisible();await expect(page.getByText('Simulated sent',{exact:true})).toHaveCount(2,{timeout:30000});expect(writes).toBe(1);expect(sharing).toBe(0);expect(dialogs).toBe(0);await expect(page.getByRole('dialog')).toHaveCount(0);
 await expect(page.locator('[data-delivery-summary="CRM"]')).toHaveText('Dealer CRM delivery confirmed by the local simulator.');
 await expect(page.locator('[data-delivery-summary="BANK"]')).toHaveText('HDFC Bank delivery confirmed by the local simulator.');
 const saved=await get(d.app.id);expect(saved.app.dm_reference).toBe(d.app.dm_reference);expect(saved.snapshot.documents).toHaveLength(3);expect(saved.consents.filter((s:any)=>['DEALER_SHARE','BANK_SHARE'].includes(s.purpose))).toEqual([]);
 await page.reload();await expect(page.getByText('Simulated sent',{exact:true})).toHaveCount(2);expect((await get(d.app.id)).snapshot.id).toBe(saved.snapshot.id);expect(writes).toBe(1);
});
test('REVIEW-UI-02 missing documents remain linked blockers without hidden sharing prerequisites',async({page})=>{
 const d=await setup(false);await open(page,d.app.id);await expect(submit(page)).toBeDisabled();await expect(page.locator('.blocker')).toHaveCount(3);await expect(page.getByText(/Customer must separately accept/)).toHaveCount(0);
 await page.locator('.blocker').first().click();await expect(page).toHaveURL(/step=3$/);await expect(page.getByRole('button',{name:'Get demo sample documents'})).toBeVisible();expect((await get(d.app.id)).deliveries).toEqual([]);
});
test('REVIEW-UI-03 failed request stays on Review and retry completes exactly once',async({page})=>{
 const d=await setup();await open(page,d.app.id);let calls=0;
 await page.route('**/api/v1/applications/*/submit',async route=>{calls++;if(calls===1)await route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({message:'Test transport failure. Please retry.'})});else await route.continue();});
 await submit(page).click();await expect(page.getByText('Test transport failure. Please retry.',{exact:true})).toBeVisible();await expect(page).toHaveURL(/step=4$/);expect((await get(d.app.id)).snapshot).toBeNull();await expect(submit(page)).toBeEnabled();
 await expect(page.getByRole('heading',{name:'Your purchase and submission are saved'})).toHaveCount(0);
 const failed=await get(d.app.id);for(const field of ['id','customer_id','status','row_version','dm_reference','requested_loan','down_payment','last_submitted_at'])expect(failed.app[field]).toBe(d.app[field]);expect(failed.quote.id).toBe(d.quote.id);expect(failed.selection.id).toBe(d.selection.id);expect(failed.documents.map((v:any)=>({id:v.id,hash:v.sha256}))).toEqual(d.documents.map((v:any)=>({id:v.id,hash:v.sha256})));expect(failed.deliveries).toEqual([]);
 await submit(page).click();await expect(page.getByRole('heading',{name:'Your purchase and submission are saved'})).toBeVisible();expect(calls).toBe(2);expect((await get(d.app.id)).deliveries).toHaveLength(2);
});
test('REVIEW-UI-04 another tab changes terms; server prevents stale submission',async({page})=>{
 const d=await setup();await open(page,d.app.id);await expect(submit(page)).toBeEnabled();
 // Keep the previously displayed Review while a real second session edits terms.
 const old=await c.request(`/applications/${d.app.id}/preflight`);
 await page.route('**/api/v1/applications/*/preflight',r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(old)}));
 await c.request(`/applications/${d.app.id}/evaluations`,{principal:'600000.00',downPayment:'220000.00',tenure:60,version:d.app.row_version});
 await submit(page).click();await expect(page.locator('.workspace .error[role=alert]')).toBeVisible();await expect(page).toHaveURL(/step=4$/);expect((await get(d.app.id)).deliveries).toEqual([]);
 await page.unroute('**/api/v1/applications/*/preflight');await expect(submit(page)).toBeDisabled();await expect(page.locator('.blocker').filter({hasText:'Update the comparison'})).toBeVisible();
});
