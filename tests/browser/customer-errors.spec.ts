import {test,expect,type Page} from '@playwright/test';
import {readFileSync,mkdirSync} from 'node:fs';
import {invalidIdentifierMessage,customerNotFoundMessage,customerNotUniqueMessage,customerLookupUnavailableMessage} from '../../api/src/modules/customer/identifier';
const cfg=JSON.parse(readFileSync('.local/bootstrap.json','utf8')),root=process.env.DM_TEST_EVIDENCE_DIR||'test-results/customer-errors-20261105';
const input=(page:Page)=>page.getByLabel('Mobile Number / Aadhaar Number / PAN Number');
const next=(page:Page)=>page.getByRole('button',{name:'Continue to Vehicle'});
async function login(page:Page){await page.goto('/');await page.getByLabel('Username').fill('riya');await page.getByLabel('Password',{exact:true}).fill(cfg.demoPassword);await page.getByRole('button',{name:'Sign in to workspace'}).click();await page.getByRole('button',{name:/New application/}).click();await expect(input(page)).toBeVisible();}
async function lookup(page:Page,value:string){await input(page).fill(value);await input(page).press('Enter');}
async function cleared(page:Page){await expect(page.locator('.customer-summary')).toHaveCount(1);await expect(page.locator('.customer-summary dd')).toHaveText(Array(18).fill('—'));await expect(next(page)).toBeDisabled();await expect(page.getByText('Asha',{exact:true})).toHaveCount(0);}
for(const [width,height] of [[390,844],[768,1024],[1440,900]])test(`Invalid input never requests lookup; not-found never falls back ${width}x${height}`,async({page,browserName})=>{
 await page.setViewportSize({width,height});await login(page);let requests=0;const urls:string[]=[];
 page.on('request',r=>{urls.push(r.url());if(new URL(r.url()).pathname==='/api/v1/customer-lookups')requests++;});
 for(const value of ['', '123','00000O0001','DEMOA-0001A']){
  await lookup(page,value);await expect(page.locator('#customer-identifier-error')).toHaveText(invalidIdentifierMessage);await expect(input(page)).toBeFocused();await expect(input(page)).toHaveAttribute('aria-invalid','true');await expect(input(page)).toHaveAttribute('aria-describedby','customer-identifier-error');await cleared(page);
 }
 expect(requests).toBe(0);
 await lookup(page,'0000000001');await expect(page.getByText('Asha',{exact:true})).toBeVisible();await expect(next(page)).toBeEnabled();
 await lookup(page,'invalid');await expect(page.locator('#customer-identifier-error')).toHaveText(invalidIdentifierMessage);await cleared(page);expect(requests).toBe(1);
 await lookup(page,'0000987654');await expect(page.locator('#customer-lookup-error')).toHaveText(customerNotFoundMessage);await cleared(page);expect(requests).toBe(2);
 expect(urls.every(url=>!['0000000001','0000987654','DEMOA-0001A'].some(value=>url.includes(value)))).toBe(true);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);mkdirSync(root,{recursive:true});await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:`${root}/${browserName}-not-found-${width}.png`,fullPage:true});
 await page.getByRole('button',{name:'Sign out',exact:true}).click();
});
test('Ambiguous response requires another identifier and cannot retain the previous profile',async({page})=>{
 await login(page);await lookup(page,'0000000001');await expect(page.getByText('Asha',{exact:true})).toBeVisible();
 // Explicit response fixture: DB uniqueness normally prevents this condition.
 await page.route('**/api/v1/customer-lookups',route=>route.fulfill({status:409,contentType:'application/json',body:JSON.stringify({message:customerNotUniqueMessage})}));
 await lookup(page,'DEMOA0005A');await expect(page.locator('#customer-lookup-error')).toHaveText(customerNotUniqueMessage);await cleared(page);
 await page.unroute('**/api/v1/customer-lookups');await lookup(page,'0000000005');await expect(page.getByText('Esha',{exact:true})).toBeVisible();await expect(next(page)).toBeEnabled();await page.getByRole('button',{name:'Sign out',exact:true}).click();
});
test('Dependency error is retryable, redacts backend details and masks profile identifiers',async({page})=>{
 await login(page);const urls:string[]=[],logs:string[]=[];page.on('request',r=>urls.push(r.url()));page.on('console',m=>logs.push(m.text()));
 await lookup(page,'000000000001');await expect(page.getByText('Asha',{exact:true})).toBeVisible();const summary=page.locator('.customer-summary');await expect(summary).toContainText('•••• •••• 0001');await expect(summary).toContainText('••••••001A');await expect(summary).not.toContainText('000000000001');await expect(summary).not.toContainText('DEMOA0001A');
 await page.route('**/api/v1/customer-lookups',route=>route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({message:'PRIVATE_BACKEND_DETAIL DEMOA0001A'})}));
 await lookup(page,'DEMOA0001A');await expect(page.locator('#customer-lookup-error')).toHaveText(customerLookupUnavailableMessage);await expect(page.locator('main')).not.toContainText('PRIVATE_BACKEND_DETAIL');await cleared(page);
 await page.unroute('**/api/v1/customer-lookups');await input(page).press('Enter');await expect(page.getByText('Asha',{exact:true})).toBeVisible();await expect(next(page)).toBeEnabled();
 expect(urls.join(' ')).not.toMatch(/DEMOA0001A|000000000001/);expect(logs.join(' ')).not.toMatch(/DEMOA0001A|000000000001|PRIVATE_BACKEND_DETAIL/);expect(await page.evaluate(()=>({local:Object.keys(localStorage),session:Object.keys(sessionStorage)}))).toEqual({local:[],session:[]});
 await page.getByRole('button',{name:'Sign out',exact:true}).click();
});
test('Saved Customer hides old details on failed search and unmet readiness cannot enable Vehicle',async({page})=>{
 await login(page);await lookup(page,'0000000001');await next(page).click();await expect(page.getByRole('heading',{name:'Choose a vehicle',exact:true})).toBeVisible();await page.getByRole('button',{name:'1 Customer',exact:true}).click();await expect(page).toHaveURL(/step=0$/);await expect(page.getByText('Asha',{exact:true})).toBeVisible();
 await lookup(page,'bad');await expect(page.locator('#customer-identifier-error')).toHaveText(invalidIdentifierMessage);await cleared(page);await expect(page.getByRole('button',{name:'2 Vehicle',exact:true})).toBeDisabled();
 await lookup(page,'0000987654');await expect(page.locator('#customer-lookup-error')).toHaveText(customerNotFoundMessage);await cleared(page);
 await page.route(/\/api\/v1\/applications\/[^/?]+\/customer-lookup$/,async route=>{const response=await route.fetch();const data=await response.json();await route.fulfill({response,json:{...data,customerReady:false}});});
 await lookup(page,'0000000001');await expect(page.locator('#customer-lookup-error')).toBeVisible();await cleared(page);await expect(page.getByRole('button',{name:'2 Vehicle',exact:true})).toBeDisabled();
 await page.unroute(/\/api\/v1\/applications\/[^/?]+\/customer-lookup$/);await input(page).press('Enter');await expect(page.getByText('Asha',{exact:true})).toBeVisible();await expect(next(page)).toBeEnabled();await page.getByRole('button',{name:'Sign out',exact:true}).click();
});
