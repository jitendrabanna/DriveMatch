import {test,expect,type Page} from '@playwright/test';
import {readFileSync,mkdirSync} from 'node:fs';
const cfg=JSON.parse(readFileSync('.local/bootstrap.json','utf8')),root=process.env.DM_TEST_EVIDENCE_DIR||'test-results/onboarding-simplification-20261105';
async function removedControls(page:Page){
 for(const label of ['Customer permission · role-play','Customer demo panel','CUSTOMER DEMO PANEL','Verify the fictional contact','Accept profile retrieval','Decline','Create demo code','Request a new demo code','Show current demo code','Return to staff · hide demo code','Run identity simulation & retrieve profile'])await expect(page.getByText(label,{exact:true})).toHaveCount(0);
 await expect(page.locator('input[autocomplete=one-time-code],input[name=code]')).toHaveCount(0);
 expect(await page.locator('main').innerText()).not.toMatch(/role.play|resend|countdown|SEBI.approved/i);
}
for(const [width,height] of [[390,844],[768,1024],[1440,900]])test(`Lookup-only onboarding with no hidden verification requests ${width}x${height}`,async({page,browserName})=>{
 await page.setViewportSize({width,height});await page.goto('/');await page.getByLabel('Demo username').fill('riya');await page.getByLabel('Password',{exact:true}).fill(cfg.demoPassword);await page.getByRole('button',{name:'Sign in to workspace'}).click();
 const removedRequests:string[]=[];page.on('request',r=>{if(/\/(profile-retrieval|verifications)(\/|$)|\/actions\/(profile-consent|challenge|code|verify|retrieve)$/.test(new URL(r.url()).pathname))removedRequests.push(new URL(r.url()).pathname);});
 await page.getByRole('button',{name:/New application/}).click();await removedControls(page);
 const input=page.getByLabel('Mobile Number / Aadhaar Number / PAN Number');await input.fill('0000000001');const response=page.waitForResponse(r=>new URL(r.url()).pathname==='/api/v1/customer-lookups');await input.press('Enter');
 expect((await(await response).json()).app).toBeUndefined();await expect(page.getByRole('heading',{name:'Financial Summary — Simulated',exact:true})).toBeVisible();await expect(page.getByRole('button',{name:'Continue to Vehicle'})).toBeEnabled();await removedControls(page);
 const savedReply=page.waitForResponse(r=>r.url().endsWith('/customer-lookups/continue'));await page.getByRole('button',{name:'Continue to Vehicle'}).click();const id=(await(await savedReply).json()).id;await expect(page.getByRole('heading',{name:'Choose a vehicle',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'1 Customer',exact:true}).click();await expect(page).toHaveURL(new RegExp(`/applications/${id}\\?step=0$`));await expect(page.getByRole('heading',{name:'Financial Summary — Simulated',exact:true})).toBeVisible();await removedControls(page);await page.reload();await expect(page.getByRole('heading',{name:'Financial Summary — Simulated',exact:true})).toBeVisible();await removedControls(page);
 const saved=await(await page.request.get('/api/v1/applications/'+id)).json();expect(saved.customerLookup.status).toBe('SIMULATED_PROFILE_RETRIEVED');expect(saved.consents).toEqual([]);expect(saved.verifications).toEqual([]);expect(saved.challenge).toBeNull();expect(removedRequests).toEqual([]);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);mkdirSync(root,{recursive:true});await page.screenshot({path:`${root}/${browserName}-customer-${width}.png`,fullPage:true});
 await page.getByRole('button',{name:'Continue to Vehicle'}).click();await page.getByRole('radio',{name:/Demo Aurora City/}).check();await page.getByRole('button',{name:'Continue to Finance'}).click();await expect(page.getByRole('button',{name:'Save inputs & compare'})).toBeVisible();expect(removedRequests).toEqual([]);
 await page.getByRole('button',{name:'Sign out',exact:true}).click();
});
