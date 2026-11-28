import type {OpenAPIObject,SchemaObject,ReferenceObject,OperationObject,ParameterObject} from '@nestjs/swagger';

// Internal client contracts, reviewed against the domain validators. These
// describe requests; current membership, evidence and state checks stay in the
// transaction-owning services. They are not external provider contracts.
type Schema = SchemaObject | ReferenceObject;
const ref=(name:string):ReferenceObject=>({$ref:'#/components/schemas/'+name});
const object=(properties:Record<string,Schema>,required:string[]=[],description?:string):SchemaObject=>({type:'object',properties,...(required.length?{required}:{}),...(description?{description}:{})});
const id:SchemaObject={type:'string',format:'uuid'};
const version:SchemaObject={type:'integer',minimum:1,maximum:Number.MAX_SAFE_INTEGER,description:'Optional optimistic row version. Obtain row_version from the current application; a stale version conflicts. Exact saved evaluation/selection retries can reuse their existing result.'};
const key:SchemaObject={type:'string',pattern:'^[a-zA-Z0-9-]{8,80}$',description:'Stable operation key, reused after response loss. Never generate a new key merely to retry.'};
const hash:SchemaObject={type:'string',pattern:'^[a-f0-9]{64}$'};
const amount:SchemaObject={type:'string',pattern:'^\\d{1,12}(\\.\\d{1,2})?$',description:'Non-negative INR decimal string; at most two decimal places. JSON numbers are not accepted.'};
const reason:SchemaObject={type:'string',minLength:5,maxLength:300,description:'At least five non-padding characters; retain the reason in review history.'};
const text:SchemaObject={type:'string',minLength:1,maxLength:200,description:'Non-blank text.'};
const schemas:Record<string,Schema>={
 AttachmentRequest:object({key,revision:{type:'integer',minimum:0},name:{type:'string',maxLength:160},mime:{type:'string',enum:['application/pdf','image/png','image/jpeg']},size:{type:'integer',minimum:1,maximum:10485760},sha256:hash},['key','revision','name','mime','size','sha256'],'Reserve the optional GENERAL slot using its last observed revision. A stale revision returns 409. Prior active file remains until safety succeeds. No OCR or review is created.'),
 AttachmentRevision:object({revision:{type:'integer',minimum:0}},['revision'],'Remove clears the active association; discard cancels pending work and keeps the saved original. Originals and frozen snapshots are retained.'),
 LoginRequest:object({username:{type:'string',maxLength:79},password:{type:'string',maxLength:200,format:'password',writeOnly:true},branchId:id},['username','password'],'Named local demo login. Branch, if supplied, must be currently assigned. No client tenant or role grants access.'),
 BranchRequest:object({branchId:id},['branchId']),
 DraftRequest:object({scenarioId:id,customerId:id,key},['scenarioId'],'Choose a branch-enabled synthetic scenario. Omit customerId for a new synthetic customer. Supply Idempotency-Key header or body key; the header takes precedence.'),
 CustomerLookupRequest:object({identifier:{type:'string',minLength:1,maxLength:40,writeOnly:true},key,version},['identifier'],'Read-only exact branch-scoped synthetic lookup. Returns profile plus a ten-minute session-bound selection; creates no customer or application. Saved purchase lookup must match its existing customer. Does not verify identity or grant consent.'),
 CustomerContinueRequest:object({selection:{type:'string',maxLength:4096,writeOnly:true},key},['selection','key'],'Save the reviewed selection and reuse the same key after response loss. Returns the existing draft on retry. No final reference or outbound jobs.'),
 VersionRequest:object({version}),
 ProfileConsentRequest:object({accept:{type:'boolean'},version},['accept'],'Explicit customer role-play profile choice. Does not grant contact/identity verification or document sharing.'),
 ProfilePurposeRequest:object({purpose:{type:'string',enum:['PROFILE']},accept:{type:'boolean'},version},['purpose','accept']),
 ChallengeRequest:object({applicationId:id,version},['applicationId'],'Creates a session-bound demo contact challenge after profile permission. No SMS is sent.'),
 VerifyRequest:object({code:{type:'string',pattern:'^\\d{6}$',writeOnly:true},verificationId:id,version},['code'],'Wrong codes consume an attempt and return a recorded error outcome; they are not successful verification. Expired/used/wrong-session challenges are rejected.'),
 ProfileRequest:object({net_income:amount,other_income:{anyOf:[amount,{type:'string',enum:['']}]},total_existing_emi:{anyOf:[amount,{type:'string',enum:['']}]},other_obligations:{anyOf:[amount,{type:'string',enum:['']}]},address:text,city:text,state:text,employment_type:{type:'string',enum:['SALARIED','SELF_EMPLOYED']},employer:text,occupation:text,reason,version},['net_income','other_income','total_existing_emi','other_obligations','address','city','state','employment_type','employer','occupation','reason'],'Creates a declared profile version. Empty strings explicitly preserve unknown optional financial values; null/omission/zero are not interchangeable. The retrieved score is not editable.'),
 QuoteRequest:object({priceId:id,version,previewToken:{type:'string',maxLength:2048,writeOnly:true}},['priceId'],'Freezes the selected current branch price components; the browser cannot supply replacement prices. The Vehicle UI supplies the signed read-only preview token to bind the exact displayed values and validity; existing internal callers remain supported without it.'),
 FinanceRequest:object({principal:amount,downPayment:amount,tenure:{type:'integer',minimum:12,maximum:84},version,context:object({applicationId:id,customerId:id,profileId:id,quoteId:id,quoteVersion:{type:'integer',minimum:1,description:'Exact saved quotation version.'},onRoadTotal:amount},['applicationId','customerId','profileId','quoteId','quoteVersion','onRoadTotal'],'Optional exact read context; automatic Finance comparison always supplies it and must also supply version. Checked under purchase/customer locks before reuse or mutation.')},['principal','downPayment','tenure'],'Principal must be greater than zero; principal plus downPayment must equal the current frozen on-road quotation. Evaluate once or reuse an identical current comparison. Context-backed writes require a purchase revision; expired active bank results cannot be reused.'),
 SelectionRequest:object({resultId:id,version},['resultId'],'Select a current permitted result. Creates one permanent reference/checklist atomically; does not dispatch.'),
 UploadRequest:object({key,typeId:id,name:{type:'string',maxLength:160,pattern:'^(?!\\.{1,2}$)[^\\\\/\\u0000-\\u001f]*$',description:'Plain filename, no path or control characters.'},mime:{type:'string',enum:['application/pdf','image/png','image/jpeg']},size:{type:'integer',minimum:1,maximum:10485760},sha256:hash},['key','typeId','name','mime','size','sha256'],'Reserve exact bytes for a current checklist item. Send bytes separately then finalize idempotently. Safety limits: 10 MiB, 20 PDF pages, 25 megapixels. Reservation expiry is one hour.'),
 ReviewRequest:object({fields:object({reference:{type:'string',maxLength:120},customer:{type:'string',maxLength:120},amount:{type:'string',maxLength:120,description:'Must exactly match the purchase expected amount (including decimal representation).'},date:{type:'string',format:'date',pattern:'^\\d{4}-\\d{2}-\\d{2}$'}},['reference','customer','amount','date']),reason},['fields','reason'],'Review the exact clean current version. Critical original purchase/type/quote/reference/customer/amount mismatches remain blocked despite edited fields.'),
 SharingRequest:object({purpose:{type:'string',enum:['DEALER_SHARE','BANK_SHARE']},accept:{type:'boolean'},scopeHash:hash},['purpose','accept','scopeHash'],'Use the current preflight evidence scope. Separate customer choices per recipient; a new scope requires renewed choices.'),
 SubmissionRequest:object({key,scopeHash:hash,version},['scopeHash'],'Supply Idempotency-Key or body key. If-Match or body version is optional; header takes precedence. Repeated completed submission returns the original frozen result without creating another delivery.'),
 SubmissionReceipt:object({applicationId:id,snapshot:id,reference:{type:'string'},status:{type:'string'},submittedAt:{type:'string',format:'date-time'},applicationVersion:{type:'integer'},repeated:{type:'boolean'},deliveries:{type:'array',items:object({id,target:{type:'string',enum:['CRM','BANK']},state:{type:'string'},attempt_count:{type:'integer'},next_retry_at:{type:'string',format:'date-time',nullable:true},receipt_reference:{type:'string',nullable:true},last_error:{type:'string',nullable:true}},['id','target','state','attempt_count','next_retry_at','receipt_reference','last_error'])}},['applicationId','snapshot','reference','status','submittedAt','applicationVersion','repeated','deliveries'],'Persisted application/snapshot and independent delivery states. A repeated request reuses the snapshot and returns current states; QUEUED is not delivery or loan approval. A stale unsent evidence scope or application version returns 409 without a write.'),
 EmptyRequest:object({},[],'No business fields are required. The current server session and state determine the action.'),
 Blocker:object({code:{type:'string'},message:{type:'string'},step:{type:'integer',minimum:0,maximum:4},href:{type:'string',description:'Internal application recovery link.'}},['code','message','step','href']),
 Preflight:object({ready:{type:'boolean'},applicationId:id,applicationVersion:{type:'integer'},reviewRevision:hash,validUntil:{type:'string',format:'date-time',nullable:true},blockers:{type:'array',items:ref('Blocker')},scopeHash:hash,bankName:{type:'string'},submitted:{type:'boolean'},documents:{type:'array',items:object({versionId:id,sha256:hash,documentType:{type:'string'},recipient:{type:'string'},matchId:{...id,nullable:true},reviewId:{...id,nullable:true}},['versionId','sha256','documentType','recipient','matchId','reviewId'])}},['ready','applicationId','applicationVersion','reviewRevision','validUntil','blockers','scopeHash','submitted','documents'],'Read-only evidence for this saved application revision. validUntil is the earliest quotation, result, comparison, offer or participation expiry; null if validity cannot be established. Final submission revalidates current evidence.'),
 RequestError:object({message:{type:'string'},userMessage:{type:'string'},code:{type:'string'},correlationId:{type:'string',format:'uuid'},fieldErrors:{type:'array',items:object({field:{type:'string'},message:{type:'string'}},['field','message'])},blockers:{type:'array',items:ref('Blocker')}},['message'],'Domain errors include code/userMessage/correlationId/fieldErrors. Early origin/parser errors may have only message. Never echo credentials or raw private content.')
};
const actionSchemas:Record<string,string>={'profile-consent':'ProfileConsentRequest',challenge:'VersionRequest',code:'VersionRequest',verify:'VerifyRequest',retrieve:'VersionRequest',profile:'ProfileRequest',quote:'QuoteRequest',evaluate:'FinanceRequest',select:'SelectionRequest'};
const bodies:Record<string,Schema>={
 'POST /applications/{id}/attachment/uploads':ref('AttachmentRequest'),
 'POST /applications/{id}/attachment/remove':ref('AttachmentRevision'),'POST /applications/{id}/attachment/discard':ref('AttachmentRevision'),
 'POST /session/login':ref('LoginRequest'),'POST /session':ref('LoginRequest'),'POST /session/branch':ref('BranchRequest'),
 'POST /customer-lookups':ref('CustomerLookupRequest'),'POST /applications/{id}/customer-lookup':ref('CustomerLookupRequest'),
 'POST /customer-lookups/continue':ref('CustomerContinueRequest'),'POST /applications/{id}/customer-lookup/continue':ref('CustomerContinueRequest'),
 'POST /applications':ref('DraftRequest'),'PATCH /applications/{id}':ref('ProfileRequest'),
 'POST /applications/{id}/actions/{action}':{anyOf:[...new Set(Object.values(actionSchemas))].map(ref),description:'The action path parameter selects the body contract. See x-action-bodies; these are not interchangeable actions.'},
 'POST /verifications':ref('ChallengeRequest'),'POST /verifications/{id}/check':ref('VerifyRequest'),
 'POST /applications/{id}/profile-retrieval':ref('VersionRequest'),
 'POST /applications/{id}/quotes':ref('QuoteRequest'),'PUT /applications/{id}/loan-requirements':ref('FinanceRequest'),'POST /applications/{id}/evaluations':ref('FinanceRequest'),
 'POST /applications/{id}/selection':ref('SelectionRequest'),'POST /applications/{id}/uploads':ref('UploadRequest'),
 'POST /documents/{id}/review':ref('ReviewRequest'),'POST /document-versions/{id}/reviews':ref('ReviewRequest'),'POST /document-versions/{id}/matches':ref('ReviewRequest'),
 'POST /applications/{id}/sharing':ref('SharingRequest'),'POST /applications/{id}/consents':{oneOf:[ref('ProfilePurposeRequest'),ref('SharingRequest')]},
 'POST /applications/{id}/submissions':ref('SubmissionRequest'),'POST /applications/{id}/submit':ref('SubmissionRequest'),
 ...Object.fromEntries(['POST /session/logout','DELETE /session','POST /applications/{id}/samples','POST /uploads/{id}/finalize','POST /documents/{id}/rescan','POST /applications/{id}/withdraw','POST /deliveries/{id}/retry','POST /submissions/{id}/retry'].map(p=>[p,ref('EmptyRequest')]))
};
const writes=new Set(['post','put','patch','delete']);
const publicRoutes=new Set(['GET /health','POST /session','POST /session/login']);
const addParameter=(op:OperationObject,p:ParameterObject)=>{op.parameters=(op.parameters||[]).filter(x=>!('name' in x&&x.name===p.name&&x.in===p.in));op.parameters.push(p);};
export function completeInternalContracts(doc:OpenAPIObject):OpenAPIObject {
 doc.components||={};doc.components.schemas={...doc.components.schemas,...schemas};
 doc.components.securitySchemes={...doc.components.securitySchemes,staffSession:{type:'apiKey',in:'cookie',name:'dm_session'},csrfToken:{type:'apiKey',in:'header',name:'X-CSRF-Token'}};
 // Relative server keeps the single configured origin, including an explicit alternative port.
 doc.servers=[{url:'/',description:'This same-origin local demo only; no external business destination.'}];
 for(const [path,item] of Object.entries(doc.paths))for(const [method,value] of Object.entries(item)){
  if(!['get','post','put','patch','delete'].includes(method))continue;
  const op=value as OperationObject,route=method.toUpperCase()+' '+path.replace(/^\/api\/v1/,''),write=writes.has(method),isPublic=publicRoutes.has(route);
  op.security=isPublic?[]:[write?{staffSession:[],csrfToken:[]}:{staffSession:[]}];
  for(const match of path.matchAll(/\{([^}]+)\}/g))addParameter(op,{name:match[1],in:'path',required:true,schema:match[1]==='action'?{type:'string',enum:Object.keys(actionSchemas)}:id});
  if(write){
   addParameter(op,{name:'Origin',in:'header',required:true,schema:{type:'string'},description:'Browser-supplied canonical origin, for example http://localhost:7180. Not an arbitrary allowlist or client authority.'});
   const binary=method==='put'&&/^\/api\/v1\/uploads\//.test(path);
   if(binary)op.requestBody={required:true,description:'Exact reserved raw bytes; no multipart wrapper. Size/hash must agree; finalize separately. Does not imply a clean scan.',content:{'application/octet-stream':{schema:{type:'string',format:'binary'}}}};
   else {const schema=bodies[route];if(!schema)throw Error('Missing internal request contract: '+route);op.requestBody={required:!('$ref'in schema&&schema.$ref.endsWith('/EmptyRequest')),content:{'application/json':{schema}}};}
  }
  op.responses||={};
  for(const [code,description] of Object.entries({400:'Invalid input or unmet prerequisite.',401:'Missing, expired or revoked staff session.',403:'Current permission, origin or CSRF denied.',404:'Record not visible in the authorized workspace.',409:'Stale state, evidence conflict or linked preflight blockers.',503:'Evidence storage or a required dependency is unavailable.'}))op.responses[code]={description,content:{'application/json':{schema:ref('RequestError')}}};
  if(route==='POST /applications/{id}/actions/{action}')Object.assign(op,{'x-action-bodies':Object.fromEntries(Object.entries(actionSchemas).map(([action,name])=>[action,ref(name)]))});
  if(['POST /applications','POST /applications/{id}/submissions','POST /applications/{id}/submit'].includes(route))addParameter(op,{name:'Idempotency-Key',in:'header',required:false,schema:key,description:'Required unless body key is supplied; header takes precedence.'});
  if(['PATCH /applications/{id}','POST /applications/{id}/submissions','POST /applications/{id}/submit'].includes(route))addParameter(op,{name:'If-Match',in:'header',required:false,schema:{type:'string',pattern:'^[0-9]+$'},description:'Optional numeric row version (not an HTTP ETag). Takes precedence over body version.'});
  if(route==='GET /applications/{id}/snapshot-vehicle')op.responses['200']={description:'Authenticated immutable packaged vehicle artwork captured at submission; private/no-store, exact snapshot hash checked. Historical snapshots without an asset return 404; never substitutes current catalogue artwork.',content:{'image/webp':{schema:{type:'string',format:'binary'}},'image/png':{schema:{type:'string',format:'binary'}},'image/jpeg':{schema:{type:'string',format:'binary'}}}};
  if(route==='GET /applications/{id}/preflight')op.responses['200']={description:'Current readiness and linked blockers; a prepared scope exists before final submission.',content:{'application/json':{schema:ref('Preflight')}}};
  if(['POST /applications/{id}/submissions','POST /applications/{id}/submit'].includes(route))op.responses['201']={description:'Saved or reused immutable submission and its current delivery status.',content:{'application/json':{schema:ref('SubmissionReceipt')}}};
  if(route==='GET /applications/{id}/quote-preview'){
   addParameter(op,{name:'priceId',in:'query',required:true,schema:id});
   op.responses['200']={description:'Read-only branch-authorized quotation. Uses the same decimal calculation and validity rule as save; creates no quote/version/reference/history. Requires current purchase-write capability and customer readiness, like quote save.',content:{'application/json':{schema:object({price_id:id,variant_id:id,colour:{type:'string'},ex_showroom:amount,registration:amount,insurance:amount,accessories:amount,other_charges:amount,discount:amount,on_road_total:amount,valid_until:{type:'string',format:'date-time'},persisted_quote_id:{anyOf:[id,{type:'null'}]},preview_token:{type:'string'}},['price_id','on_road_total','valid_until','preview_token'])}}};
  }
  if(method==='get'&&/\/preview$/.test(path))addParameter(op,{name:'page',in:'query',required:false,schema:{type:'integer',minimum:1,maximum:20,default:1},description:'Actual safe PDF page; no OCR. Out-of-range pages are rejected.'});
  if(method==='get'&&/\/(preview|original)$|\/samples\/\{id\}$/.test(path))op.responses['200']={description:'Authenticated exact-version file; private/no-store. Safety and current membership checked on access.',content:{[path.includes('preview')?'image/png':path.includes('/samples/')?'application/pdf':'application/octet-stream']:{schema:{type:'string',format:'binary'}}}};
 }
 const list=doc.paths['/api/v1/applications']?.get;
 if(list)for(const p of [
  {name:'q',schema:{type:'string',maxLength:80},description:'Reference/name substring or exact fictional contact alias.'},
  {name:'page',schema:{type:'integer',minimum:0,maximum:10000,default:0},description:'Zero-based; ten records per page. Runtime clamps the page.'},
  {name:'status',schema:{type:'string'},description:'Saved application status.'},{name:'bank',schema:id},{name:'vehicle',schema:id},
  {name:'from',schema:{type:'string',format:'date'},description:'Inclusive creation date in Asia/Kolkata.'},{name:'to',schema:{type:'string',format:'date'},description:'Inclusive end date in Asia/Kolkata.'}
 ] as Omit<ParameterObject,'in'>[])addParameter(list,{...p,in:'query',required:false});
 return doc;
}
