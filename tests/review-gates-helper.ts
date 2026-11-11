import {createHash,randomUUID} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {client as c,completeDocs} from './integration.js';
import {saveLookup} from './lookup-save-helper.js';
export const get=(id:string)=>c.request('/applications/'+id);
export const pre=(id:string)=>c.request(`/applications/${id}/preflight`);
// SQL fault injection is limited to exact IDs created by the calling test.
export const sql=(q:string)=>execFileSync('docker',['compose','exec','-T','postgres','psql','-U','postgres','-d','drivematch','-At','-v','ON_ERROR_STOP=1','-c',q],{encoding:'utf8',windowsHide:true}).trim();
export async function select(id:string,downPayment='170000.00'){
 const d=await get(id);
 await c.request(`/applications/${id}/evaluations`,{principal:'650000.00',downPayment,tenure:60,version:d.app.row_version});
 const fresh=await get(id);
 await c.request(`/applications/${id}/selection`,{resultId:fresh.results.find((r:any)=>r.bank_name==='HDFC Bank').id,version:fresh.app.row_version});
 return get(id);
}
export async function setup(documents=true){
 await c.login();const id=(await saveLookup(c,'0000000001')).id;
 const city=(await c.request('/catalogue')).prices.find((p:any)=>p.model==='City');
 await c.request(`/applications/${id}/quotes`,{priceId:city.id});
 const d=await select(id);return documents?completeDocs(d):d;
}
export async function changeQuote(id:string){
 const tour=(await c.request('/catalogue')).prices.find((p:any)=>p.model==='Tourer');
 await c.request(`/applications/${id}/quotes`,{priceId:tour.id});return select(id,'370000.00');
}
export async function uploadSample(id:string,s:any){
 const bytes=await c.request('/samples/'+s.id,undefined,{bytes:true});
 const r=await c.request(`/applications/${id}/uploads`,{typeId:s.typeId,name:s.name,size:bytes.length,mime:'application/pdf',sha256:createHash('sha256').update(bytes).digest('hex'),key:randomUUID()});
 await c.request(`/uploads/${r.id}/bytes`,bytes,{method:'PUT'});return c.request(`/uploads/${r.id}/finalize`,{});
}
export async function waitDocument(id:string,versionId:string){
 const end=Date.now()+60000;while(Date.now()<end){const doc=(await get(id)).documents.find((v:any)=>v.id===versionId);if(doc?.scan_status==='CLEAN')return doc;await new Promise(r=>setTimeout(r,400));}throw new Error('Timed out waiting for exact test document safety scan');
}
