import {ConflictException} from '@nestjs/common';
import {Actor,Tx,objectRead,requireValue,tenant} from '../../shared/platform.js';
import {application,bump,invalidate} from '../application/state.js';
import {permission} from '../identity/authorization.js';
import {audit} from '../audit/service.js';
import {simulationBoundary} from '../simulation/service.js';

export const GENERAL_ATTACHMENT='GENERAL';
export async function attachmentState(tx:Tx,appId:string) {
 const slot=await tx.selectFrom('purchase_attachment_slots').selectAll().where('application_id','=',appId).executeTakeFirst();
 const active=slot?.active_version_id?await tx.selectFrom('document_versions as v').innerJoin('documents as d','d.id','v.document_id')
  .select(['v.id','v.file_name','v.mime_type','v.byte_count','v.page_count','v.version','v.scan_status','v.preview_key','d.application_id'])
  .where('v.id','=',slot.active_version_id).where('d.application_id','=',appId).executeTakeFirst():null;
 const r=slot?.pending_reservation_id?await tx.selectFrom('upload_reservations').selectAll().where('id','=',slot.pending_reservation_id).executeTakeFirst():null;
 const pending=r?.document_version_id?await tx.selectFrom('document_versions').select(['scan_status']).where('id','=',r.document_version_id).executeTakeFirst():null;
 const failed=!!r && ((new Date(r.expires_at)<=new Date() && !r.document_version_id)||!!pending && pending.scan_status!=='PENDING');
 return {revision:slot?.revision||0,active:active?{...active,previewAvailable:!!active.preview_key,preview_key:undefined}:null,
  pending:r?{id:r.id,name:r.file_name,versionId:r.document_version_id,state:failed?'FAILED':'UPLOADING'}:null};
}
export async function attachmentRead(a:Actor,id:string) {return tenant(a.tenant,async tx=>{
 await permission(tx,a,'document.read');await application(tx,a,id);return attachmentState(tx,id);
});}
export function assertAttachmentRevision(slot:any,revision:unknown) {
 if(!Number.isSafeInteger(revision)||revision!==(slot?.revision||0))throw new ConflictException('The attachment changed in another session. Reload the saved attachment and try again.');
}
export async function assertCurrentReservation(tx:Tx,r:any) {
 if(r.attachment_revision==null)return;
 const slot=await tx.selectFrom('purchase_attachment_slots').selectAll().where('application_id','=',r.application_id).executeTakeFirst();
 if(!slot || slot.revision!==r.attachment_revision || slot.pending_reservation_id!==r.id)throw new ConflictException('This upload was replaced or cancelled. Reload the current attachment.');
}
export async function clearAttachment(a:Actor,id:string,b:any,remove:boolean) {return tenant(a.tenant,async tx=>{
 await permission(tx,a,'purchase.write');const app=await application(tx,a,id,true);await simulationBoundary(tx,a.branch,app.simulation_dataset_id);
 const slot=await tx.selectFrom('purchase_attachment_slots').selectAll().where('application_id','=',id).executeTakeFirst();
 // Lost response retries with the same previous revision converge on an already empty operation.
 if(slot && slot.revision===b.revision+1 && !slot.pending_reservation_id && (!remove||!slot.active_version_id))return attachmentState(tx,id);
 assertAttachmentRevision(slot,b.revision);
 if(slot){await tx.updateTable('purchase_attachment_slots').set({revision:slot.revision+1,pending_reservation_id:null,...(remove?{active_version_id:null}:{}),updated_at:new Date()}).where('application_id','=',id).execute();
 await invalidate(tx,a,app,false);await bump(tx,a,app);await audit(tx,a,remove?'OPTIONAL_ATTACHMENT_REMOVED':'OPTIONAL_UPLOAD_DISCARDED',id);}
 return attachmentState(tx,id);
});}
export async function optionalEvidence(tx:Tx,app:any) {
 const state=await attachmentState(tx,app.id);const blockers:any[]=[];const docs:any[]=[];
 if(state.pending)blockers.push({step:3,code:'ATTACHMENT_PENDING',message:state.pending.state==='FAILED'?'The optional upload failed. Replace it or discard the failed upload in Documents.':'The optional upload is still in progress. Wait for it or discard it in Documents.'});
 if(state.active) {
  try {
   const v=await tx.selectFrom('document_versions as v').innerJoin('documents as d','d.id','v.document_id').innerJoin('document_types as t','t.id','d.document_type_id').selectAll('v').select(['d.application_id','t.code']).where('v.id','=',state.active.id).executeTakeFirstOrThrow();
   requireValue(v.application_id===app.id&&v.code===GENERAL_ATTACHMENT&&v.scan_status==='CLEAN','Unsafe attachment');objectRead(v.object_key,v.sha256);
   docs.push({versionId:v.id,sha256:v.sha256,documentType:GENERAL_ATTACHMENT,recipient:'CRM',matchId:null,reviewId:null,file_name:v.file_name,mime_type:v.mime_type,byte_count:v.byte_count,page_count:v.page_count,version:v.version,previewAvailable:!!v.preview_key});
  }catch{blockers.push({step:3,code:'ATTACHMENT_UNAVAILABLE',message:'The saved attachment is unavailable or failed its safety check. Replace or remove it in Documents.'});}
 }
 return {blockers,docs};
}
