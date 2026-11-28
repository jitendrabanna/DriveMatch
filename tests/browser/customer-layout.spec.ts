import {test,expect,type Page} from '@playwright/test';
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
const cfg=JSON.parse(readFileSync('.local/bootstrap.json','utf8'));
const root=process.env.DM_TEST_EVIDENCE_DIR||'test-results/customer-layout-20261127/screenshots';mkdirSync(root,{recursive:true});
const input=(page:Page)=>page.getByLabel('Mobile Number / Aadhaar Number / PAN Number');
const next=(page:Page)=>page.getByRole('button',{name:'Continue to Vehicle',exact:true});
async function login(page:Page){await page.goto('/');await page.getByLabel('Username').fill('riya');await page.getByLabel('Password',{exact:true}).fill(cfg.demoPassword);await page.getByRole('button',{name:'Sign in to workspace'}).click();await page.getByRole('button',{name:/New application/}).click();await expect(input(page)).toBeVisible();}
const stages=(page:Page)=>page.getByRole('navigation',{name:'Purchase stages'}).getByRole('button');
async function geometry(page:Page){return page.evaluate(()=>{
 const rect=(selector:string)=>{const r=document.querySelector(selector)!.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,bottom:r.bottom};};
 return {zoom:visualViewport?.scale,cssZoom:getComputedStyle(document.documentElement).zoom,viewport:{width:innerWidth,height:innerHeight},height:document.documentElement.scrollHeight,width:document.documentElement.scrollWidth,profile:rect('.customer-profile-panel'),finance:rect('.customer-financial-panel'),actions:rect('.workflow-actions')};
});}
for(const [width,height] of [[1366,768],[1920,1080],[1024,768],[768,1024],[390,844]])test(`CUSLAY01 persistent empty/populated panels ${width}x${height}`,async({page,browserName})=>{
 await page.setViewportSize({width,height});await login(page);
 const requests:string[]=[];page.on('request',r=>{if(r.url().includes('/api/v1/')&&r.method()!=='GET')requests.push(new URL(r.url()).pathname);});
 await expect(stages(page)).toHaveCount(5);await expect(stages(page).first()).toHaveAttribute('aria-current','step');
 for(let i=1;i<5;i++)await expect(stages(page).nth(i)).toBeDisabled();
 await expect(input(page)).toHaveValue('');await expect(next(page)).toBeVisible();await expect(next(page)).toBeDisabled();
 await expect(page.locator('.customer-profile-panel dt')).toHaveCount(13);await expect(page.locator('.customer-financial-panel dt')).toHaveCount(5);
 await expect(page.locator('.customer-summary dd')).toHaveText(Array(18).fill('—'));
 await expect(page.locator('.customer-heading')).not.toContainText(/DRAFT-|DM-\d|Saved/);
 await expect(page.locator('aside nav button.active')).toContainText('Leads');await expect(page.locator('.workspace-stage')).toHaveAttribute('data-scene','workflow');
 await expect(page.locator('#branch-help')).toBeVisible();
 const empty=await geometry(page);expect(empty.zoom).toBe(1);expect(empty.cssZoom).toBe('1');expect(empty.width).toBeLessThanOrEqual(width);
 if(width>=1366){expect(empty.height).toBeLessThanOrEqual(height);expect(empty.actions.bottom).toBeLessThanOrEqual(height);}
 await page.screenshot({path:`${root}/${browserName}-initial-${width}.png`,fullPage:true});
 await input(page).fill('0000000001');await input(page).press('Enter');await expect(page.getByText('Asha',{exact:true})).toBeVisible();await expect(next(page)).toBeEnabled();
 for(let i=1;i<5;i++)await expect(stages(page).nth(i)).toBeDisabled();
 await expect(page.locator('.customer-financial-panel')).toContainText('₹0.00');await expect(page.locator('.customer-profile-panel')).toContainText('•••• •••• 0001');
 await page.evaluate(()=>scrollTo(0,0));const populated=await geometry(page);
 if(width>=1366){expect(populated.height).toBeLessThanOrEqual(height);expect(Math.abs(empty.actions.y-populated.actions.y)).toBeLessThanOrEqual(1);expect(populated.profile.height).toBe(empty.profile.height);expect(populated.finance.height).toBe(empty.finance.height);}
 expect(Math.abs(empty.profile.y-populated.profile.y)).toBeLessThanOrEqual(1);
 await page.screenshot({path:`${root}/${browserName}-populated-${width}.png`,fullPage:true});
 expect(requests).toEqual(['/api/v1/customer-lookups']); // No write/create/continue endpoint.
 writeFileSync(`${root}/${browserName}-geometry-${width}.json`,JSON.stringify({empty,populated,requests},null,2));
});
test('CUSLAY02 save-first progression, returned layout, history and route guard',async({page,browserName})=>{
 await page.setViewportSize({width:1366,height:768});await login(page);await input(page).fill('0000000001');await input(page).press('Enter');await expect(next(page)).toBeEnabled();
 let release!:()=>void,accepted=false;const gate=new Promise<void>(resolve=>release=resolve);let count=0;
 await page.route('**/api/v1/customer-lookups/continue',async route=>{count++;const response=await route.fetch();accepted=true;await gate;await route.fulfill({response});});
 await next(page).click();await expect.poll(()=>accepted).toBe(true);await expect(page).toHaveURL(/\/new$/);await expect(page.getByRole('button',{name:'Saving customer…'})).toBeDisabled();
 release();await expect(page.getByRole('heading',{name:'Choose a vehicle'})).toBeVisible();expect(count).toBe(1);
 const id=new URL(page.url()).pathname.split('/').pop();const saved=await(await page.request.get('/api/v1/applications/'+id)).json();expect(saved.app.dm_reference).toBeNull();expect(saved.deliveries).toEqual([]);
 await expect(stages(page).nth(0)).toBeEnabled();await expect(stages(page).nth(1)).toBeEnabled();for(let i=2;i<5;i++)await expect(stages(page).nth(i)).toBeDisabled();
 await expect(page.locator('.workflow-actions').getByRole('button',{name:'Continue to Finance'})).toBeVisible();
 await page.goto(`/applications/${id}?step=4`);await expect(page).toHaveURL(new RegExp(`/applications/${id}\\?step=1$`));
 await stages(page).first().click();await expect(input(page)).toHaveValue('0000000001');await expect(page.getByText('Asha',{exact:true})).toBeVisible();
 await expect(page.locator('.workflow-actions-secondary summary').first()).toHaveText('Edit profile details / view history');
 await page.reload();await expect(input(page)).toHaveValue('0000000001');await expect(stages(page).nth(1)).toBeEnabled();
 await page.evaluate(()=>scrollTo(0,0));const returned=await geometry(page);expect(returned.height).toBeLessThanOrEqual(768);
 await page.screenshot({path:`${root}/${browserName}-returned-1366.png`,fullPage:true});
 await page.getByText('Edit profile details / view history',{exact:true}).click();await expect(page.getByRole('button',{name:'Save profile version'})).toBeVisible();await page.getByText('Profile history',{exact:true}).click();await expect(page.getByText(/v1 ·/).first()).toBeVisible();
 await page.getByText('Edit profile details / view history',{exact:true}).click();await next(page).click();await expect(page.getByRole('heading',{name:'Choose a vehicle'})).toBeVisible();expect(count).toBe(1);expect(new URL(page.url()).pathname).toBe('/applications/'+id);
 await page.getByRole('radio',{name:/Maruti Suzuki Swift/}).check();await page.getByRole('button',{name:'Continue to Finance'}).click();await expect(page.getByRole('heading',{name:'Find suitable financing'})).toBeVisible();await expect(stages(page).nth(2)).toBeEnabled();
 await stages(page).first().click();await expect(stages(page).nth(2)).toBeEnabled();await input(page).fill('invalid');for(let i=1;i<5;i++)await expect(stages(page).nth(i)).toBeDisabled();
 const after=await(await page.request.get('/api/v1/applications/'+id)).json();expect(after.customer.id).toBe(saved.customer.id);expect(after.app.dm_reference).toBeNull();
});
test('CUSLAY03 long values, unknown versus zero, and enlarged-text reflow stay readable',async({page,browserName})=>{
 await page.setViewportSize({width:768,height:1024});await login(page);
 const long='A long supplied address and employer value for wrapping checks. '.repeat(8);
 // Explicit rendering fixture, derived from an actual lookup; never saved.
 await page.route('**/api/v1/customer-lookups',async route=>{
  const response=await route.fetch(),data=await response.json();
  data.address={...data.address,address:long};data.employment={...data.employment,employer:long};
  data.financialProfile={...data.financialProfile,other_income:null,total_existing_emi:'0.00'};
  await route.fulfill({response,json:data});
 });
 await input(page).fill('0000000001');await input(page).press('Enter');await expect(next(page)).toBeEnabled();
 const value=(label:string)=>page.locator('.customer-summary dt').filter({hasText:label}).locator('xpath=following-sibling::dd');
 await expect(value('Other monthly income')).toHaveText('Not supplied');await expect(value('Existing loan EMI / month')).toHaveText('₹0.00');
 for(const label of ['Address','Employer / business'])await expect(value(label)).toHaveText(long.trim());
 await page.addStyleTag({content:'.customer-screen dt,.customer-screen dd{font-size:200% !important}'});
 await next(page).scrollIntoViewIfNeeded();await expect(next(page)).toBeInViewport();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 const clipped=await page.locator('.customer-summary dd').evaluateAll(elements=>elements.some(e=>e.scrollHeight>e.clientHeight+1||e.scrollWidth>e.clientWidth+1));expect(clipped).toBe(false);
 await page.screenshot({path:`${root}/${browserName}-long-values-enlarged-text.png`,fullPage:true});
});
