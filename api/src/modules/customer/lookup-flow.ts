import {BadRequestException,ConflictException,HttpException,NotFoundException,ServiceUnavailableException} from '@nestjs/common';
import {timingSafeEqual} from 'node:crypto';
import {sql} from 'kysely';
import {z} from 'zod';
import {Actor,Tx,decrypt,encrypt,hash,hmac,insert,requireValue,tenant,uuid} from '../../shared/platform.js';
import {application,assertVersion,history} from '../application/state.js';
import {permission} from '../identity/authorization.js';
import {guardEnvironment,simulationBoundary,loadProfileScenario} from '../simulation/service.js';
import {customerName} from '../simulation/customer-name.js';
import {audit} from '../audit/service.js';
import {customerProfileIdentity,ensureSimulatedProfile,profile} from './service.js';
import {maskCustomerIdentifier,normalizeCustomerIdentifier,invalidIdentifierMessage,customerLookupUnavailableMessage} from './identifier.js';
import {uniqueCustomerMatch} from './lookup-match.js';

const request=z.strictObject({identifier:z.string().trim().min(1).max(40),key:z.string().regex(/^[a-zA-Z0-9-]{8,80}$/).optional(),version:z.number().int().positive().optional()});
const commitRequest=z.strictObject({selection:z.string().min(1).max(4096),key:z.string().regex(/^[a-zA-Z0-9-]{8,80}$/)});
const selectionSchema=z.strictObject({tenant:z.string().uuid(),branch:z.string().uuid(),user:z.string().uuid(),session:z.string().uuid(),identifier:z.string().uuid(),source:z.string().uuid(),sourceVersion:z.number().int(),application:z.string().uuid().nullable(),rowVersion:z.number().int().nullable(),fingerprint:z.string().length(64),expires:z.number().int()});
const signature=(payload:string)=>hmac('customer-selection-v1:'+payload);
function sign(value:z.infer<typeof selectionSchema>){const body=Buffer.from(JSON.stringify(value)).toString('base64url');return body+'.'+signature(body);}
function verify(token:string,a:Actor,id?:string){
 const [body,mac,...extra]=token.split('.');
 requireValue(!extra.length&&!!body&&/^[a-f0-9]{64}$/.test(mac||'')&&timingSafeEqual(Buffer.from(mac),Buffer.from(signature(body))),'The customer selection is invalid. Look up the customer again.');
 let parsed;try{parsed=selectionSchema.safeParse(JSON.parse(Buffer.from(body,'base64url').toString()));}catch{throw new BadRequestException('The customer selection is invalid. Look up the customer again.');}
 requireValue(parsed.success,'The customer selection is invalid. Look up the customer again.');const selected=parsed.data;
 requireValue(selected.tenant===a.tenant&&selected.branch===a.branch&&selected.user===a.user&&selected.session===a.session&&selected.application===(id||null),'This selection belongs to a different workspace or session. Look up the customer again.');return selected;
}
async function context(tx:Tx,a:Actor,match:any,id?:string,version?:number,lock=false){
 await simulationBoundary(tx,a.branch,match.dataset_id,[]);await loadProfileScenario(tx,match.dataset_id,'SC01');
 let app:any,customer:any;
 if(id){
  app=lock?await application(tx,a,id,true,version):await tx.selectFrom('finance_applications').selectAll().where('id','=',id).where('branch_id','=',a.branch).executeTakeFirst();
  if(!app)throw new NotFoundException('Purchase not found in this workspace.');
  if(app.last_submitted_at||app.withdrawn_at)throw new ConflictException('This purchase is read-only. Submitted evidence and withdrawn work cannot be edited.');
  assertVersion(app,version);
  let q=tx.selectFrom('customers').selectAll().where('id','=',app.customer_id);customer=await(lock?q.forUpdate():q).executeTakeFirstOrThrow();
  requireValue(customer.simulation_profile_id===match.profile_id,'This number belongs to a different customer. Start a new application to keep the purchases separate.');
  const refusal=await tx.selectFrom('customer_consents').select('status').where('application_id','=',id).where('purpose','=','PROFILE').orderBy('created_at','desc').executeTakeFirst();
  if(refusal&&['DECLINED','WITHDRAWN'].includes(refusal.status))throw new ConflictException('This purchase has a recorded profile refusal. Start a separate synthetic application; the earlier decision is preserved.');
 }else{
  let q=tx.selectFrom('customers').selectAll().where('branch_id','=',a.branch).where('lookup_source_id','=',match.profile_id);customer=await(lock?q.forUpdate():q).executeTakeFirst();
 }
 return {app,customer};
}
async function displayed(tx:Tx,a:Actor,match:any,customer:any){
 const stored=customer?await profile(tx,customer.id):null;
 const financialProfile=stored||{version:1,net_income:match.net_income,other_income:match.other_income,total_existing_emi:match.total_existing_emi,other_obligations:match.other_obligations,score:match.score,score_source:'SIMULATED',data_source:'SIMULATED'};
 const identifiers=await tx.selectFrom('simulation_customer_identifiers').select(['identifier_type','sample_value']).where('profile_id','=',match.profile_id).where('branch_id','=',a.branch).where('active','=',true).execute();
 const value=(type:string)=>{const found=identifiers.filter(i=>i.identifier_type===type);return found.length===1?found[0].sample_value:null;};
 const identity=customer?await customerProfileIdentity(tx,customer.id,a.branch):{name:customerName(match.full_name),code:null,mobile:value('MOBILE'),aadhaarMasked:maskCustomerIdentifier('AADHAAR',value('AADHAAR')),panMasked:maskCustomerIdentifier('PAN',value('PAN')),email:null,dateOfBirth:match.date_of_birth};
 const address=customer?await tx.selectFrom('customer_addresses').select(['city','state','postal_code','country','address_cipher']).where('customer_id','=',customer.id).where('is_current','=',true).executeTakeFirst().then(x=>x?{city:x.city,state:x.state,postal_code:x.postal_code,country:x.country,address:decrypt(x.address_cipher)||null}:null):null;
 const employment=customer?await tx.selectFrom('customer_employment').select(['employment_type','employer','occupation','city',sql<string|null>`start_date::text`.as('start_date')]).where('customer_id','=',customer.id).where('is_current','=',true).executeTakeFirst():null;
 return {customerReady:true,customer:identity,financialProfile,address,employment:employment||{employment_type:match.employment_type,employer:null,occupation:null,city:null,start_date:null},sourceProfileId:match.profile_id,sourceVersion:match.version};
}
// Compare displayed business values, not database-generated IDs/timestamps. This
// allows two separate purchases of one source without ignoring declared changes.
function fingerprint(data:any){const f=data.financialProfile,c=data.customer;return hash(JSON.stringify({customer:{name:c.name,mobile:c.mobile,aadhaar:c.aadhaarMasked,pan:c.panMasked,email:c.email,birth:c.dateOfBirth?new Date(c.dateOfBirth).toISOString().slice(0,10):null},financial:['version','net_income','other_income','total_existing_emi','other_obligations','score','score_source','data_source','turnover','correction_reason'].map(k=>f[k]??null),address:data.address,employment:data.employment}));}
function safeFailure(error:unknown):never{if(error instanceof HttpException)throw error;throw new ServiceUnavailableException(customerLookupUnavailableMessage);}

