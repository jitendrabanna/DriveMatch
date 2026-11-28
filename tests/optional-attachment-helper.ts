import {createHash,randomUUID} from 'node:crypto';
import {PDFDocument,StandardFonts,rgb} from 'pdf-lib';
import {Client} from './integration';
import {saveLookup} from './lookup-save-helper';
export const sha=(bytes:Buffer)=>createHash('sha256').update(bytes).digest('hex');
export async function purchase(c:Client){
 const id=(await saveLookup(c,'0000000001')).id,m=await c.request('/catalogue');
 const car=m.prices.find((v:any)=>v.model==='Swift'&&v.on_road_total==='820000.00')||m.prices.find((v:any)=>v.model==='Swift');
 await c.request(`/applications/${id}/quotes`,{priceId:car.id});
 await c.request(`/applications/${id}/evaluations`,{principal:'650000.00',downPayment:'170000.00',tenure:60});
 const d=await c.request('/applications/'+id);await c.request(`/applications/${id}/selection`,{resultId:d.results.find((r:any)=>r.bank_name==='HDFC Bank').id,version:d.app.row_version});
 return c.request('/applications/'+id);
}
export async function pdf(label='SUPPORTING NOTE',pages=1){const doc=await PDFDocument.create(),font=await doc.embedFont(StandardFonts.Helvetica);for(let i=1;i<=pages;i++){const page=doc.addPage([595,842]);page.drawRectangle({x:0,y:740,width:595,height:102,color:rgb(.04,.14,.28)});page.drawText('INOFICIA | DRIVEMATCH',{x:40,y:800,size:19,font,color:rgb(1,1,1)});page.drawText('SYNTHETIC TEST DOCUMENT',{x:40,y:765,size:11,font,color:rgb(.7,.85,1)});page.drawText(`${label} - PAGE ${i}`,{x:40,y:680,size:19,font});page.drawText('General supporting information for a local demonstration.',{x:40,y:640,size:13,font});page.drawRectangle({x:40,y:400,width:180+i*25,height:100,color:i%2?rgb(.7,.86,1):rgb(.75,1,.85)});}return Buffer.from(await doc.save());}
export async function reserve(c:Client,id:string,bytes:Buffer,name='support.pdf',mime='application/pdf',revision?:number,key=randomUUID()){
 const state=revision===undefined?await c.request(`/applications/${id}/attachment`):null;
 return c.request(`/applications/${id}/attachment/uploads`,{name,mime,size:bytes.length,sha256:sha(bytes),key,revision:revision??state.revision});
}
export async function upload(c:Client,id:string,bytes:Buffer,name='support.pdf',mime='application/pdf'){
 const r=await reserve(c,id,bytes,name,mime);await c.request(`/uploads/${r.id}/bytes`,bytes,{method:'PUT'});const v=await c.request(`/uploads/${r.id}/finalize`,{});return {r,v};
}
export async function until<T>(fn:()=>Promise<T>,ok:(x:T)=>boolean,ms=60000):Promise<T>{const deadline=Date.now()+ms;let last:T;do{last=await fn();if(ok(last))return last;await new Promise(r=>setTimeout(r,500));}while(Date.now()<deadline);throw Error('Timed out: '+JSON.stringify(last!));}
