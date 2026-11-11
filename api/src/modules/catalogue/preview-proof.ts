import {timingSafeEqual} from 'node:crypto';
import {ConflictException} from '@nestjs/common';
import {hmac,hash,type Actor} from '../../shared/platform.js';

export function priceFingerprint(price:any,values:any){return hash(JSON.stringify({id:price.id,variant:price.variant_id,version:price.version,colour:price.colour,from:new Date(price.valid_from).toISOString(),until:new Date(price.valid_to).toISOString(),values}));}
export function previewProof(a:Actor,app:string,priceHash:string,validUntil:Date){const body=Buffer.from(JSON.stringify({purpose:'vehicle-quote-preview-v1',tenant:a.tenant,branch:a.branch,session:a.session,app,priceHash,validUntil:validUntil.toISOString()})).toString('base64url');return body+'.'+hmac(body);}
export function checkPreviewProof(token:unknown,a:Actor,app:string,priceHash:string){
 try{if(typeof token!=='string'||token.length>2048)throw Error();const [body,signature,...extra]=token.split('.');if(extra.length||!/^[a-f0-9]{64}$/.test(signature)||!timingSafeEqual(Buffer.from(signature),Buffer.from(hmac(body))))throw Error();const p=JSON.parse(Buffer.from(body,'base64url').toString());const until=new Date(p.validUntil);if(p.purpose!=='vehicle-quote-preview-v1'||p.tenant!==a.tenant||p.branch!==a.branch||p.session!==a.session||p.app!==app||p.priceHash!==priceHash||!Number.isFinite(until.getTime())||until.getTime()<=Date.now())throw Error();return until;
 }catch{throw new ConflictException('This quotation preview changed or expired. Select the car again to refresh it before continuing.');}
}
