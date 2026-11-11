import {test,expect} from '@playwright/test';
import {readFileSync,mkdirSync} from 'node:fs';
const cfg=JSON.parse(readFileSync('.local/bootstrap.json','utf8')),pack=JSON.parse(readFileSync('seeds/customer-lookup-v2.json','utf8'));
const root=process.env.DM_TEST_EVIDENCE_DIR||'test-results/presenter-seed-20261105';
for(const [width,height] of [[390,844],[768,1024],[1440,900]])test(`Different seeded customers through the one-input lookup ${width}x${height}`,async({page,browserName})=>{
 await page.setViewportSize({width,height});await page.goto('/');await page.getByLabel('Demo username').fill('riya');await page.getByLabel('Password',{exact:true}).fill(cfg.demoPassword);await page.getByRole('button',{name:'Sign in to workspace'}).click();await page.getByRole('button',{name:/New application/}).click();
 const input=page.getByLabel('Mobile Number / Aadhaar Number / PAN Number');let saves=0;page.on('request',r=>{if(r.url().endsWith('/customer-lookups/continue'))saves++;});
 for(const [index,sample] of pack.customers.entries()){
  await input.fill([sample.mobile,sample.aadhaar,sample.pan][index%3]);await input.press('Enter');await expect(page.getByRole('region',{name:'Customer Profile',exact:true}).getByText(sample.profile.full_name,{exact:true})).toBeVisible();
  const field=(name:string)=>page.locator('dt').filter({hasText:new RegExp('^'+name+'$')}).locator('xpath=following-sibling::dd[1]');
  await expect(field('Net monthly income')).toHaveText('₹'+Number(sample.profile.net_income).toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2}));
  await expect(field('Illustrative credit score')).toHaveText(sample.profile.score===null?'Not supplied':String(sample.profile.score));
  await expect(page.getByRole('button',{name:'Continue to Vehicle'})).toBeEnabled();await expect(page).toHaveURL(/\/new$/);await expect(page.getByLabel('Demonstration scenario')).toHaveCount(0);
  if(sample.profile.full_name==='Ravi'){await expect(field('Other monthly income')).toHaveText('Not supplied');await expect(field('Existing loan EMI / month')).toHaveText('₹0.00');}
 }
 expect(saves).toBe(0);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);mkdirSync(root,{recursive:true});await page.screenshot({path:`${root}/${browserName}-distinct-profiles-${width}.png`,fullPage:true});
 // Explicitly save one new customer's normal draft; never a profile lookup write.
 await input.fill('0000000012');await input.press('Enter');await expect(page.getByRole('region',{name:'Customer Profile',exact:true}).getByText('Neha',{exact:true})).toBeVisible();await page.getByRole('button',{name:'Continue to Vehicle'}).click();await expect(page.getByRole('heading',{name:'Choose a vehicle',exact:true})).toBeVisible();expect(saves).toBe(1);
 await page.getByRole('button',{name:'1 Customer',exact:true}).click();await expect(input).toHaveValue('0000000012');await expect(page).toHaveURL(/step=0$/);await page.reload();await expect(input).toHaveValue('0000000012');await expect(page.getByRole('region',{name:'Customer Profile',exact:true}).getByText('Neha',{exact:true})).toBeVisible();await page.getByRole('button',{name:'Sign out',exact:true}).click();
});
