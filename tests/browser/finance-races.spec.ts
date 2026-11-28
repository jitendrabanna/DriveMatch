import {test,expect,type Page} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {Client} from '../integration';
import {saveLookup} from '../lookup-save-helper';
import {financeContext} from '../../web/app/finance-inputs';
const cfg=JSON.parse(readFileSync('.local/bootstrap.json','utf8'));
const sql=(q:string)=>execFileSync('docker',['compose','exec','-T','postgres','psql','-U','postgres','-d','drivematch','-At','-v','ON_ERROR_STOP=1','-c',q],{encoding:'utf8',windowsHide:true}).trim();
const offers=(p:Page)=>p.locator('.finance-step .offers .card'),savedLabel=(p:Page)=>p.getByText('Comparison current',{exact:true});
async function setup(p:Page){
 const c=new Client();await c.login();const prices=(await c.request('/catalogue')).prices,id=(await saveLookup(c,'0000000001')).id;
 await c.request(`/applications/${id}/quotes`,{priceId:prices.find((v:any)=>v.model==='City').id});let d=await c.request('/applications/'+id);
 await c.request(`/applications/${id}/evaluations`,{principal:'650000.00',downPayment:'170000.00',tenure:60,version:d.app.row_version,context:financeContext(d)});d=await c.request('/applications/'+id);
 await p.goto('/');await p.getByLabel('Username').fill('riya');await p.getByLabel('Password',{exact:true}).fill(cfg.demoPassword);await p.getByRole('button',{name:'Sign in to workspace'}).click();await expect(p.getByRole('button',{name:/New application/})).toBeVisible();return {c,id,d};
}
async function ready(p:Page){await expect(offers(p)).toHaveCount(3);await expect(savedLabel(p)).toContainText('Comparison current');for(const radio of await offers(p).getByRole('radio').all())await expect(radio).toBeEnabled();}

test('RACE_UI delayed older request cannot overwrite newer saved inputs; failed input formatting keeps retry',async({page})=>{
 const {c,id}=await setup(page);let release!:()=>void,seen!:()=>void;const gate=new Promise<void>(r=>release=r),started=new Promise<void>(r=>seen=r);let first=true,writes=0,oldBody:any,denied=0;
 await page.goto(`/applications/${id}?step=2`);await ready(page);
 await page.route('**/actions/evaluate',async route=>{writes++;if(first){first=false;oldBody=route.request().postDataJSON();seen();await gate;const response=await route.fetch();denied=response.status();await route.fulfill({response});}else await route.continue();});
 try{
  await page.getByLabel('Requested loan (INR)',{exact:true}).fill('610000');await page.getByLabel('Down payment (INR)',{exact:true}).fill('210000');await started;
  await expect(page.locator('.finance-offers')).toHaveClass(/outdated/);await expect(savedLabel(page)).toHaveCount(0);
  await c.request(`/applications/${id}/evaluations`,{...oldBody,principal:'600000.00',downPayment:'220000.00'});const newer=await c.request('/applications/'+id);release();
  await expect(page.locator('.finance-step [role=alert]')).toContainText('changed in another tab');expect(denied).toBe(409);expect(await c.request('/applications/'+id)).toEqual(newer);await expect(page.getByLabel('Requested loan (INR)',{exact:true})).toHaveValue('610000');
  await page.getByLabel('Requested loan (INR)',{exact:true}).fill('610000.00');await page.waitForTimeout(4500);expect(writes).toBe(1);await expect(page.getByRole('button',{name:'Retry comparison'})).toBeVisible();await expect(savedLabel(page)).toHaveCount(0);await expect(page.locator('.finance-offers')).toHaveClass(/outdated/);expect(await c.request('/applications/'+id)).toEqual(newer);
  await page.getByRole('button',{name:'Retry comparison'}).click();await ready(page);expect(writes).toBe(2);const final=await c.request('/applications/'+id);expect(final.app.requested_loan).toBe('610000.00');expect(final.app.down_payment).toBe('210000.00');expect(final.app.dm_reference).toBeNull();expect(final.deliveries).toEqual([]);expect(new URL(page.url()).searchParams.get('step')).toBe('2');
 }finally{release();await c.request('/session/logout',{});}
});

