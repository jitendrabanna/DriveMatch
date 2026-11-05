import {test,expect} from '@playwright/test';
import {readFileSync,mkdirSync} from 'node:fs';
import {PDFDocument,StandardFonts} from 'pdf-lib';
import {client,prepare} from '../integration';
const cfg=JSON.parse(readFileSync('.local/bootstrap.json','utf8'));

for(const manual of [false,true])test(`Document calendar ${manual?'manual transcription 390x844':'fixture prefill 1440x900'} saves the exact selected date`,async({page,browserName})=>{
 await client.login();const d=await prepare('SC01');
 const samples=await client.request(`/applications/${d.app.id}/samples`,{}),sample=samples.find((s:any)=>s.name.startsWith('application-'));expect(sample).toBeTruthy();
 let bytes:Buffer;
 if(manual){
  const pdf=await PDFDocument.create(),sheet=pdf.addPage([595,842]),font=await pdf.embedFont(StandardFonts.Helvetica);
  const lines=['SYNTHETIC TEST ONLY - MANUAL DOCUMENT',d.app.dm_reference,d.customer.code,'Loan amount: 650000.00','Document date: 2026-11-04'];
  lines.forEach((text,i)=>sheet.drawText(text,{x:40,y:780-i*40,size:16,font}));bytes=Buffer.from(await pdf.save());
 }else bytes=await client.request('/samples/'+sample.id,undefined,{bytes:true});
 await page.setViewportSize(manual?{width:390,height:844}:{width:1440,height:900});await page.goto('/');
 await page.getByLabel('Demo username').fill('riya');await page.getByLabel('Password',{exact:true}).fill(cfg.demoPassword);await page.getByRole('button',{name:'Sign in to workspace',exact:true}).click();await expect(page.getByRole('heading',{name:'A clear view of your day.'})).toBeVisible();
 await page.goto(`/applications/${d.app.id}?step=3`);const card=page.locator('.documents .card').filter({has:page.getByRole('heading',{name:'Application form',exact:true})});
 await card.locator('input[type=file]').setInputFiles({name:manual?'manual-date.pdf':sample.name,mimeType:'application/pdf',buffer:bytes});await expect(card.getByRole('button',{name:'Review exact version'})).toBeVisible({timeout:60000});await card.getByRole('button',{name:'Review exact version'}).click();
 if(manual)await page.getByRole('button',{name:'Review fields',exact:true}).click();
 const field=page.getByLabel('Document date',{exact:true});await expect(field).toHaveAttribute('type','date');await expect(field).toHaveAttribute('required','');
 const doc=(await client.request('/applications/'+d.app.id)).documents.find((v:any)=>v.document_type_id===sample.typeId),originalDate=doc.fields.find((f:any)=>f.field_code==='date').value;
 await expect(field).toHaveValue(manual?'':originalDate);
 if(manual){expect(doc.extraction.engine).toBe('MANUAL_TRANSCRIPTION_REQUIRED');await page.getByLabel('Reference',{exact:true}).fill(d.app.dm_reference);await page.getByLabel('Exact customer code',{exact:true}).fill(d.customer.code);await page.getByLabel('Amount',{exact:true}).fill('650000.00');}
 else await field.fill('');
 await expect(page.locator('.original img')).not.toHaveJSProperty('naturalWidth',0);await expect(page.getByRole('button',{name:'Confirm exact version and purchase'})).toBeEnabled();
 const writes:string[]=[];page.on('request',r=>{if(r.method()==='POST'&&r.url().endsWith('/review'))writes.push(r.url());});
 await page.getByRole('button',{name:'Confirm exact version and purchase'}).click();await expect(field).toBeFocused();expect(await field.evaluate((e:HTMLInputElement)=>e.validity.valueMissing)).toBe(true);expect(writes).toHaveLength(0);
 // Direct invalid input is also rejected by the unchanged server validation.
 const fields={reference:d.app.dm_reference,customer:d.customer.code,amount:'650000.00',date:'2026-02-30'};
 const rejected=await client.request(`/documents/${doc.id}/review`,{fields,reason:'Negative date validation on isolated synthetic original.'},{status:400});expect(rejected.message).toBe('Choose a valid document date using the calendar.');
 const selected=manual?'2026-11-04':originalDate;
 await field.fill(selected);await page.getByLabel('Review / correction reason',{exact:true}).fill('Confirmed the document date against this exact original.');
 mkdirSync('test-results/document-date-20261105',{recursive:true});await page.screenshot({path:`test-results/document-date-20261105/${browserName}-${manual?'manual':'fixture'}-date.png`,fullPage:true});
 await page.getByRole('button',{name:'Confirm exact version and purchase'}).click();await expect(page.getByText('Review recorded for this exact file version.')).toBeVisible();
 const reviewed=(await client.request('/applications/'+d.app.id)).documents.find((v:any)=>v.id===doc.id);expect(reviewed.review.decision).toBe('APPROVED');expect(reviewed.reviewedFields.find((f:any)=>f.field==='date').value).toBe(selected);expect(reviewed.fields).toEqual(doc.fields);expect(reviewed.sha256).toBe(doc.sha256);
 await page.reload();await card.getByRole('button',{name:'Review exact version'}).click();if(manual)await page.getByRole('button',{name:'Review fields',exact:true}).click();await expect(page.getByLabel('Document date',{exact:true})).toHaveValue(selected);
 await page.getByRole('button',{name:'Sign out',exact:true}).click();
});
