import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { z } from 'zod';
import type { PoolClient } from 'pg';
import { seedId } from './seed.js';

// Closed leaf paths: an object copy must never disclose future private fields.
const common=['reference','customer.code','customer.name','customer.contact','vehicle.brand','vehicle.model','vehicle.variant','vehicle.colour','vehicle.version','vehicle.ex_showroom','vehicle.registration','vehicle.insurance','vehicle.accessories','vehicle.other_charges','vehicle.discount','vehicle.on_road_total','vehicle.source','vehicle.valid_until','loan.principal','loan.downPayment','loan.tenure','selectedBank.name','selectedBank.terms','selectedBank.rate','selectedBank.emi','selectedBank.fee','selectedBank.tax','selectedBank.total'];
const bank=['dealer.code','dealer.name','dealer.branch','dealer.city','dealer.state','financialSummary.netIncome','financialSummary.otherIncome','financialSummary.totalExistingEmi','financialSummary.otherObligations','financialSummary.score','financialSummary.source'];
export const policySchema=z.strictObject({target:z.enum(['CRM','BANK']),fields:z.array(z.enum([...common,...bank] as [string,...string[]])),documentTypes:z.array(z.enum(['BOOKING','TOKEN','APPLICATION','GENERAL'])),documentFlow:z.literal('OPTIONAL_GENERAL_V1').optional()}).superRefine((p,c)=>{
 const expected=p.target==='CRM'?common:[...common,...bank], docs=p.documentFlow==='OPTIONAL_GENERAL_V1'?(p.target==='CRM'?['GENERAL']:[]):p.target==='CRM'?['BOOKING','TOKEN']:['APPLICATION'];
 if(p.fields.length!==expected.length||new Set(p.fields).size!==expected.length||expected.some(f=>!p.fields.includes(f))||JSON.stringify([...p.documentTypes].sort())!==JSON.stringify(docs.sort()))c.addIssue({code:'custom',message:'Recipient fields/documents must match the reviewed Phase 1 matrix.'});
});
export const policyHash=(p:unknown)=>createHash('sha256').update(JSON.stringify(p)).digest('hex');
export function loadRecipientSeed(){
 const bytes=readFileSync('seeds/document-recipients-v2.json');
 const seed=z.strictObject({code:z.literal('DOCUMENT_RECIPIENTS'),version:z.literal(2),classification:z.literal('SYNTHETIC_ONLY'),policies:z.array(policySchema).length(2)}).parse(JSON.parse(bytes.toString()));
 if(new Set(seed.policies.map(p=>p.target)).size!==2)throw new Error('Both recipient policies are required.');
 return {seed,sha256:createHash('sha256').update(bytes).digest('hex')};
}
export async function importRecipientSeed(c:PoolClient,tenantKey:string,input:ReturnType<typeof loadRecipientSeed>){
 const {seed,sha256}=input,tenant=seedId(tenantKey);
 const prior=(await c.query('SELECT sha256 FROM seed_installations WHERE tenant_id=$1 AND code=$2 AND version=$3',[tenant,seed.code,seed.version])).rows[0];
 if(prior){if(prior.sha256!==sha256)throw new Error('Recipient seed checksum mismatch; publish a new version.');return;}
 for(const p of seed.policies)await c.query('INSERT INTO recipient_policy_versions(tenant_id,target,version,definition,sha256) VALUES($1,$2,$3,$4,$5)',[tenant,p.target,seed.version,JSON.stringify(p),policyHash(p)]);
 await c.query('INSERT INTO seed_installations(tenant_id,code,version,sha256,effective_anchor,row_count,adopted_existing_dataset) VALUES($1,$2,$3,$4,now(),2,false)',[tenant,seed.code,seed.version,sha256]);
}
export function projectRecipient(snapshot:any,definition:unknown){
 const p=policySchema.parse(definition),out:any={};
 for(const path of p.fields){const [group,key]=path.split('.');const value=key?snapshot[group]?.[key]:snapshot[group];if(value===undefined)throw new Error('Required recipient field is missing: '+path);if(key)(out[group]??={})[key]=value;else out[group]=value;}
 out.documents=snapshot.documents.filter((d:any)=>d.recipient===p.target&&p.documentTypes.includes(d.documentType)).map((d:any)=>({version:d.versionId,sha256:d.sha256,type:d.documentType}));
 return out;
}

// Version 3 narrows structured fields exactly as before; only CRM accepts the optional generic file.
export async function importAttachmentPolicy(c:PoolClient,tenantKey:string,input:ReturnType<typeof loadRecipientSeed>){
 const tenant=seedId(tenantKey);
 await c.query("INSERT INTO document_types(tenant_id,code,name,description,allowed_types,max_megabytes,review_required,active,recipient) SELECT $1,'GENERAL','Supporting document','Optional general purchase attachment',ARRAY['application/pdf','image/png','image/jpeg'],10,false,true,'CRM' WHERE NOT EXISTS(SELECT 1 FROM document_types WHERE tenant_id=$1 AND code='GENERAL')",[tenant]);
 for(const source of input.seed.policies){
  const p=policySchema.parse({...source,documentFlow:'OPTIONAL_GENERAL_V1',documentTypes:source.target==='CRM'?['GENERAL']:[]});
  const sha=policyHash(p),prior=(await c.query('SELECT sha256 FROM recipient_policy_versions WHERE tenant_id=$1 AND target=$2 AND version=3',[tenant,p.target])).rows[0];
  if(prior){if(prior.sha256!==sha)throw new Error('Optional attachment policy checksum mismatch');continue;}
  await c.query('INSERT INTO recipient_policy_versions(tenant_id,target,version,definition,sha256) VALUES($1,$2,3,$3,$4)',[tenant,p.target,JSON.stringify(p),sha]);
 }
}