test('RACE_UI leaving Finance during a delayed reply cannot replace another saved purchase',async({page})=>{
 const {c,id}=await setup(page);let release!:()=>void,seen!:()=>void;const gate=new Promise<void>(r=>release=r),started=new Promise<void>(r=>seen=r);let writes=0;
 try{
  const other=(await saveLookup(c,'0000000001')).id,price=(await c.request('/catalogue')).prices.find((p:any)=>p.model==='City');
  await c.request(`/applications/${other}/quotes`,{priceId:price.id});let otherSaved=await c.request('/applications/'+other);
  await c.request(`/applications/${other}/evaluations`,{principal:'600000.00',downPayment:'220000.00',tenure:48,version:otherSaved.app.row_version,context:financeContext(otherSaved)});otherSaved=await c.request('/applications/'+other);
  await page.goto(`/applications/${id}?step=2`);await ready(page);
  await page.route('**/actions/evaluate',async route=>{writes++;const response=await route.fetch();seen();await gate;await route.fulfill({response});});
  await page.getByLabel('Tenure',{exact:true}).selectOption('48');await started;
  await page.getByRole('button',{name:/Leads/}).click();await page.getByLabel('Search reference, fictional name or exact demo contact').fill(otherSaved.app.draft_reference);
  const row=page.locator('.lead-row').filter({hasText:otherSaved.app.draft_reference});await expect(row).toBeVisible();await row.click();await ready(page);
  await expect(page).toHaveURL(new RegExp(`/applications/${other}`));await expect(page.getByLabel('Requested loan (INR)',{exact:true})).toHaveValue('600000.00');
  release();await page.waitForTimeout(1100);await ready(page);expect(writes).toBe(1);
  expect(await c.request('/applications/'+other)).toEqual(otherSaved);await expect(page.getByLabel('Down payment (INR)',{exact:true})).toHaveValue('220000.00');await expect(page.getByLabel('Tenure',{exact:true})).toHaveValue('48');
  const firstSaved=await c.request('/applications/'+id);expect(firstSaved.app.requested_loan).toBe('650000.00');expect(firstSaved.app.tenure).toBe(48);expect(firstSaved.app.dm_reference).toBeNull();expect(firstSaved.deliveries).toEqual([]);
 }finally{release?.();await c.request('/session/logout',{});}
});

for(const kind of ['comparison','active-offer'])test(`RACE_UI ${kind} expires and refreshes once with preserved history`,async({page})=>{
 const {c,id,d}=await setup(page);let release!:()=>void,seen!:()=>void;const gate=new Promise<void>(r=>release=r),started=new Promise<void>(r=>seen=r);let writes=0;
 // Only this newly created test purchase gets a short lifetime. No shared bank
 // fixtures, customer profile, presenter record or source price is modified.
 if(kind==='comparison')sql(`update eligibility_checks set expires_at=now()+interval '3 seconds' where id='${d.check.id}' and application_id='${id}'`);
 else sql(`update eligibility_bank_results set valid_until=now()+interval '3 seconds' where check_id='${d.check.id}' and outcome!='UNAVAILABLE'`);
 const historical=sql(`select md5(string_agg(to_jsonb(r)::text,'' order by r.id)) from eligibility_bank_results r where check_id='${d.check.id}'`),oldExpiry=sql(`select expires_at::text from eligibility_checks where id='${d.check.id}'`);
 await page.route('**/actions/evaluate',async route=>{writes++;const response=await route.fetch();if(writes===1){seen();await gate;}await route.fulfill({response});});
 try{
  await page.goto(`/applications/${id}?step=2`);await ready(page);expect(writes).toBe(0);await started;await expect(page.getByText('Updating offers…',{exact:true})).toBeVisible();await expect(savedLabel(page)).toHaveCount(0);await expect(page.locator('.finance-offers')).toHaveClass(/outdated/);release();await ready(page);
  const refreshed=await c.request('/applications/'+id);expect(refreshed.check.id).not.toBe(d.check.id);expect(Date.parse(refreshed.check.expires_at)).toBeGreaterThan(Date.now());expect(refreshed.quote).toEqual(d.quote);expect(refreshed.app.dm_reference).toBeNull();
  await page.waitForTimeout(4500);expect(writes).toBe(1);expect((await c.request('/applications/'+id)).check.id).toBe(refreshed.check.id);
  expect(sql(`select md5(string_agg(to_jsonb(r)::text,'' order by r.id)) from eligibility_bank_results r where check_id='${d.check.id}'`)).toBe(historical);expect(sql(`select expires_at::text from eligibility_checks where id='${d.check.id}'`)).toBe(oldExpiry);
 }finally{release();await c.request('/session/logout',{});}
});
