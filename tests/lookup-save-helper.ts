import {randomUUID} from 'node:crypto';
import {Client} from './integration.js';
// Exercise the two actual HTTP operations. A lookup itself is never a save.
export async function saveLookup(client:Client,identifier:string,id?:string,version?:number,key=randomUUID()){
 const route=id?`/applications/${id}/customer-lookup`:'/customer-lookups';
 const preview=await client.request(route,{identifier,...(version?{version}:{})});
 return client.request(route+'/continue',{selection:preview.selection,key});
}
