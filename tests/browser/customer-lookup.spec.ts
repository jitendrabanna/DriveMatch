import {saveLookup} from '../lookup-save-helper';
import {test,expect} from '@playwright/test';
import {readFileSync,mkdirSync} from 'node:fs';
import {Client} from '../integration';
const cfg=JSON.parse(readFileSync('.local/bootstrap.json','utf8'));
const evidence=process.env.DM_TEST_EVIDENCE_DIR||'test-results/customer-lookup-race-20261105';
for(const [width,height,identifier] of [[390,844,'0000000001'],[768,1024,'000000000001'],[1440,900,'demoa0001a']] as const){
 test(`Customer lookup Enter key, errors and saved profile ${width}x${height}`,async({page,browserName})=>{
  await page.setViewportSize({width,height});await page.goto('/');await page.getByLabel('Demo username').fill('riya');await page.getByLabel('Password',{exact:true}).fill(cfg.demoPassword);await page.getByRole('button',{name:'Sign in to workspace'}).click();
  await page.getByRole('button',{name:/New application/}).click();const input=page.getByLabel('Mobile Number / Aadhaar Number / PAN Number');await expect(input).toBeVisible();await expect(page.getByRole('heading',{name:'Customer Details',exact:true})).toBeVisible();await expect(input).toHaveAttribute('placeholder','Enter customer identifier and press Enter');
  await expect(page.locator('main input')).toHaveCount(1);await expect(page.getByLabel('Authorized branch')).toBeVisible();await expect(page.getByText('SYNTHETIC DEMO',{exact:true})).toBeVisible();
  for(const label of ['Customer path','Demonstration scenario'])await expect(page.getByLabel(label,{exact:true})).toHaveCount(0);
  for(const text of ['Start with your customer','Choose a fictional scenario. No phone number, Aadhaar or PAN is required.','Customer and demonstration','Save draft and continue','A complete, visible journey','SC01 · Successful comparison · Asha'])await expect(page.getByText(text,{exact:true})).toHaveCount(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);mkdirSync(evidence,{recursive:true});await page.screenshot({path:`${evidence}/${browserName}-lookup-${width}.png`,fullPage:true});
  await input.fill('0000000099');await input.press('Enter');await expect(page.locator('.error[role=alert]')).toHaveText('No customer record found. Check the entered details and try again.');await expect(page).toHaveURL(/\/new$/);
  await expect(page.locator('.error[role=alert]')).toBeFocused();await input.fill(identifier);await expect(page.getByRole('button',{name:'Retrieve customer',exact:true})).toHaveCount(0);await input.focus();await expect(input).toBeFocused();const foundResponse=page.waitForResponse(r=>new URL(r.url()).pathname==='/api/v1/customer-lookups');await input.press('Enter');
  await expect(page.getByText('Asha',{exact:true})).toBeVisible();await expect(page.getByRole('heading',{name:'Financial Summary — Simulated',exact:true})).toBeVisible();
  for(const name of ['Accept profile retrieval','Create demo code','Run identity simulation & retrieve profile'])await expect(page.getByRole('button',{name,exact:true})).toHaveCount(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  await expect(page).toHaveURL(/\/new$/);const preview=await(await foundResponse).json();expect(preview.app).toBeUndefined();expect(preview.customerReady).toBe(true);
  mkdirSync(evidence,{recursive:true});await page.screenshot({path:`${evidence}/${browserName}-profile-${width}.png`,fullPage:true});
  const savedReply=page.waitForResponse(r=>r.url().endsWith('/customer-lookups/continue'));await page.getByRole('button',{name:'Continue to Vehicle'}).click();const id=(await(await savedReply).json()).id,url='/applications/'+id+'?step=0';await expect(page.getByRole('heading',{name:'Choose a vehicle',exact:true})).toBeVisible();await expect(page).toHaveURL(new RegExp('/applications/'+id+'\\?step=1$'));const saved=await(await page.request.get('/api/v1/applications/'+id)).json();expect(saved.verifications).toHaveLength(0);expect(saved.consents).toHaveLength(0);
  await page.reload();await expect(page.getByRole('heading',{name:'Choose a vehicle',exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Sign out',exact:true}).click();await page.goto(url);await expect(page.getByRole('heading',{name:'Welcome to your showroom'})).toBeVisible();
  expect(await page.evaluate(()=>({local:Object.keys(localStorage),session:Object.keys(sessionStorage)}))).toEqual({local:[],session:[]});
 });
}

test('Customer profile correction stays versioned and renders input as text',async({page})=>{
 // Use a separate legacy draft/customer, never edit the shared lookup customer's profile.
 const api=new Client();await api.login();const m=await api.request('/masters');
 const draft=await api.request('/applications',{scenarioId:m.scenarios.find((s:any)=>s.scenario_code==='SC04').id});
 await saveLookup(api,'0000000004',draft.id);
 await page.goto('/');await page.getByLabel('Demo username').fill('riya');await page.getByLabel('Password',{exact:true}).fill(cfg.demoPassword);await page.getByRole('button',{name:'Sign in to workspace'}).click();
 await expect(page.getByRole('heading',{name:'A clear view of your day.'})).toBeVisible();await page.goto(`/applications/${draft.id}?step=0`);
 await page.getByText('Edit profile details / view history',{exact:true}).click();
 const text='<img src=x onerror="globalThis.__dmXss=1">';await page.getByLabel('Address',{exact:true}).fill(text);
 for(const [label,value] of [['City','Test City'],['State','Test State'],['Fictional employer/business','Test employer'],['Occupation','Test occupation']])await page.getByLabel(label,{exact:true}).fill(value);
 await page.getByRole('button',{name:'Save profile version',exact:true}).click();await expect(page.getByText('Declared correction · v2',{exact:true})).toBeVisible();
 await expect(page.locator('dd').filter({hasText:text})).toHaveCount(1);expect(await page.evaluate(()=>(window as any).__dmXss)).toBeUndefined();
 const result=await api.request('/applications/'+draft.id);expect(result.profileHistory).toHaveLength(2);expect(result.address.address).toBe(text);
 await page.getByRole('button',{name:'Continue to Vehicle'}).click();await expect(page.getByRole('heading',{name:'Choose a vehicle',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Sign out',exact:true}).click();await api.request('/session/logout',{});
});