export async function lookupCustomer(a:Actor,input:unknown,existingApplicationId?:string){
 guardEnvironment();const parsed=request.safeParse(input);requireValue(parsed.success,'Enter a customer Mobile, Aadhaar or PAN number and retry.');const b=parsed.data;
 const normalized=normalizeCustomerIdentifier(b.identifier);
 if(!normalized)throw new BadRequestException({message:invalidIdentifierMessage,fieldErrors:[{field:'identifier',message:invalidIdentifierMessage}]});
 const digest=hmac('customer-lookup-v1:'+normalized.type+':'+normalized.value);
 return tenant(a.tenant,async tx=>{
  await permission(tx,a,'purchase.write');
  const matches=await tx.selectFrom('simulation_customer_identifiers as i').innerJoin('simulation_customer_profiles as p','p.id','i.profile_id').selectAll('p').select(['i.id as identifier_id','i.profile_id']).where('i.branch_id','=',a.branch).where('i.identifier_type','=',normalized.type).where('i.lookup_digest','=',digest).where('i.active','=',true).limit(2).execute();
  const match=uniqueCustomerMatch(matches),{app,customer}=await context(tx,a,match,existingApplicationId,b.version);
  const data=await displayed(tx,a,match,customer);
  return {...data,selection:sign({tenant:a.tenant,branch:a.branch,user:a.user,session:a.session,identifier:match.identifier_id,source:match.profile_id,sourceVersion:match.version,application:app?.id||null,rowVersion:app?.row_version||null,fingerprint:fingerprint(data),expires:Date.now()+10*60*1000})};
 }).catch(safeFailure);
}

