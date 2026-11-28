import {saveLookup} from '../lookup-save-helper';
import {test,expect,type Page} from '@playwright/test';
import {readFileSync,mkdirSync} from 'node:fs';
import {Client} from '../integration';
const cfg=JSON.parse(readFileSync('.local/bootstrap.json','utf8')),root=process.env.DM_TEST_EVIDENCE_DIR||'test-results/customer-profile-20261105';
const field=(page:Page,name:string)=>page.locator('dt').filter({hasText:new RegExp('^'+name+'$')}).locator('xpath=following-sibling::dd[1]');
async function login(page:Page){await page.goto('/');await page.getByLabel('Username').fill('riya');await page.getByLabel('Password',{exact:true}).fill(cfg.demoPassword);await page.getByRole('button',{name:'Sign in to workspace'}).click();await expect(page.getByRole('button',{name:/New application/})).toBeVisible();}
for(const [width,height] of [[390,844],[768,1024],[1024,768],[1440,900],[1920,1080]])test(`Customer screen empty state, saved fields and tablet layout at ${width}x${height}`,async({page,browserName})=>{
 await page.setViewportSize({width,height});await login(page);await page.getByRole('button',{name:/New application/}).click();
 await expect(page.getByRole('heading',{name:'Customer Details',exact:true})).toBeVisible();await expect(page.getByText('Enter a customer identifier to continue.',{exact:true})).toBeVisible();
 await expect(page.locator('main input')).toHaveCount(1);await expect(page.locator('.customer-summary')).toHaveCount(1);await expect(page.locator('.customer-summary dd')).toHaveText(Array(18).fill('—'));await expect(page.getByRole('button',{name:'Continue to Vehicle'})).toBeDisabled();
 await expect(page.getByRole('button',{name:'Retrieve customer'})).toHaveCount(0);await expect(page.getByText('Sample customer numbers',{exact:true})).toHaveCount(0);
 const input=page.getByLabel('Mobile Number / Aadhaar Number / PAN Number');await expect(input).toHaveAttribute('enterkeyhint','search');expect(await input.evaluate(el=>({height:el.getBoundingClientRect().height,font:parseFloat(getComputedStyle(el).fontSize)}))).toEqual({height:48,font:16});
 mkdirSync(root,{recursive:true});await page.screenshot({path:`${root}/${browserName}-empty-${width}.png`,fullPage:true});
 await page.getByLabel('Mobile Number / Aadhaar Number / PAN Number').fill('demoa0001a');await page.getByLabel('Mobile Number / Aadhaar Number / PAN Number').press('Enter');
 await expect(page.getByText('Asha',{exact:true})).toBeVisible();await expect(page.getByRole('heading',{name:'Financial Summary — Simulated',exact:true})).toBeVisible();
 for(const [name,value] of [['Mobile number','0000000001'],['Email','Not supplied'],['Date of birth','01/01/1990'],['Net monthly income','₹80,000.00'],['Other monthly income','₹0.00'],['Other monthly obligations','₹2,000.00'],['Existing loan EMI / month','₹10,000.00'],['Illustrative credit score','760']])await expect(field(page,name)).toHaveText(value);
 await expect(page).toHaveURL(/\/new$/);expect(await page.locator('main').innerText()).not.toMatch(/SC\d{2}|Run Simulation|Retrieve Profile/);
 await expect(page.getByRole('heading',{name:'Customer Profile',exact:true})).toBeVisible();await expect(page.getByText('Enter a customer identifier to continue.',{exact:true})).toHaveCount(0);
 await input.focus();await page.keyboard.press('Tab');await expect(page.getByRole('button',{name:'Continue to Vehicle'})).toBeFocused();expect((await page.getByRole('button',{name:'Continue to Vehicle'}).boundingBox())!.height).toBeGreaterThanOrEqual(44);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);mkdirSync(root,{recursive:true});await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:`${root}/${browserName}-profile-${width}.png`,fullPage:true});
 await page.getByRole('button',{name:'Continue to Vehicle'}).click();await expect(page.getByRole('heading',{name:'Choose a vehicle',exact:true})).toBeVisible();await page.getByRole('button',{name:'1 Customer',exact:true}).click();
 await expect(field(page,'Mobile number')).toHaveText('0000000001');await expect(page.getByRole('heading',{name:'Financial Summary — Simulated',exact:true})).toBeVisible();expect(await page.locator('main').innerText()).not.toMatch(/SC\d{2}/);
 await expect(page.getByRole('heading',{name:'Customer Details',exact:true})).toBeVisible();await expect(page.locator('.purchase-savebar')).toHaveCount(0);await expect(page.getByText('Server record',{exact:false})).toHaveCount(0);await expect(page.getByRole('button',{name:'Save profile version'})).not.toBeVisible();await expect(page.getByText('Edit profile details / view history',{exact:true})).toBeVisible();
 await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:`${root}/${browserName}-saved-${width}.png`,fullPage:true});
 await page.getByRole('button',{name:'Sign out',exact:true}).click();
});

