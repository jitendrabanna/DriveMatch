import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {hash,objectWrite,objectRead,type Actor,type Tx} from '../../shared/platform.js';
import {savedVehicle} from '../catalogue/vehicle-view.js';

// Only packaged local catalogue artwork is eligible. Never fetch remote URLs.
function artwork(path:unknown):Buffer|null {
 if(typeof path!=='string'||!/^\/vehicles\/[a-zA-Z0-9/_-]+\.(webp|png|jpg|jpeg)$/.test(path))return null;
 try{return readFileSync(resolve('web/public','.'+path));}catch{return null;}
}
export async function reviewPresentation(tx:Tx,a:Actor,app:any,quote:any) {
 const customer=await tx.selectFrom('customers').select(['full_name','code']).where('id','=',app.customer_id).executeTakeFirstOrThrow();
 const car=await savedVehicle(tx,a,quote?.price_id),bytes=artwork(car?.image_path);
 const vehicle=car?{price_id:car.id,variant_id:car.variant_id,brand:car.brand,model:car.model,variant:car.variant,body_type:car.body_type,colour:car.colour,colour_hex:car.colour_hex,fuel:car.fuel,transmission:car.transmission,image_path:bytes?car.image_path:null,image_sha256:bytes?hash(bytes):null}:null;
 const selection=await tx.selectFrom('application_offer_selections as s').innerJoin('eligibility_bank_results as r','r.id','s.result_id').innerJoin('banks as b','b.id','r.bank_id').innerJoin('bank_offer_scopes as os','os.id','r.offer_scope_id').innerJoin('bank_offers as o','o.id','os.offer_id').select(['s.id','r.id as result_id','b.name','o.rate_type']).where('s.application_id','=',app.id).where('s.is_current','=',true).executeTakeFirst();
 const profile=await tx.selectFrom('customer_financial_profiles').select('id').where('customer_id','=',app.customer_id).where('is_current','=',true).executeTakeFirst();
 const slot=await tx.selectFrom('purchase_attachment_slots').select(['revision','active_version_id','pending_reservation_id']).where('application_id','=',app.id).executeTakeFirst();
 const presentation={customer:{name:customer.full_name,code:customer.code},vehicle,selection:selection||null};
 return {presentation,revision:hash(JSON.stringify({presentation,profile:profile?.id,quote:quote?.id,version:app.row_version,slot:slot||null,principal:app.requested_loan,downPayment:app.down_payment,tenure:app.tenure}))};
}
export function freezeArtwork(vehicle:any) {
 if(!vehicle?.image_sha256)return null;
 const bytes=artwork(vehicle.image_path);
 if(!bytes||hash(bytes)!==vehicle.image_sha256)throw new Error('Reviewed vehicle artwork changed');
 const key=objectWrite(bytes);objectRead(key,vehicle.image_sha256);
 const ext=vehicle.image_path.split('.').pop();return {key,sha256:vehicle.image_sha256,mime:ext==='webp'?'image/webp':ext==='png'?'image/png':'image/jpeg'};
}
