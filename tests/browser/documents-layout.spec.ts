import {test,expect,type Page} from '@playwright/test';
import {mkdirSync,writeFileSync} from 'node:fs';
import {Client} from '../integration';
import {purchase,pdf} from '../optional-attachment-helper';
const root=process.env.DM_TEST_EVIDENCE_DIR||'test-results/documents-layout-20261128/screenshots';mkdirSync(root,{recursive:true});
async function open(page:Page){const c=new Client();await c.login();const d=await purchase(c);await page.context().addCookies(c.cookie.split('; ').map(x=>({name:x.split('=')[0],value:x.slice(x.indexOf('=')+1),url:'http://localhost:7180'})));await page.goto(`/applications/${d.app.id}?step=3`);await expect(page.getByRole('button',{name:'Review submission →',exact:true})).toBeEnabled();return {c,d};}
const file=(p:Page)=>p.locator('.documents-step input[type=file]');
const preview=(p:Page)=>p.locator('.attachment-preview-surface img');
const next=(p:Page)=>p.getByRole('button',{name:'Review submission →',exact:true});
async function attached(p:Page,name:string,buffer:Buffer){await file(p).setInputFiles({name,mimeType:'application/pdf',buffer});await expect(p.locator('.attachment-file strong')).toHaveText(name,{timeout:60000});await expect(next(p)).toBeEnabled();await expect(preview(p)).toBeVisible();await expect.poll(()=>preview(p).evaluate((e:HTMLImageElement)=>e.complete&&e.naturalWidth>0)).toBe(true);}

for(const [width,height] of [[1672,941],[1366,768],[1920,1080],[1024,768],[768,1024],[390,844]])test(`DOC_UI01 optional empty layout ${width}x${height}`,async({page,browserName})=>{
 await page.setViewportSize({width,height});const {c,d}=await open(page);
 await expect(page.getByRole('heading',{name:'Documents',exact:true})).toBeVisible();await expect(page.getByText('Upload one document or take a photo. This step is optional.')).toBeVisible();
 for(const name of ['Get demo sample documents','Review exact version','Confirm exact version and purchase'])await expect(page.getByRole('button',{name})).toHaveCount(0);
 await expect(page.locator('aside nav button.active')).toContainText('Leads');await expect(page.locator('.workspace-stage')).toHaveAttribute('data-scene','workflow');
 const geometry=await page.evaluate(()=>({width:document.documentElement.scrollWidth,height:document.documentElement.scrollHeight,actions:document.querySelector('.documents-step .workflow-actions')!.getBoundingClientRect().toJSON(),preview:document.querySelector('.attachment-preview-surface')!.getBoundingClientRect().toJSON(),zoom:visualViewport?.scale}));
 expect(geometry.width).toBeLessThanOrEqual(width);expect(geometry.zoom).toBe(1);if(width>=1600){expect(geometry.actions.bottom).toBeLessThanOrEqual(height);expect(geometry.height).toBeLessThanOrEqual(height);}
 writeFileSync(`${root}/${browserName}-geometry-${width}-${height}.json`,JSON.stringify(geometry,null,2));await page.screenshot({path:`${root}/${browserName}-empty-${width}-${height}.png`,fullPage:true});
 await next(page).click();await expect(page).toHaveURL(/step=4/);await expect(page.getByRole('button',{name:'Submit to Dealer CRM',exact:true})).toBeEnabled();await expect(page.getByText('No document attached (optional)')).toBeVisible();expect((await c.request('/applications/'+d.app.id)).deliveries).toEqual([]);
});

test('DOC_UI02 two actual previews, PDF pages, replace, remove and navigation restore',async({page,browserName})=>{
 await page.setViewportSize({width:1672,height:941});const {c,d}=await open(page),first=await pdf('FIRST NOTE',2),second=await pdf('SECOND NOTE');
 await attached(page,'supporting-note.pdf',first);const firstSrc=await preview(page).getAttribute('src');const before=await preview(page).screenshot();await page.screenshot({path:`${root}/${browserName}-uploaded-1672-941.png`,fullPage:true});
 await page.getByRole('button',{name:'Next document page'}).click();await expect(page.getByText('Page 2 of 2')).toBeVisible();await expect(preview(page)).toBeVisible();expect(await preview(page).screenshot()).not.toEqual(before);
 await next(page).click();await expect(page.getByText('supporting-note.pdf',{exact:true})).toBeVisible();await expect(page.getByRole('button',{name:'Submit to Dealer CRM',exact:true})).toBeEnabled();await page.goBack();await expect(preview(page)).toBeVisible();await expect(page.locator('.attachment-file strong')).toHaveText('supporting-note.pdf');
 await attached(page,'second-note.pdf',second);expect(await preview(page).getAttribute('src')).not.toBe(firstSrc);await expect(page.getByText('Page 1 of 1')).toBeVisible();expect(await preview(page).screenshot()).not.toEqual(before);const state=await c.request(`/applications/${d.app.id}/attachment`);expect(state.active.file_name).toBe('second-note.pdf');expect(state.pending).toBeNull();
 await page.reload();await expect(page.locator('.attachment-file strong')).toHaveText('second-note.pdf');await expect(preview(page)).toBeVisible();await page.getByRole('button',{name:'Remove',exact:true}).click();await expect(page.getByText('Your document preview will appear here.')).toBeVisible();await expect(next(page)).toBeEnabled();expect((await c.request(`/applications/${d.app.id}/attachment`)).active).toBeNull();
});

