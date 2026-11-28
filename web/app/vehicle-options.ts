export type VehiclePrice={id:string;brand:string;model:string;variant:string;colour:string;model_code:string;fuel:string;transmission:string;version:number;valid_from:string;valid_to:string;on_road_total:string;available?:boolean;body_type?:string;display_order?:number|null;image_path?:string|null;colour_hex?:string|null;[key:string]:unknown};
export type VehicleQuote={id:string;price_id:string;version:number;valid_until:string;[key:string]:unknown};
export const vehicleAvailable=(p:VehiclePrice,now=Date.now())=>p.available!==false&&Number.isFinite(Date.parse(p.valid_from))&&Date.parse(p.valid_from)<=now&&Date.parse(p.valid_to)>now;

// Inputs are branch-scoped by the API. New browsing uses the expanded catalogue;
// the exact historical price is always retained, even when it is now unavailable.
export function vehicleOptions(prices:VehiclePrice[],quote:VehicleQuote|null,saved:VehiclePrice|null,now=Date.now()){
 const unique=[...new Map(prices.map(p=>[p.id,p])).values()];
 const expanded=unique.some(p=>p.display_order!=null&&vehicleAvailable(p,now));
 const choices=unique.filter(p=>vehicleAvailable(p,now)&&(!expanded||p.display_order!=null));
 const prior=quote?(unique.find(p=>p.id===quote.price_id)||(saved?.id===quote.price_id?saved:null)):null;
 if(prior&&!choices.some(p=>p.id===prior.id))choices.push(prior);
 return choices;
}

export type VehicleGroup={key:string;options:VehiclePrice[]};
export function vehicleGroups(prices:VehiclePrice[]):VehicleGroup[]{
 const groups=new Map<string,VehiclePrice[]>();
 for(const price of prices){const key=price.model_code;groups.set(key,[...(groups.get(key)||[]),price]);}
 return [...groups].map(([key,options])=>({key,options:options.sort((a,b)=>(a.fuel==='Petrol'?0:1)-(b.fuel==='Petrol'?0:1)||a.variant.localeCompare(b.variant)||a.colour.localeCompare(b.colour)||b.version-a.version||a.id.localeCompare(b.id))})).sort((a,b)=>(a.options[0].display_order??999)-(b.options[0].display_order??999)||a.key.localeCompare(b.key));
}
export function configuration(options:VehiclePrice[],current:VehiclePrice,change:{colour?:string;fuel?:string}){
 // Never fall back to an unrelated variant, colour, transmission or model.
 return options.find(p=>p.model_code===current.model_code&&p.variant===current.variant&&p.transmission===current.transmission&&p.colour===(change.colour??current.colour)&&p.fuel===(change.fuel??current.fuel)&&vehicleAvailable(p));
}
