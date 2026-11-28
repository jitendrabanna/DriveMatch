import {test,expect,type Page} from '@playwright/test';
import {readFileSync,mkdirSync} from 'node:fs';
import {client as c,completeDocs,approveAndSubmit} from '../integration';
import {saveLookup} from '../lookup-save-helper';
const cfg=JSON.parse(readFileSync('.local/bootstrap.json','utf8'));
const root=(process.env.DM_TEST_EVIDENCE_DIR||'test-results/finance-state-20261110/browser')+'/screenshots';
const get=(id:string)=>c.request('/applications/'+id);
async function login(p:Page){await p.goto('/');await p.getByLabel('Username').fill('riya');await p.getByLabel('Password',{exact:true}).fill(cfg.demoPassword);await p.getByRole('button',{name:'Sign in to workspace'}).click();await expect(p.getByRole('button',{name:/New application/})).toBeVisible();}
async function setup(){await c.login();const id=(await saveLookup(c,'0000000001')).id,price=(await c.request('/catalogue')).prices.find((p:any)=>p.model==='City');await c.request(`/applications/${id}/quotes`,{priceId:price.id});return id;}
for(const [width,height] of [[768,1024],[1440,900]])test(`FINSTATE_UI saved changed values survive back, refresh and signed-out reopen ${width}x${height}`,async({page,browserName})=>{
 const id=await setup();let evaluations=0;page.on('request',r=>{if(r.url().endsWith('/actions/evaluate'))evaluations++;});
 try{
  await page.setViewportSize({width,height});await login(page);await page.goto(`/applications/${id}?step=2`);await expect(page.locator('.offers .card')).toHaveCount(3);
  await page.getByLabel('Requested loan (INR)',{exact:true}).fill('600000');await page.getByLabel('Down payment (INR)',{exact:true}).fill('220000');await page.getByLabel('Tenure',{exact:true}).selectOption('48');
  await expect.poll(async()=>(await get(id)).app.tenure).toBe(48);await expect(page.locator('.offers .card')).toHaveCount(3);const compared=await get(id);
  expect(compared.app.dm_reference).toBeNull();expect(compared.deliveries).toEqual([]);
  await page.locator('.offers .card').filter({has:page.getByRole('heading',{name:'State Bank of India'})}).getByRole('radio').check();await page.getByRole('button',{name:/Confirm selection & create lead/}).click();await expect(page.getByRole('button',{name:'Get demo sample documents'})).toBeVisible();
  const selected=await get(id),writes=evaluations;expect(selected.check.id).toBe(compared.check.id);expect(selected.selection.result_id).toBe(compared.results[2].id);
  await page.getByRole('button',{name:'3 Finance',exact:true}).click();await restored();await page.reload();await restored();
  await page.getByRole('button',{name:'2 Vehicle',exact:true}).click();await expect(page.getByRole('radio',{name:/City/})).toBeChecked();await page.getByRole('button',{name:'3 Finance',exact:true}).click();await restored();
  await page.getByRole('button',{name:'Sign out',exact:true}).click();await login(page);await page.goto(`/applications/${id}?step=2`);await restored();
  expect(evaluations).toBe(writes);expect(await get(id)).toEqual(selected);
  mkdirSync(root,{recursive:true});await page.screenshot({path:`${root}/${browserName}-restored-${width}.png`,fullPage:true});
  await page.getByRole('button',{name:'Confirm selection & create lead →',exact:true}).click();await expect(page.getByRole('button',{name:'Get demo sample documents'})).toBeVisible();expect(await get(id)).toEqual(selected);
  async function restored(){await expect(page.getByRole('button',{name:'Confirm selection & create lead →',exact:true})).toBeEnabled();await expect(page.getByLabel('Requested loan (INR)',{exact:true})).toHaveValue('600000.00');await expect(page.getByLabel('Down payment (INR)',{exact:true})).toHaveValue('220000.00');await expect(page.getByLabel('Tenure',{exact:true})).toHaveValue('48');await expect(page.locator('.finance-context-heading')).toContainText(selected.app.dm_reference);}
 }finally{await c.request('/session/logout',{});}
});

test('FINSTATE_UI submitted Finance stays read-only and never auto-compares',async({page,browserName})=>{
 const id=await setup();try{
  await c.request(`/applications/${id}/evaluations`,{principal:'650000.00',downPayment:'170000.00',tenure:60});let d=await get(id);await c.request(`/applications/${id}/selection`,{resultId:d.results[0].id,version:d.app.row_version});d=await approveAndSubmit(await completeDocs(await get(id)));
  let writes=0;page.on('request',r=>{if(r.url().endsWith('/actions/evaluate')||r.url().endsWith('/actions/select'))writes++;});
  await login(page);await page.goto(`/applications/${id}?step=2`);await readOnly();
  await page.reload();await readOnly();await page.waitForTimeout(700);
  expect(writes).toBe(0);expect(await get(id)).toEqual(d);
  await page.getByRole('button',{name:'View delivery and history →',exact:true}).click();await expect(page.getByRole('heading',{name:'Frozen submission summary'})).toBeVisible();expect(await get(id)).toEqual(d);
  mkdirSync(root,{recursive:true});await page.screenshot({path:`${root}/${browserName}-submitted-read-only.png`,fullPage:true});
  async function readOnly(){await expect(page.getByText(/Submitted or withdrawn purchase: original evidence is read-only/)).toBeVisible();for(const name of ['Requested loan (INR)','Down payment (INR)','Tenure'])await expect(page.getByLabel(name,{exact:true})).toBeDisabled();await expect(page.locator('.offers .card')).toHaveCount(3);for(const radio of await page.locator('.offers .card input[type=radio]').all())await expect(radio).toBeDisabled();await expect(page.getByRole('button',{name:/Confirm selection & create lead/})).toBeDisabled();}
 }finally{await c.request('/session/logout',{});}
});
