import {test,expect,type Page} from '@playwright/test';
import {readFileSync,mkdirSync} from 'node:fs';
const cfg=JSON.parse(readFileSync('.local/bootstrap.json','utf8'));
const next=(p:Page)=>p.locator('.vehicle-continue'),car=(p:Page,name:string)=>p.getByRole('radio',{name:new RegExp(name)}),panel=(p:Page)=>p.locator('.vehicle-quotation');
function gate(){let resolve!:()=>void;const promise=new Promise<void>(r=>resolve=r);return {promise,resolve};}
async function open(p:Page){await p.goto('/');await p.getByLabel('Demo username').fill('riya');await p.getByLabel('Password',{exact:true}).fill(cfg.demoPassword);await p.getByRole('button',{name:'Sign in to workspace'}).click();await p.getByRole('button',{name:/New application/}).click();await p.getByLabel('Mobile Number / Aadhaar Number / PAN Number').fill('0000000001');await p.getByLabel('Mobile Number / Aadhaar Number / PAN Number').press('Enter');await p.getByRole('button',{name:'Continue to Vehicle'}).click();await car(p,'City').check();await expect(next(p)).toBeEnabled();return new URL(p.url()).pathname.split('/').pop()!;}
const finance=(p:Page)=>p.getByRole('heading',{name:'Find suitable financing'});

test('CONT01 save and authoritative read both finish before Finance opens; selected snapshot stays locked',async({page})=>{
 const id=await open(page);await next(page).click();await expect(finance(page)).toBeVisible();const old=(await(await page.request.get('/api/v1/applications/'+id)).json()).quote;
 await page.getByRole('button',{name:'2 Vehicle',exact:true}).click();await car(page,'Tourer').check();await expect(next(page)).toBeEnabled();
 const postSeen=gate(),postRelease=gate(),readSeen=gate(),readRelease=gate();let writes=0,receipt:any,holdRead=true;
 await page.route('**/api/v1/applications/*/actions/quote',async route=>{writes++;postSeen.resolve();await postRelease.promise;const response=await route.fetch();receipt=await response.json();await route.fulfill({response});});
 await page.route('**/api/v1/applications/'+id,async route=>{const response=await route.fetch();if(receipt&&holdRead){holdRead=false;readSeen.resolve();await readRelease.promise;}await route.fulfill({response});});
 try {
  await next(page).click();await postSeen.promise;await expect(next(page)).toBeDisabled();await expect(next(page)).toHaveText('Saving quotation…');await expect(page.getByRole('button',{name:'3 Finance',exact:true})).toBeDisabled();
  for(const radio of await page.locator('.vehicle-cards input').all())await expect(radio).toBeDisabled();
  await next(page).evaluate(b=>{(b as HTMLButtonElement).click();(b as HTMLButtonElement).click();});await next(page).press('Enter');await car(page,'Cross').evaluate(r=>(r as HTMLInputElement).click());await expect(car(page,'Tourer')).toBeChecked();expect(writes).toBe(1);await expect(page).toHaveURL(/step=1$/);await expect(finance(page)).toHaveCount(0);
  postRelease.resolve();await readSeen.promise;await expect(next(page)).toBeDisabled();await expect(page).toHaveURL(/step=1$/);await expect(panel(page).locator('.vehicle-total dd')).toHaveText('₹10,20,000.00');await expect(finance(page)).toHaveCount(0);
  readRelease.resolve();await expect(finance(page)).toBeVisible();await expect(page.getByText('Saved on-road price / LTV basis:',{exact:false})).toContainText('₹10,20,000.00');
  const after=await(await page.request.get('/api/v1/applications/'+id)).json();expect(after.quote.id).toBe(receipt.quoteId);expect(after.quote.id).not.toBe(old.id);expect(after.quote.version).toBe(old.version+1);expect(after.quote.on_road_total).toBe('1020000.00');expect(after.app.dm_reference).toBeNull();expect(after.deliveries).toEqual([]);expect(writes).toBe(1);
 }finally{postRelease.resolve();readRelease.resolve();}
});