test('DOC_UI03 preview failure is honest and optional continuation needs no review',async({page})=>{
 await open(page);await page.route('**/api/v1/documents/*/preview?*',r=>r.fulfill({status:503,contentType:'application/json',body:'{"message":"Preview unavailable"}'}));await file(page).setInputFiles({name:'preview-fallback.pdf',mimeType:'application/pdf',buffer:await pdf()});
 await expect(page.getByText('Inline preview unavailable.')).toBeVisible({timeout:60000});await expect(page.getByRole('link',{name:'Download document',exact:true})).toBeVisible();await expect(next(page)).toBeEnabled();await next(page).click();await expect(page.getByRole('button',{name:'Submit to Dealer CRM',exact:true})).toBeEnabled();
});

test('DOC_UI04 failed replacement preserves original, rejects multiple/unsupported files, resolves before leaving',async({page})=>{
 const {c,d}=await open(page);await attached(page,'saved-original.pdf',await pdf());const original=await preview(page).getAttribute('src');let fail=true;
 await page.route('**/api/v1/uploads/*/bytes',async r=>{if(fail){fail=false;await r.fulfill({status:503,contentType:'application/json',body:'{"message":"Upload interrupted. Try again."}'});}else await r.continue();});
 await file(page).setInputFiles({name:'replacement.pdf',mimeType:'application/pdf',buffer:await pdf('REPLACEMENT')});await expect(page.getByText('Upload interrupted. Try again.')).toBeVisible();await expect(page.locator('.attachment-file strong')).toHaveText('saved-original.pdf');expect(await preview(page).getAttribute('src')).toBe(original);await expect(next(page)).toBeDisabled();await page.getByRole('button',{name:'Keep saved attachment'}).click();await expect(next(page)).toBeEnabled();await expect(next(page)).toBeEnabled();expect((await c.request(`/applications/${d.app.id}/attachment`)).active.file_name).toBe('saved-original.pdf');
 let writes=0;page.on('request',r=>{if(r.method()==='POST'&&r.url().includes('/attachment/uploads'))writes++;});
 await page.locator('.attachment-drop').evaluate(el=>{const dt=new DataTransfer();dt.items.add(new File(['a'],'a.pdf',{type:'application/pdf'}));dt.items.add(new File(['b'],'b.pdf',{type:'application/pdf'}));el.dispatchEvent(new DragEvent('drop',{bubbles:true,dataTransfer:dt}));});await expect(page.getByText('Choose one file only. No files were uploaded.')).toBeVisible();expect(writes).toBe(0);await page.getByRole('button',{name:'Keep saved attachment'}).click();await expect(next(page)).toBeEnabled();
 await file(page).setInputFiles({name:'wrong.txt',mimeType:'text/plain',buffer:Buffer.from('wrong')});await expect(page.getByText('Choose a PDF, PNG or JPEG file.')).toBeVisible();expect(writes).toBe(0);await page.getByRole('button',{name:'Keep saved attachment'}).click();await expect(next(page)).toBeEnabled();
 await file(page).setInputFiles({name:'bad.pdf',mimeType:'application/pdf',buffer:Buffer.from('not a valid PDF')});await expect(page.getByText('Upload failed. The previous saved attachment is unchanged.')).toBeVisible({timeout:60000});await expect(page.locator('.attachment-file strong')).toHaveText('saved-original.pdf');await expect(next(page)).toBeDisabled();await page.getByRole('button',{name:'Keep saved attachment'}).click();await expect(next(page)).toBeEnabled();await expect(next(page)).toBeEnabled();
});

