import {test,expect,type Page} from '@playwright/test';
import {readFileSync,mkdirSync} from 'node:fs';
const cfg=JSON.parse(readFileSync('.local/bootstrap.json','utf8'));
const evidence=process.env.DASHBOARD_EVIDENCE_DIR || 'test-results/dashboard-20261105';
async function login(page:Page){await page.goto('/');await page.getByLabel('Username').fill('riya');await page.getByLabel('Password',{exact:true}).fill(cfg.demoPassword);await page.getByRole('button',{name:'Sign in to workspace',exact:true}).click();await expect(page.getByRole('heading',{name:'A clear view of your day.'})).toBeVisible();}
const cards=[['Saved purchases',''],['Leads created','LEAD_CREATED'],['Submitted','SUBMITTED'],['Withdrawn','WITHDRAWN']];
for(const [width,height] of [[390,844],[768,1024],[1440,900]])test(`Dashboard totals open matching saved purchases at ${width}x${height}`,async({page,browserName})=>{
 await page.setViewportSize({width,height});await login(page);
 const initial=await (await page.request.get('/api/v1/dashboard')).json();
 for(const [label,status] of cards){
  await page.getByRole('button',{name:/Dashboard/}).click();
  const link=page.getByRole('link',{name:'View '+label.toLowerCase(),exact:true});
  const count=status?initial.counts.find((r:any)=>r.status===status)?.count||0:initial.counts.reduce((n:number,r:any)=>n+Number(r.count),0);
  await expect(link.locator('.stat')).toHaveText(BigInt(count).toLocaleString('en-IN'));
  await expect(link).toHaveAccessibleDescription(BigInt(count).toLocaleString('en-IN'));
  await link.focus();await expect(link).toBeFocused();
  const bounds=await link.boundingBox();expect(bounds!.width).toBeGreaterThanOrEqual(44);expect(bounds!.height).toBeGreaterThanOrEqual(44);
  await page.keyboard.press('Enter');await expect(page).toHaveURL(new RegExp('/leads'+(status?'\\?status='+status:'')+'$'));
  await expect(page.getByRole('combobox',{name:'Status',exact:true})).toHaveValue(status);
  const expected=await (await page.request.get('/api/v1/applications?status='+status)).json();
  await expect(page.locator('.lead-row b')).toHaveText(expected.rows.map((r:any)=>r.dm_reference||r.draft_reference));
  if(status)for(const r of expected.rows)expect(r.status).toBe(status);
  if(!expected.rows.length)await expect(page.getByText('No purchases match this view. Create an application to begin.')).toBeVisible();
  await page.reload();await expect(page.getByRole('combobox',{name:'Status',exact:true})).toHaveValue(status);await expect(page.locator('.lead-row b')).toHaveText(expected.rows.map((r:any)=>r.dm_reference||r.draft_reference));
 }
 // A dashboard total starts a clean view instead of retaining a hidden search.
 await page.getByRole('button',{name:/Dashboard/}).click();await expect(page).toHaveURL(/\/dashboard$/);await expect(page.getByRole('heading',{name:'Recent work',exact:true})).toBeVisible();await page.getByLabel('Search reference, fictional name or exact demo contact').fill('no-results-dashboard-check');
 await expect(page.getByText('No purchases match this view. Create an application to begin.')).toBeVisible();await page.getByRole('link',{name:'View submitted',exact:true}).click();
 await expect(page.getByLabel('Search reference, fictional name or exact demo contact')).toHaveValue('');await expect(page.getByRole('combobox',{name:'Selected bank',exact:true})).toHaveValue('');await expect(page.getByText('Page 1',{exact:true})).toBeVisible();
 const submitted=await (await page.request.get('/api/v1/applications?status=SUBMITTED')).json();await expect(page.locator('.lead-row b')).toHaveText(submitted.rows.map((r:any)=>r.dm_reference||r.draft_reference));
 await page.goBack();await expect(page).toHaveURL(/\/dashboard$/);await expect(page.getByRole('link',{name:'View submitted',exact:true})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 mkdirSync(evidence,{recursive:true});await page.screenshot({path:`${evidence}/${browserName}-dashboard-${width}x${height}.png`,fullPage:true});
 await page.getByRole('button',{name:'Sign out',exact:true}).click();
});

test('Saved purchase reopens after sign out and sign in with its same reference and retrieved profile',async({page})=>{
 await login(page);const branch=await page.getByLabel('Authorized branch').inputValue();
 await page.getByRole('button',{name:'New application'}).click();await page.getByLabel('Mobile Number / Aadhaar Number / PAN Number').fill('0000000001');
 await page.getByLabel('Mobile Number / Aadhaar Number / PAN Number').press('Enter');await expect(page.getByText('Asha',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Continue to Vehicle'}).click();await expect(page.getByRole('heading',{name:'Choose a vehicle',exact:true})).toBeVisible();
 const appId=page.url().split('/applications/')[1].split('?')[0];
 const saved=await (await page.request.get('/api/v1/applications/'+appId)).json();expect(saved.customerReady).toBe(true);expect(saved.consents).toHaveLength(0);
 const reference=saved.app.dm_reference||saved.app.draft_reference;
 await page.getByRole('button',{name:'Sign out',exact:true}).click();await login(page);await expect(page.getByLabel('Authorized branch')).toHaveValue(branch);
 await page.getByRole('link',{name:'View saved purchases',exact:true}).click();await page.getByLabel('Search reference, fictional name or exact demo contact').fill(reference);
 const row=page.locator('.lead-row').filter({hasText:reference});await expect(row).toHaveCount(1);await expect(row).toContainText('Resume');await row.click();
 await expect(page).toHaveURL(new RegExp('/applications/'+appId+'$'));await expect(page.getByText('Asha',{exact:true})).toBeVisible();
 const reopened=await (await page.request.get('/api/v1/applications/'+appId)).json();expect(reopened.app.id).toBe(saved.app.id);expect(reopened.app.draft_reference).toBe(reference);expect(reopened.customer).toEqual(saved.customer);expect(reopened.consents).toEqual(saved.consents);expect(reopened.app.step).toBe(saved.app.step);
 await page.getByRole('button',{name:'Sign out',exact:true}).click();
});
