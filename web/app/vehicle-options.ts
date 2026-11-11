export type VehiclePrice={id:string;brand:string;model:string;variant:string;colour:string;model_code:string;fuel:string;transmission:string;version:number;valid_from:string;valid_to:string;on_road_total:string;available?:boolean;[key:string]:unknown};
export type VehicleQuote={id:string;price_id:string;version:number;valid_until:string;[key:string]:unknown};
export const vehicleAvailable=(p:VehiclePrice,now=Date.now())=>p.available!==false&&Number.isFinite(Date.parse(p.valid_from))&&Date.parse(p.valid_from)<=now&&Date.parse(p.valid_to)>now;

// Inputs are scoped by the API. Reserve a slot for the saved purchase's exact price,
// even when it is outside the first four choices or now read-only. Never auto-select.
export function vehicleOptions(prices:VehiclePrice[],quote:VehicleQuote|null,saved:VehiclePrice|null,now=Date.now()){
 const unique=[...new Map(prices.map(p=>[p.id,p])).values()];
 const choices=unique.filter(p=>vehicleAvailable(p,now)).slice(0,4);
 const prior=quote?(unique.find(p=>p.id===quote.price_id)||(saved?.id===quote.price_id?saved:null)):null;
 if(prior&&!choices.some(p=>p.id===prior.id)){if(choices.length===4)choices[3]=prior;else choices.push(prior);}
 return choices;
}
