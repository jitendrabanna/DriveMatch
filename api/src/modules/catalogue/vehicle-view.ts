import type {Actor,Tx} from '../../shared/platform.js';
import {quoteTotal} from '../eligibility/calculation.js';

// Called only after permission + application branch checks. Historical membership
// in a purchase does not grant access to another branch's catalogue.
export async function savedVehicle(tx:Tx,a:Actor,priceId:string|undefined){
 if(!priceId)return null;
 const p=await tx.selectFrom('vehicle_prices as p')
  .innerJoin('vehicle_variants as v','v.id','p.variant_id')
  .innerJoin('vehicle_models as m','m.id','v.model_id')
  .innerJoin('vehicle_brands as b','b.id','m.brand_id')
  .innerJoin('dealer_brand_mappings as bm','bm.brand_id','b.id')
  .select(['p.id','p.variant_id','p.colour','p.version','p.valid_from','p.valid_to','p.ex_showroom','p.registration','p.insurance','p.accessories','p.other_charges','p.discount','b.name as brand','m.name as model','m.code as model_code','m.category as body_type','m.display_order','p.image_path','p.colour_hex','v.model_year','v.name as variant','v.fuel','v.transmission','p.active as price_active','v.active as variant_active','m.active as model_active','b.active as brand_active'])
  .where('p.id','=',priceId).where('p.branch_id','=',a.branch).where('bm.branch_id','=',a.branch).where('bm.active','=',true).executeTakeFirst();
 if(!p)return null;
 const {price_active,variant_active,model_active,brand_active,...card}=p;
 return {...card,on_road_total:quoteTotal(p),available:!!(price_active&&variant_active&&model_active&&brand_active)&&new Date(p.valid_from)<=new Date()&&new Date(p.valid_to)>new Date()};
}