export async function continueCustomer(a:Actor,input:unknown,existingApplicationId?:string){
 guardEnvironment();const parsed=commitRequest.safeParse(input);requireValue(parsed.success,'Look up a customer before continuing.');const b=parsed.data,selected=verify(b.selection,a,existingApplicationId),payloadHash=hash(b.selection);
 return tenant(a.tenant,async tx=>{
  await permission(tx,a,'purchase.write');
  await sql`select pg_advisory_xact_lock(hashtextextended(${a.tenant+a.user+b.key},0))`.execute(tx);
  const receipt=await tx.selectFrom('customer_draft_commits').selectAll().where('actor_id','=',a.user).where('operation_key','=',b.key).executeTakeFirst();
  if(receipt){requireValue(receipt.branch_id===a.branch&&receipt.payload_hash===payloadHash,'This save key belongs to another customer selection.');return {id:receipt.application_id};}
  requireValue(selected.expires>Date.now(),'This customer lookup expired. Press Enter to refresh it before continuing.');
  const matches=await tx.selectFrom('simulation_customer_identifiers as i').innerJoin('simulation_customer_profiles as p','p.id','i.profile_id').selectAll('p').select(['i.id as identifier_id','i.profile_id']).where('i.id','=',selected.identifier).where('i.branch_id','=',a.branch).where('i.active','=',true).execute();
  const match=uniqueCustomerMatch(matches);
  requireValue(match.profile_id===selected.source&&match.version===selected.sourceVersion,'The source profile changed. Look up the customer again.');
  await sql`select pg_advisory_xact_lock(hashtextextended(${a.tenant+a.branch+match.profile_id},1))`.execute(tx);
  let {app,customer}=await context(tx,a,match,existingApplicationId,selected.rowVersion??undefined,true);
  requireValue(fingerprint(await displayed(tx,a,match,customer))===selected.fingerprint,'The customer profile changed. Press Enter to review the current profile.');
  if(!customer)customer=await insert(tx,'customers',a.tenant,{branch_id:a.branch,code:'C-'+uuid().slice(0,8),full_name:customerName(match.full_name),date_of_birth:match.date_of_birth,mobile_cipher:encrypt(match.mobile_alias),mobile_lookup:hash(match.mobile_alias),simulation_profile_id:match.profile_id,lookup_source_id:match.profile_id});
  if(!app)app=await insert(tx,'finance_applications',a.tenant,{draft_reference:'DRAFT-'+uuid().slice(0,8).toUpperCase(),draft_operation_key:b.key,draft_payload_hash:payloadHash,customer_id:customer.id,branch_id:a.branch,salesperson_id:a.user,simulation_dataset_id:match.dataset_id,scenario_code:'SC01',step:1});
  await ensureSimulatedProfile(tx,a.tenant,customer,match);
  const proof=await tx.selectFrom('application_customer_lookups').select('id').where('application_id','=',app.id).executeTakeFirst();
  if(!proof){
   await insert(tx,'application_customer_lookups',a.tenant,{application_id:app.id,customer_id:customer.id,branch_id:a.branch,identifier_id:match.identifier_id,profile_id:match.profile_id,source_version:match.version,retrieved_by:a.user});
   await history(tx,a,app,'PROFILE_READY','Simulated profile saved on Continue to Vehicle. No identity verification or customer consent was performed.');
  }
  await insert(tx,'customer_draft_commits',a.tenant,{application_id:app.id,customer_id:customer.id,branch_id:a.branch,actor_id:a.user,operation_key:b.key,payload_hash:payloadHash,identifier_id:match.identifier_id,profile_id:match.profile_id,financial_profile_id:(await profile(tx,customer.id))!.id});
  await audit(tx,a,'CUSTOMER_DRAFT_SAVED',app.id);
  return {id:app.id};
 }).catch(safeFailure);
}
