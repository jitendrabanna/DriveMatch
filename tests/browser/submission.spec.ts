import {test,expect,Page} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {client,prepare,completeDocs} from '../integration';
const cfg=JSON.parse(readFileSync('.local/bootstrap.json','utf8'));
async function ready(page:Page){
 await client.login();const d=await completeDocs(await prepare('SC01'));
 await page.goto('/');await page.getByLabel('Demo username').fill('riya');await page.getByLabel('Password',{exact:true}).fill(cfg.demoPassword);await page.getByRole('button',{name:'Sign in to workspace',exact:true}).click();await expect(page.getByRole('heading',{name:'A clear view of your day.'})).toBeVisible();
 await page.goto(`/applications/${d.app.id}?step=4`);await page.getByRole('button',{name:'Accept dealer sharing',exact:true}).click();await page.getByRole('button',{name:'Accept bank sharing',exact:true}).click();await expect(page.getByRole('button',{name:'Submit to both local destinations'})).toBeEnabled();return d;
}
test('S8-UI1 lost submission response reloads one frozen purchase and two deliveries',async({page,browserName})=>{
 await page.setViewportSize({width:390,height:844});const d=await ready(page);let snapshot:string|undefined;
 await page.route(`**/api/v1/applications/${d.app.id}/submit`,async route=>{const response=await route.fetch();expect(response.ok()).toBeTruthy();snapshot=(await response.json()).snapshot;await route.abort('failed');});
 await page.getByRole('button',{name:'Submit to both local destinations'}).click();await expect.poll(()=>snapshot).toBeTruthy();
 await page.reload();await expect(page.getByRole('button',{name:'Submit to both local destinations'})).toBeDisabled();
 await page.goto(`/applications/${d.app.id}?step=5`);await expect(page.getByRole('heading',{name:'Your purchase and submission are saved'})).toBeVisible();await expect(page.getByText('Simulated sent',{exact:true})).toHaveCount(2,{timeout:30000});
 const saved=await client.request(`/applications/${d.app.id}`);expect(saved.snapshot.id).toBe(snapshot);expect(saved.deliveries).toHaveLength(2);expect(saved.deliveries.every((s:any)=>s.attempt_count===1)).toBeTruthy();
 expect(await page.locator('.stepper button').evaluateAll(buttons=>buttons.every(b=>b.scrollWidth<=b.clientWidth+1))).toBeTruthy();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBeTruthy();await page.screenshot({path:`test-results/screenshots/submission-response-loss-${browserName}.png`,fullPage:true});
});
test('S8-UI2 final server preflight reports a changed comparison with a working recovery link',async({page,browserName})=>{
 await page.setViewportSize({width:768,height:1024});const d=await ready(page);
 await page.route(`**/api/v1/applications/${d.app.id}/submit`,async route=>{
  await client.request(`/applications/${d.app.id}/quotes`,{priceId:d.quote.price_id});
  // Remove the optional row header/body guard to exercise business blockers,
  // rather than the separate optimistic-concurrency conflict already API-tested.
  const body=route.request().postDataJSON();delete body.version;await route.continue({postData:JSON.stringify(body)});
 });
 await page.getByRole('button',{name:'Submit to both local destinations'}).click();
 const link=page.getByRole('button',{name:/Update the comparison and explicitly select/});await expect(link).toBeVisible();
 await expect(page.locator('.consent-block b').filter({hasText:'Not granted for this version'})).toHaveCount(2);
 await page.screenshot({path:`test-results/screenshots/submission-linked-blockers-${browserName}.png`,fullPage:true});await link.click();await expect(page).toHaveURL(/step=2/);
 expect((await client.request(`/applications/${d.app.id}`)).deliveries).toHaveLength(0);
});