test('CONT02 failed save preserves the exact quotation and selection; retry needs no preview fetch',async({page,browserName})=>{
 await open(page);await car(page,'Tourer').check();await expect(next(page)).toBeEnabled();const before=await panel(page).locator('dl').innerText();let writes=0,previews=0;
 await page.route('**/quote-preview?*',async route=>{previews++;await route.abort();});
 await page.route('**/api/v1/applications/*/actions/quote',async route=>{writes++;if(writes===1)await route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({message:'Quotation could not be saved. Try again.'})});else await route.continue();});
 await next(page).click();await expect(panel(page).getByRole('alert')).toContainText('could not be saved');await expect(panel(page).getByRole('alert')).toBeFocused();await expect(next(page)).toBeEnabled();await expect(car(page,'Tourer')).toBeChecked();expect(await panel(page).locator('dl').innerText()).toBe(before);expect(previews).toBe(0);await expect(page).toHaveURL(/step=1$/);
 const root=process.env.DM_TEST_EVIDENCE_DIR||'test-results/vehicle-continue-20261110/browser';mkdirSync(root,{recursive:true});await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:`${root}/${browserName}-retained-preview.png`,fullPage:true});
 await next(page).click();await expect(finance(page)).toBeVisible();expect(writes).toBe(2);expect(previews).toBe(0);
});

test('CONT03 confirmation-read failure stays on Vehicle and retry reuses the committed quotation',async({page})=>{
 const id=await open(page),before=await panel(page).locator('dl').innerText();const receipts:string[]=[];let failRead=true;
 await page.route('**/api/v1/applications/*/actions/quote',async route=>{const response=await route.fetch();receipts.push((await response.json()).quoteId);await route.fulfill({response});});
 await page.route('**/api/v1/applications/'+id,async route=>{if(receipts.length&&failRead){failRead=false;await route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({message:'Saved quotation confirmation is unavailable. Retry Continue to Finance.'})});}else await route.continue();});
 await next(page).click();await expect(panel(page).getByRole('alert')).toContainText('confirmation is unavailable');await expect(page).toHaveURL(/step=1$/);expect(await panel(page).locator('dl').innerText()).toBe(before);await expect(next(page)).toBeEnabled();await expect(finance(page)).toHaveCount(0);
 await next(page).click();await expect(finance(page)).toBeVisible();expect(receipts).toHaveLength(2);expect(new Set(receipts).size).toBe(1);const after=await(await page.request.get('/api/v1/applications/'+id)).json();expect(after.quote.id).toBe(receipts[0]);expect(after.quote.version).toBe(1);
});

test('CONT04 mismatched saved quotation prevents navigation and requires a current reselected quote',async({page})=>{
 const id=await open(page),before=await panel(page).locator('dl').innerText();let saved=false,changed=false;
 await page.route('**/api/v1/applications/*/actions/quote',async route=>{const response=await route.fetch();saved=true;await route.fulfill({response});});
 await page.route('**/api/v1/applications/'+id,async route=>{const response=await route.fetch();if(saved&&!changed){changed=true;const data=await response.json();data.quote.price_id='unexpected-price';await route.fulfill({response,json:data});}else await route.fulfill({response});});
 await next(page).click();await expect(panel(page).getByRole('alert')).toContainText('could not be confirmed');await expect(next(page)).toBeDisabled();await expect(page).toHaveURL(/step=1$/);expect(await panel(page).locator('dl').innerText()).toBe(before);await expect(finance(page)).toHaveCount(0);
 await car(page,'City').click();await expect(next(page)).toBeEnabled();await next(page).click();await expect(finance(page)).toBeVisible();expect((await(await page.request.get('/api/v1/applications/'+id)).json()).quote.version).toBe(1);
});
