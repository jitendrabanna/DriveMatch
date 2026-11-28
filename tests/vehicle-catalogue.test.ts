import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {loadCatalogueSeed,validateCatalogueSeed,importCatalogueSeed} from '../api/src/catalogue-seed.js';
import {vehicleOptions,vehicleGroups,configuration,type VehiclePrice} from '../web/app/vehicle-options.js';
test('Six ordered models, two per body, complete priced configurations and local colour assets',()=>{
 const {seed}=loadCatalogueSeed(),models=seed.records.filter(r=>r.table==='vehicle_models');assert.deepEqual(models.map(r=>r.values.name),['Creta','City','Swift','Brezza','Dzire','Baleno']);
 for(const body of ['SUV','Sedan','Hatchback'])assert.equal(models.filter(r=>r.values.category===body).length,2);
 const prices=seed.records.filter(r=>r.table==='vehicle_prices');assert.equal(prices.length,14);for(const p of prices)assert.ok(existsSync('web/public'+p.values.image_path));
});
test('Catalogue seed rejects ambiguous keys, unknown columns, bad references and invalid periods',()=>{
 for(const mutate of [(s:any)=>s.records[1].key=s.records[0].key,(s:any)=>s.records[0].values.sql='oops',(s:any)=>s.records.at(-1).values.variant_id='@id:catalogue-honda',(s:any)=>s.records.at(-1).values.valid_to.daysFromInstallation=0,(s:any)=>s.records.at(-1).values.image_path='https://remote/a.webp',(s:any)=>s.records.at(-1).values.discount='999999999.00']){const s=structuredClone(loadCatalogueSeed().seed);mutate(s);assert.throws(()=>validateCatalogueSeed(s));}
});
test('Reapplication is read-only; a changed installed pack fails closed',async()=>{const pack=loadCatalogueSeed();let queries=0;const c:any={query:async()=>{queries++;return {rows:[{sha256:pack.sha256}]};}};await importCatalogueSeed(c,'primary',pack);assert.equal(queries,1);await assert.rejects(()=>importCatalogueSeed(c,'primary',{...pack,sha256:'changed'}));});
const price=(id:string,model:string,colour:string,fuel='Petrol',order:number|null=1):VehiclePrice=>({id,brand:'Brand',model,model_code:model,variant:'V',transmission:'Manual',colour,fuel,version:1,valid_from:'2020-01-01',valid_to:'2099-01-01',on_road_total:'820000.00',display_order:order});
test('New catalogue hides retired demo browsing but preserves exact legacy saved purchase',()=>{const old=price('old','Old','Blue','Petrol',null),modern=price('new','New','White');assert.deepEqual(vehicleOptions([old,modern],null,null).map(p=>p.id),['new']);assert.deepEqual(vehicleOptions([old,modern],{id:'q',price_id:'old',version:1,valid_until:'2099'},old).map(p=>p.id),['new','old']);});
test('Groups retain all colours/fuels and configurations cannot cross model/variant/gearbox',()=>{const p=price('a','Creta','White'),blue=price('b','Creta','Black'),diesel=price('c','Creta','White','Diesel'),city=price('d','City','White','Petrol',2),invalid={...price('e','Creta','Blue'),transmission:'Automatic'};const all=[city,p,blue,diesel,invalid],groups=vehicleGroups(all);assert.deepEqual(groups.map(g=>g.key),['Creta','City']);assert.equal(configuration(all,p,{fuel:'Diesel'})?.id,'c');assert.equal(configuration(all,p,{colour:'Black'})?.id,'b');assert.equal(configuration(all,p,{colour:'Blue'}),undefined);assert.equal(configuration(all,city,{fuel:'Diesel'}),undefined);});
