import {test} from 'node:test';
import assert from 'node:assert/strict';
import {vehicleOptions,vehicleAvailable,type VehiclePrice,type VehicleQuote} from '../web/app/vehicle-options.js';
const now=Date.parse('2026-11-10T00:00:00Z');
const price=(n:number,available=true)=>({id:String(n),brand:'Catalogue brand',model:'Catalogue model',variant:'Variant',model_code:'local',colour:'Blue',version:1,fuel:'Petrol',transmission:'Manual',valid_from:'2026-01-01',valid_to:'2027-01-01',on_road_total:'820000.00',available} satisfies VehiclePrice);
const quote=(n:number)=>({id:'quote',price_id:String(n),version:1,valid_until:'2027-01-01'} satisfies VehicleQuote);
test('Compact options cap at four and reserve the saved exact price beyond the limit',()=>{const all=[1,2,3,4,5,6].map(n=>price(n));const choices=vehicleOptions(all,quote(6),all[5],now);assert.deepEqual(choices.map(p=>p.id),['1','2','3','6']);assert.equal(choices[3],all[5]);assert.deepEqual(vehicleOptions(all,null,null,now).map(p=>p.id),['1','2','3','4']);});
test('A retired authorized saved vehicle remains visible but cannot become a new quotation',()=>{const retired=price(5,false);assert.deepEqual(vehicleOptions([price(1),price(2)],quote(5),retired,now).map(p=>p.id),['1','2','5']);assert.equal(vehicleAvailable(retired,now),false);assert.equal(vehicleOptions([price(1)],quote(5),price(6),now).length,1);});
test('Unselected expired/future/inactive rows and duplicates do not consume card slots',()=>{const expired={...price(2),valid_to:'2025-01-01'},future={...price(3),valid_from:'2027-01-01'};assert.deepEqual(vehicleOptions([price(1),price(1),expired,future,price(4,false)],null,null,now).map(p=>p.id),['1']);assert.deepEqual(vehicleOptions([expired],quote(2),null,now).map(p=>p.id),['2']);});
