import {test,expect,type Page} from '@playwright/test';
import {readFileSync} from 'node:fs';
const cfg=JSON.parse(readFileSync('.local/bootstrap.json','utf8'));
const input=(page:Page)=>page.getByLabel('Mobile Number / Aadhaar Number / PAN Number');
const continuation=(page:Page)=>page.getByRole('button',{name:'Continue to Vehicle'});
async function login(page:Page){await page.goto('/');await page.getByLabel('Username').fill('riya');await page.getByLabel('Password',{exact:true}).fill(cfg.demoPassword);await page.getByRole('button',{name:'Sign in to workspace'}).click();await page.getByRole('button',{name:/New application/}).click();await expect(page.getByRole('heading',{name:'Customer Details',exact:true})).toBeVisible();}

test('Repeated Enter is single-flight and a late real response cannot replace a newer customer',async({page})=>{
 // Intentionally emulate a transport that cannot honor AbortSignal. Responses still
 // come from the actual authenticated API/database; only their arrival is delayed.
 await page.addInitScript(()=>{const fetch=window.fetch.bind(window);window.fetch=(resource,options)=>{const url=typeof resource==='string'?resource:resource instanceof URL?resource.href:resource.url;if(/\/api\/v1\/(customer-lookups|applications\/[^/]+)$/.test(url))return fetch(resource,{...options,signal:undefined});return fetch(resource,options);};});
 let release!:()=>void,oldId='';const gate=new Promise<void>(resolve=>release=resolve);let count=0;let captured!:()=>void;const oldAccepted=new Promise<void>(resolve=>captured=resolve);
 await page.route('**/api/v1/customer-lookups',async route=>{count++;const response=await route.fetch();if(route.request().postDataJSON().identifier==='0000000001'){captured();await gate;}await route.fulfill({response});});
 try {
  await login(page);await input(page).fill('0000000001');await input(page).press('Enter');await oldAccepted;
  await expect(page.getByRole('status')).toContainText('Loading customer and financial profile');await expect(continuation(page)).toBeDisabled();
  await input(page).evaluate(element=>{const form=(element as HTMLInputElement).form!;form.requestSubmit();form.requestSubmit();form.requestSubmit();});
  await input(page).fill('0000000005');await expect(page.getByRole('region',{name:'Retrieved customer details'})).toBeVisible();await expect(page.locator('.customer-summary dd')).toHaveText(Array(18).fill('—'));await expect(continuation(page)).toBeDisabled();
  await input(page).press('Enter');await expect(page.getByText('Esha',{exact:true})).toBeVisible();expect(count).toBe(2);await expect(continuation(page)).toBeEnabled();
  const oldResponse=page.waitForResponse(r=>r.url().endsWith('/customer-lookups'));release();await oldResponse;
  // Read after the old fetch continuation and React update opportunities have settled.
  await page.evaluate(()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
  await expect(page.getByText('Esha',{exact:true})).toBeVisible();await expect(page.getByText('Asha',{exact:true})).toHaveCount(0);await expect(page).toHaveURL(/\/new$/);
  await input(page).fill('0000000099');await expect(page.getByRole('region',{name:'Retrieved customer details'})).toBeVisible();await expect(page.locator('.customer-summary dd')).toHaveText(Array(18).fill('—'));await expect(continuation(page)).toBeDisabled();
  await input(page).press('Enter');await expect(page.locator('.error[role=alert]')).toHaveText('No customer record found. Check the entered details and try again.');await expect(continuation(page)).toBeDisabled();await expect(page.getByRole('region',{name:'Retrieved customer details'})).toBeVisible();await expect(page.locator('.customer-summary dd')).toHaveText(Array(18).fill('—'));
  await page.getByRole('button',{name:'Sign out',exact:true}).click();
 } finally {release();}
});

test('Three formatted identifiers return the same persisted customer and financial profile on the same screen',async({page})=>{
 await login(page);const records:any[]=[],ids:string[]=[];
 for(const value of [' +91 (00000)-00001 ','0000\u00a00000\u20110001',' demoa0001a ']){
  await input(page).fill(value);await expect(continuation(page)).toBeDisabled();
  const reply=page.waitForResponse(r=>new URL(r.url()).pathname==='/api/v1/customer-lookups');await input(page).press('Enter');const preview=await(await reply).json();expect(preview.id).toBeUndefined();
  await expect(page.getByText('Asha',{exact:true})).toBeVisible();await expect(page.getByRole('heading',{name:'Financial Summary — Simulated',exact:true})).toBeVisible();await expect(page).toHaveURL(/\/new$/);
  records.push(preview);
 }
 expect(new Set(records.map(r=>r.sourceProfileId)).size).toBe(1);expect(records[0].financialProfile).toEqual(records[2].financialProfile);
 // Repeating unchanged input is another read-only preview.
 const repeat=page.waitForResponse(r=>new URL(r.url()).pathname==='/api/v1/customer-lookups');await input(page).press('Enter');expect((await(await repeat).json()).sourceProfileId).toBe(records[2].sourceProfileId);await expect(continuation(page)).toBeEnabled();
 const commit=page.waitForResponse(r=>r.url().endsWith('/customer-lookups/continue'));await continuation(page).click();const id=(await(await commit).json()).id;await expect(page.getByRole('heading',{name:'Choose a vehicle',exact:true})).toBeVisible();await expect(page).toHaveURL(new RegExp('/applications/'+id+'\\?step=1$'));
 await page.getByRole('button',{name:'Sign out',exact:true}).click();
});

test('Required profile loading failure keeps continuation unavailable and retry returns a read-only preview',async({page})=>{
 await login(page);let failed=false;const lookupIds:string[]=[];
 page.on('response',async response=>{if(new URL(response.url()).pathname==='/api/v1/customer-lookups'&&response.ok())lookupIds.push((await response.json()).sourceProfileId);});
 await page.route('**/api/v1/customer-lookups',async route=>{if(!failed){failed=true;await route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({message:'Controlled test: profile temporarily unavailable.'})});}else await route.continue();});
 await input(page).fill('0000000001');await input(page).press('Enter');await expect(page.locator('.error[role=alert]')).toHaveText('Customer lookup is temporarily unavailable. Press Enter to try again.');await expect(continuation(page)).toBeDisabled();await expect(page.getByRole('region',{name:'Retrieved customer details'})).toBeVisible();await expect(page.locator('.customer-summary dd')).toHaveText(Array(18).fill('—'));
 await input(page).press('Enter');await expect(page.getByText('Asha',{exact:true})).toBeVisible();await expect(continuation(page)).toBeEnabled();expect(lookupIds).toHaveLength(1);expect(lookupIds[0]).toBeTruthy();
 await page.getByRole('button',{name:'Sign out',exact:true}).click();
});
