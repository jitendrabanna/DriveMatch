import {test,expect,type Page} from '@playwright/test';
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
const cfg=JSON.parse(readFileSync('.local/bootstrap.json','utf8'));
test.use({actionTimeout:15000});
const root='test-results/shared-layout-20261203';mkdirSync(root+'/screenshots',{recursive:true});
async function login(page:Page){await page.goto('/');await page.getByLabel('Username',{exact:true}).fill('riya');await page.getByLabel('Password',{exact:true}).fill(cfg.demoPassword);await page.getByRole('button',{name:'Sign in to workspace',exact:true}).click();await expect(page.getByRole('heading',{name:'Recent work',exact:true})).toBeVisible();}
async function json(page:Page,path:string){const r=await page.request.get('/api/v1'+path);expect(r.ok()).toBe(true);return r.json();}
async function geometry(page:Page){
 const g=await page.evaluate(()=>{const rect=(s:string)=>{const r=document.querySelector(s)!.getBoundingClientRect();return {x:r.x,y:r.y,right:r.right,bottom:r.bottom,width:r.width,height:r.height};};
 const content=rect('.workspace-hero-content'),art=rect('.workspace-hero-art'),hero=rect('.workspace-hero');
 const elements=[...document.querySelectorAll('.workspace-hero-content h1,.workspace-hero-metadata,.workspace-hero-status,.workspace-hero .workflow-stepper,.workspace-hero-notices')].map(e=>({right:e.getBoundingClientRect().right,width:e.getBoundingClientRect().width,scroll:e.scrollWidth,client:e.clientWidth}));
 const body=document.querySelector('.workspace>:is(.dashboard-kpi-strip,.dashboard-recent-work,.customer-screen,.vehicle-step,.finance-step,.documents-step,.review-step,.history-step)')!;
 const scene=document.querySelector('.workspace-hero')!.getAttribute('data-art')!,scale=art.width*1.9/1672,pct=scene==='home'?.18:.22;
 const subjects=scene==='home'?{x:820,y:200,right:1630,bottom:345}:{x:895,y:180,right:1590,bottom:405};
 const offsetX=art.width-art.width*1.9,offsetY=(art.height-941*scale)*pct;
 return {width:innerWidth,scrollWidth:document.documentElement.scrollWidth,zoom:visualViewport?.scale,hero,content,art,elements,bodyTop:body.getBoundingClientRect().top,scene,subjectBounds:{x:offsetX+subjects.x*scale,y:offsetY+subjects.y*scale,right:offsetX+subjects.right*scale,bottom:offsetY+subjects.bottom*scale}};
 });
 expect(g.scrollWidth).toBeLessThanOrEqual(g.width+1);expect(g.zoom).toBe(1);expect(g.bodyTop).toBeGreaterThanOrEqual(g.hero.bottom+10);
 for(const e of g.elements){expect(e.right).toBeLessThanOrEqual(g.content.right+1);expect(e.scroll).toBeLessThanOrEqual(e.client+1);}
 if(g.width>1100)expect(g.content.right+15).toBeLessThanOrEqual(g.art.x);else expect(g.art.y).toBeGreaterThanOrEqual(g.content.bottom+10);
 expect(g.subjectBounds.x).toBeGreaterThanOrEqual(0);expect(g.subjectBounds.y).toBeGreaterThanOrEqual(0);expect(g.subjectBounds.right).toBeLessThanOrEqual(g.art.width);expect(g.subjectBounds.bottom).toBeLessThanOrEqual(g.art.height);
 await expect(page.locator('.workspace').getByLabel('Authorized branch')).toHaveCount(0);await expect(page.locator('#branch-help,.workspace-context')).toHaveCount(0);
 await expect(page.locator('.app-header .identity')).toBeVisible();await expect(page.getByRole('button',{name:'Sign out',exact:true})).toBeVisible();
 return g;
}
async function capture(page:Page,name:string){await page.evaluate(()=>scrollTo(0,0));const g=await geometry(page);await page.screenshot({path:`${root}/screenshots/${name}.png`,fullPage:true});return g;}
for(const [width,height] of [[1672,941],[1920,1080],[1366,768],[1024,768],[768,1024],[390,844]])test(`SHARED01 listings and six saved steps ${width}x${height}`,async({page,browserName})=>{
 await page.setViewportSize({width,height});await login(page);const session=await json(page,'/session');
 const measurements:Record<string,unknown>={};
 for(const [route,title] of [['dashboard','Recent work'],['leads','Search purchases']]){
  await page.goto('/'+route);const panel=page.getByRole('region',{name:title+' results'});await expect(panel).toHaveAttribute('aria-busy','false');
  await expect(page.getByRole('button',{name:'New application',exact:true})).toHaveCount(1);await expect(page.locator('.dashboard-panel-heading').getByRole('button',{name:'New application',exact:true})).toBeVisible();
  await expect(page.locator('.dashboard-kpi-strip')).toHaveCount(route==='dashboard'?1:0);await expect(page.getByRole('columnheader')).toHaveText(['Reference','Customer','Status','Date/time (IST)','Action']);
  const rows=await json(page,'/applications');await expect(page.locator('.dashboard-reference')).toHaveText(rows.rows.map((r:any)=>r.dm_reference||r.draft_reference));
  measurements[route]=await capture(page,`${browserName}-${route}-${width}-${height}`);
 }
 const found=await json(page,'/applications?status=SUBMITTED'),id=found.rows[0].id,before=await json(page,'/applications/'+id);
 for(let step=0;step<6;step++){
  await page.goto(`/applications/${id}?step=${step}`);await expect(page.locator('.workspace-hero-metadata')).toContainText(before.app.dm_reference);await expect(page.locator('.workflow-stepper button')).toHaveCount(6);
  await expect(page.locator('.workflow-stepper button').nth(step)).toHaveAttribute('aria-current','step');
  measurements['step'+step]=await capture(page,`${browserName}-step${step}-${width}-${height}`);
 }
 await expect(page.locator('.frozen-summary')).toContainText(before.snapshot.summary.customer.name);await expect(page.getByRole('button',{name:'Submit to Dealer CRM',exact:true})).toHaveCount(0);
 await page.getByRole('button',{name:'View full history',exact:true}).click();await expect(page.getByRole('dialog',{name:'Full history'})).toBeVisible();await page.keyboard.press('Escape');
 expect((await json(page,'/applications/'+id)).snapshot).toEqual(before.snapshot);expect((await json(page,'/session')).branch).toBe(session.branch);
 await page.reload();await expect(page.locator('.frozen-summary')).toContainText(before.app.dm_reference);
 writeFileSync(`${root}/${browserName}-${width}-${height}.json`,JSON.stringify(measurements,null,2));
});
test('SHARED02 initial and populated Customer keeps saved-stage restrictions and read-only lookup',async({page,browserName})=>{
 await page.setViewportSize({width:1672,height:941});await login(page);const before=await json(page,'/applications');
 await page.getByRole('button',{name:'New application',exact:true}).click();await expect(page).toHaveURL(/\/new$/);await expect(page.locator('.workflow-stepper button')).toHaveCount(5);
 for(let i=1;i<5;i++)await expect(page.locator('.workflow-stepper button').nth(i)).toBeDisabled();
 await capture(page,`${browserName}-customer-initial`);const field=page.getByLabel('Mobile Number / Aadhaar Number / PAN Number');await field.fill('0000000001');await field.press('Enter');
 await expect(page.getByRole('button',{name:'Continue to Vehicle',exact:true})).toBeEnabled();await expect(page.locator('.workspace-hero-metadata')).toContainText('Asha · Not saved yet');
 await capture(page,`${browserName}-customer-populated`);expect((await json(page,'/applications')).counts).toEqual(before.counts);
 await field.fill('bad');await field.press('Enter');await expect(page.getByRole('button',{name:'Continue to Vehicle',exact:true})).toBeDisabled();await expect(page.locator('.workspace-hero-metadata')).toHaveCount(0);
});
test('SHARED03 Leads filters, reset, dates, pagination, errors and permitted actions',async({page})=>{
 await login(page);await page.goto('/leads');const session=await json(page,'/session'),initial=await json(page,'/applications'),master=await json(page,'/masters');
 const rows=async(query:Record<string,string>={})=>{const data=await json(page,'/applications?'+new URLSearchParams(query));await expect(page.getByRole('region',{name:'Search purchases results'})).toHaveAttribute('aria-busy','false');await expect(page.locator('.dashboard-reference')).toHaveText(data.rows.map((r:any)=>r.dm_reference||r.draft_reference));return data;};
 await rows();if(initial.hasMore){await page.getByRole('button',{name:'Next',exact:true}).click();await rows({page:'1'});}
 const q=initial.rows[0].full_name,bank=master.banks[0].id,vehicle=master.prices[0].variant_id,day=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(initial.rows[0].created_at));
 await page.getByLabel('Search reference, fictional name or exact demo contact').fill(q);await rows({q});await expect(page.getByText('Page 1',{exact:true})).toBeVisible();
 await page.getByRole('combobox',{name:'Status',exact:true}).selectOption('LEAD_CREATED');await rows({q,status:'LEAD_CREATED'});
 await page.getByRole('combobox',{name:'Bank',exact:true}).selectOption(bank);await rows({q,status:'LEAD_CREATED',bank});
 await page.getByRole('combobox',{name:'Vehicle',exact:true}).selectOption(vehicle);await rows({q,status:'LEAD_CREATED',bank,vehicle});
 await page.getByLabel('Created from (IST)').fill(day);await page.getByLabel('Created through (IST)').fill(day);const combined={q,status:'LEAD_CREATED',bank,vehicle,from:day,to:day};await rows(combined);
 const toggle=page.getByRole('button',{name:/^Filters/});await toggle.click();await expect(page.locator('.dashboard-filter-band')).toBeHidden();await rows(combined);await toggle.click();await expect(page.getByRole('combobox',{name:'Bank',exact:true})).toHaveValue(bank);
 await page.getByRole('button',{name:'Clear filters',exact:true}).click();await rows();await expect(page.getByRole('combobox',{name:'Status',exact:true})).toHaveValue('');expect((await json(page,'/session')).branch).toBe(session.branch);
 await page.getByLabel('Search reference, fictional name or exact demo contact').fill('no-such-purchase-shared-layout');await rows({q:'no-such-purchase-shared-layout'});await expect(page.getByText('No purchases match this view. Create an application to begin.')).toBeVisible();
 await page.route('**/api/v1/applications?**',route=>route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({message:'Temporary listing failure'})}));
 await page.getByRole('button',{name:'Clear filters',exact:true}).click();await expect(page.locator('.dashboard-results-error')).toContainText('Temporary listing failure');await expect(page.locator('.dashboard-reference')).toHaveCount(0);
 await page.unroute('**/api/v1/applications?**');await page.getByRole('button',{name:'Retry loading',exact:true}).click();await rows();
 for(const status of ['LEAD_CREATED','SUBMITTED']){await page.getByRole('combobox',{name:'Status',exact:true}).selectOption(status);const data=await rows({status});const row=data.rows[0];await page.getByRole('button',{name:`${status==='SUBMITTED'?'View':'Resume'} ${row.dm_reference||row.draft_reference}`,exact:true}).click();await expect(page).toHaveURL(new RegExp('/applications/'+row.id));await expect(page.locator('.workspace-hero-metadata')).toContainText(row.dm_reference||row.draft_reference);await page.goto('/leads');}
});
