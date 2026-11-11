import {quoteTotal} from '../eligibility/calculation.js';
export const quoteComponents=['ex_showroom','registration','insurance','accessories','other_charges','discount'] as const;
export function quotationValues(price:Record<string,any>){const fields=Object.fromEntries(quoteComponents.map(k=>[k,price[k]]));return {...fields,on_road_total:quoteTotal(fields)};}
export function sameCurrentQuote(prior:any,price:any,values:Record<string,any>,now=Date.now()){
 return !!prior&&prior.price_id===price.id&&prior.colour===price.colour&&Date.parse(prior.valid_until)>now&&Object.keys(values).every(k=>prior[k]===values[k]);
}
export function quotationExpiry(priceUntil:string|Date,now=Date.now()){return new Date(Math.min(new Date(priceUntil).getTime(),now+86400000));}
