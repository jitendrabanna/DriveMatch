import {test,expect} from '@playwright/test';
import {readFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {client,Client,prepare} from '../integration';
const cfg=JSON.parse(readFileSync('.local/bootstrap.json','utf8'));

test('Named PDF downloads, swapped-file recovery and two independent deliveries',async({page,browserName,browser})=>{
 await client.login();const d=await prepare('SC01');
 const names={BOOKING:'Booking form',TOKEN:'Token receipt',APPLICATION:'Application form'};
 await page.setViewportSize(browserName==='webkit'?{width:390,height:844}:{width:1440,height:900});
 await page.goto('/');await page.getByLabel('Demo username').fill('riya');await page.getByLabel('Password',{exact:true}).fill(cfg.demoPassword);
 await page.getByRole('button',{name:'Sign in to workspace',exact:true}).click();await expect(page.getByRole('heading',{name:'A clear view of your day.'})).toBeVisible();
 await page.goto(`/applications/${d.app.id}?step=3`);await page.getByRole('button',{name:'Get demo sample documents',exact:true}).click();
 await expect(page.locator('.sample-links a')).toHaveCount(3);
 const samples:Record<string,{name:string;bytes:Buffer;href:string}>={};
 for(const code of Object.keys(names)){
  const expected=`${code.toLowerCase()}-${d.app.dm_reference}.pdf`,link=page.locator('.sample-links a').filter({hasText:expected});
  const href=(await link.getAttribute('href'))!;
  const response=await page.request.get(href);expect(response.status()).toBe(200);
  expect(response.headers()['content-disposition'].match(/^attachment; filename="?([^";]+)"?$/)?.[1]).toBe(expected);
  expect(response.headers()['content-type']).toContain('application/pdf');expect(response.headers()['cache-control']).toContain('no-store');
  const waiting=page.waitForEvent('download');await link.click();const download=await waiting;
  expect(download.suggestedFilename()).toBe(expected);const bytes=readFileSync((await download.path())!);
  expect(createHash('sha256').update(bytes).digest('hex')).toBe(createHash('sha256').update(await response.body()).digest('hex'));
  samples[code]={name:download.suggestedFilename(),bytes,href};
 }
 // A download name never grants access to a private fixture.
 const anonymous=await browser.newContext();expect((await anonymous.request.get('http://localhost:7180'+samples.BOOKING.href)).status()).toBe(401);await anonymous.close();
 const other=new Client();await other.login(true);for(const sample of Object.values(samples))await other.request(sample.href.replace('/api/v1',''),undefined,{status:404});await other.request('/session/logout',{});
 const card=(code:keyof typeof names)=>page.locator('.documents .card').filter({has:page.getByRole('heading',{name:names[code],exact:true})});
 const upload=async(code:keyof typeof names,sample:typeof samples[string])=>{
  await card(code).locator('input[type=file]').setInputFiles({name:sample.name,mimeType:'application/pdf',buffer:sample.bytes});
  await expect(card(code).getByRole('button',{name:'Review exact version',exact:true})).toBeVisible({timeout:60000});
 };
 // Reproduce the user's mix-up with real downloaded bytes, then prove it cannot be approved.
 await upload('APPLICATION',samples.TOKEN);
 await expect(card('APPLICATION').getByRole('alert')).toContainText('This is a Token receipt file.');
 let pre=await client.request(`/applications/${d.app.id}/preflight`);expect(pre.ready).toBe(false);expect(pre.blockers.some((b:any)=>b.message.includes('This is a Token receipt file.'))).toBe(true);
 let state=await client.request('/applications/'+d.app.id),wrong=state.documents.find((v:any)=>v.code==='APPLICATION');
 const forced=Object.fromEntries(wrong.fields.map((f:any)=>[f.field_code,f.value]));forced.amount=d.app.requested_loan;
 const denied=await client.request(`/documents/${wrong.id}/review`,{fields:forced,reason:'Attempt to approve the wrong type must remain blocked.'});expect(denied.decision).toBe('CRITICAL_MISMATCH');
 await page.reload();await card('APPLICATION').getByRole('button',{name:'Review exact version',exact:true}).click();if(browserName==='webkit')await page.getByRole('button',{name:'Review fields',exact:true}).click();
 await expect(page.getByRole('button',{name:'Confirm exact version and purchase',exact:true})).toBeDisabled();
 mkdirSync('test-results/sample-downloads-20261105',{recursive:true});await page.screenshot({path:`test-results/sample-downloads-20261105/${browserName}-wrong-type.png`,fullPage:true});
 await page.getByRole('button',{name:'Back to checklist',exact:true}).click();
 for(const code of Object.keys(names) as (keyof typeof names)[]){
  await upload(code,samples[code]);await expect(card(code).getByText('Uploaded safely · Review required',{exact:true})).toBeVisible();
  pre=await client.request(`/applications/${d.app.id}/preflight`);expect(pre.blockers.some((b:any)=>b.message.startsWith(names[code]+': Uploaded safely.'))).toBe(true);
  await card(code).getByRole('button',{name:'Review exact version',exact:true}).click();if(browserName==='webkit')await page.getByRole('button',{name:'Review fields',exact:true}).click();
  await expect(page.getByLabel('Reference',{exact:true})).toHaveValue(d.app.dm_reference);await expect(page.getByLabel('Document date',{exact:true})).toHaveAttribute('type','date');
  await expect(page.getByRole('button',{name:'Confirm exact version and purchase',exact:true})).toBeEnabled();
  await page.getByRole('button',{name:'Confirm exact version and purchase',exact:true}).click();await expect(page.getByText('Review recorded for this exact file version.')).toBeVisible();
  await page.getByRole('button',{name:'Back to checklist',exact:true}).click();await expect(card(code).getByText('Ready to include',{exact:true})).toBeVisible();
 }
 await page.getByRole('button',{name:'Review submission'}).click();await page.getByRole('button',{name:'Accept dealer sharing',exact:true}).click();await page.getByRole('button',{name:'Accept bank sharing',exact:true}).click();
 await expect(page.getByRole('button',{name:'Submit to both local destinations',exact:true})).toBeEnabled();await page.getByRole('button',{name:'Submit to both local destinations',exact:true}).click();
 await expect(page.getByText('Simulated sent',{exact:true})).toHaveCount(2,{timeout:45000});
 state=await client.request('/applications/'+d.app.id);expect(state.app.dm_reference).toBe(d.app.dm_reference);expect(state.snapshot.documents).toHaveLength(3);expect(state.deliveries).toHaveLength(2);expect(state.deliveries.every((x:any)=>x.attempt_count===1)).toBe(true);
 expect(state.documents.find((v:any)=>v.id===wrong.id).sha256).toBe(wrong.sha256);expect(state.snapshot.documents.some((v:any)=>v.versionId===wrong.id)).toBe(false);
 await page.reload();await expect(page.getByText('Simulated sent',{exact:true})).toHaveCount(2);
 await page.screenshot({path:`test-results/sample-downloads-20261105/${browserName}-completed.png`,fullPage:true});
 await page.getByRole('button',{name:'Sign out',exact:true}).click();
});