test('DOC_UI05 camera denied, capture upload and stream cleanup',async({page,browserName})=>{
 test.skip(browserName!=='chromium','Canvas stream camera simulation uses Chromium; this is not a physical-camera check.');
 await page.addInitScript(()=>{const w=window as any;w.cameraTest={deny:true,started:0,stopped:0};navigator.mediaDevices.getUserMedia=async()=>{if(w.cameraTest.deny)throw new DOMException('Denied','NotAllowedError');const canvas=document.createElement('canvas');canvas.width=640;canvas.height=480;const ctx=canvas.getContext('2d')!;ctx.fillStyle='#147daa';ctx.fillRect(0,0,640,480);const stream=canvas.captureStream(10);for(const track of stream.getTracks()){w.cameraTest.started++;const stop=track.stop.bind(track);track.stop=()=>{w.cameraTest.stopped++;stop();};}return stream;};});
 const {c,d}=await open(page);await page.getByRole('button',{name:'Take photo',exact:true}).click();await expect(page.getByText('Camera permission was unavailable. Use the file picker instead.')).toBeVisible();await page.getByRole('button',{name:'Cancel camera'}).click();await expect(next(page)).toBeEnabled();
 await page.evaluate(()=>{(window as any).cameraTest.deny=false;});await page.getByRole('button',{name:'Take photo',exact:true}).click();await expect(page.getByRole('button',{name:'Capture',exact:true})).toBeEnabled();await page.getByRole('button',{name:'Capture',exact:true}).click();await expect(page.locator('.attachment-file strong')).toHaveText('camera-capture.jpg',{timeout:60000});await expect(preview(page)).toBeVisible();await expect.poll(()=>page.evaluate(()=>{const t=(window as any).cameraTest;return t.started-t.stopped;})).toBe(0);expect((await c.request(`/applications/${d.app.id}/attachment`)).active.mime_type).toBe('image/jpeg');
 await page.getByRole('button',{name:'Take photo',exact:true}).click();await expect(page.getByRole('button',{name:'Capture',exact:true})).toBeEnabled();await page.getByRole('button',{name:'← Finance',exact:true}).click();await expect.poll(()=>page.evaluate(()=>{const t=(window as any).cameraTest;return t.started-t.stopped;})).toBe(0);
});

test('DOC_UI06 duplicate upload events cannot replace a newer selection or create duplicates',async({page})=>{
 const {c,d}=await open(page);let release!:()=>void,started!:()=>void;const entered=new Promise<void>(r=>started=r),wait=new Promise<void>(r=>release=r);let reserves=0;
 page.on('request',r=>{if(r.method()==='POST'&&r.url().includes('/attachment/uploads'))reserves++;});
 await page.route('**/api/v1/uploads/*/bytes',async route=>{started();await wait;await route.continue();});
 await file(page).setInputFiles({name:'first-in-flight.pdf',mimeType:'application/pdf',buffer:await pdf('FIRST')});await entered;await expect(next(page)).toBeDisabled();await expect(page.getByRole('button',{name:'Upload document',exact:true})).toBeDisabled();await file(page).setInputFiles({name:'ignored.pdf',mimeType:'application/pdf',buffer:await pdf('IGNORED')});release();
 await expect(page.locator('.attachment-file strong')).toHaveText('first-in-flight.pdf',{timeout:60000});await expect(next(page)).toBeEnabled();expect(reserves).toBe(1);expect((await c.request('/applications/'+d.app.id)).documents.filter((v:any)=>v.code==='GENERAL')).toHaveLength(1);
});

test('DOC_UI07 lost finalize response reuses the same version after explicit reconnect and retry',async({page})=>{
 const {c,d}=await open(page);let dropped=false,version='';
 await page.route('**/api/v1/uploads/*/finalize',async route=>{if(!dropped){dropped=true;const response=await route.fetch();expect(response.ok()).toBeTruthy();version=(await response.json()).versionId;await route.abort('failed');}else await route.continue();});
 await file(page).setInputFiles({name:'response-loss.pdf',mimeType:'application/pdf',buffer:await pdf('RETRY THE SAME FILE')});
 await expect(page.getByRole('button',{name:'Retry upload',exact:true})).toBeVisible();await expect(page.getByRole('button',{name:'Retry upload',exact:true})).toBeDisabled();
 let writes=0;const count=(r:any)=>{if(['POST','PUT'].includes(r.method()))writes++;};page.on('request',count);
 await page.getByRole('button',{name:'Reconnect and reload saved state',exact:true}).click();await expect(page.getByRole('button',{name:'Retry upload',exact:true})).toBeEnabled();expect(writes).toBe(0);page.off('request',count);
 await page.getByRole('button',{name:'Retry upload',exact:true}).click();await expect(next(page)).toBeEnabled({timeout:60000});await expect(preview(page)).toBeVisible();
 const saved=await c.request('/applications/'+d.app.id);expect(saved.documents.filter((v:any)=>v.code==='GENERAL').map((v:any)=>v.id)).toEqual([version]);expect(saved.attachment.active.id).toBe(version);
});

test('DOC_UI08 keyboard controls and enlarged-text reflow remain usable',async({page})=>{
 await page.setViewportSize({width:768,height:1024});await open(page);const upload=page.getByRole('button',{name:'Upload document',exact:true});await upload.focus();await expect(upload).toBeFocused();await page.keyboard.press('Tab');await expect(page.getByRole('button',{name:'Take photo',exact:true})).toBeFocused();
 await page.addStyleTag({content:'.documents-workspace p,.documents-workspace button,.documents-workspace small,.documents-workspace label{font-size:20px !important;}'});await next(page).scrollIntoViewIfNeeded();await expect(next(page)).toBeInViewport();expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(768);await next(page).click();await expect(page).toHaveURL(/step=4/);
});