test('Saved draft without a retrieved profile shows an empty Customer screen',async({page})=>{
 const api=new Client();await api.login();const m=await api.request('/masters'),draft=await api.request('/applications',{scenarioId:m.scenarios.find((x:any)=>x.scenario_code==='SC04').id});
 await login(page);await page.goto(`/applications/${draft.id}?step=0`);await expect(page.getByRole('heading',{name:'Customer Details',exact:true})).toBeVisible();
 await expect(page.getByText('Enter a customer identifier to continue.',{exact:true})).toBeVisible();await expect(page.locator('.customer-summary')).toHaveCount(1);await expect(page.locator('.customer-summary dd')).toHaveText(Array(18).fill('—'));await expect(page.locator('main dd')).toHaveText(Array(18).fill('—'));await expect(page.getByRole('button',{name:'Continue to Vehicle'})).toBeDisabled();
 expect(await page.locator('main').innerText()).not.toMatch(/SC04/);await expect(page.getByText('Dev',{exact:true})).toHaveCount(0);await page.getByRole('button',{name:'Sign out',exact:true}).click();await api.request('/session/logout',{});
});
test('Unknown stored fields stay unavailable; declared zero and profile version remain distinct',async({page})=>{
 const api=new Client();await api.login();const m=await api.request('/masters'),draft=await api.request('/applications',{scenarioId:m.scenarios.find((x:any)=>x.scenario_code==='SC04').id});
 await saveLookup(api,'0000000004',draft.id);await login(page);await page.goto(`/applications/${draft.id}?step=0`);
 await expect(field(page,'Address')).toHaveText('Not supplied');await expect(field(page,'Employer / business')).toHaveText('Not supplied');await expect(field(page,'Other monthly income')).toHaveText('₹0.00');
 await api.request(`/applications/${draft.id}/actions/profile`,{net_income:'91234.56',other_income:'',total_existing_emi:'0.00',other_obligations:'2300.00',address:'Stored browser residence',city:'Test City',state:'Test State',employment_type:'SELF_EMPLOYED',employer:'Stored browser business',occupation:'Stored occupation',reason:'Stored field browser test correction'});await page.reload();
 await expect(page.getByText('Declared correction · v2',{exact:true})).toBeVisible();await expect(field(page,'Other monthly income')).toHaveText('Not supplied');await expect(field(page,'Existing loan EMI / month')).toHaveText('₹0.00');await expect(field(page,'Net monthly income')).toHaveText('₹91,234.56');await expect(field(page,'Address')).toHaveText('Stored browser residence');
 const input=page.getByLabel('Mobile Number / Aadhaar Number / PAN Number');await input.fill('demoa0004a');await input.press('Enter');await expect(page.getByText('Declared correction · v2',{exact:true})).toBeVisible();await expect(field(page,'Net monthly income')).toHaveText('₹91,234.56');
 await page.getByRole('button',{name:'Sign out',exact:true}).click();await api.request('/session/logout',{});
});
