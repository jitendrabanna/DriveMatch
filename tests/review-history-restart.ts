import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {Client} from './integration';
import {sha,until} from './optional-attachment-helper';
const root='test-results/review-history-20261128',c=new Client();await c.login();
const results=JSON.parse(readFileSync(root+'/api/results.json','utf8')).results;
const ids=['RH_API02_optional_file_snapshot_and_authenticated_image','RH_API05_legacy_multifile_and_full_timeline_preserved'].map(key=>results.find((x:any)=>x.id===key).detail.id);
for(const id of ids)await until(()=>c.request('/applications/'+id),x=>x.deliveries.every((d:any)=>d.state==='SIMULATED_SENT'));
async function capture(){return Promise.all(ids.map(async id=>{const p=await c.request('/applications/'+id);return {id,reference:p.app.dm_reference,snapshot:p.snapshot,deliveries:p.deliveries,timeline:p.timeline,files:await Promise.all(p.snapshot.documents.map(async(d:any)=>({id:d.versionId,sha256:sha(await c.request(`/documents/${d.versionId}/original`,undefined,{bytes:true}))}))),artwork:p.snapshot.summary.vehicle.image_path?sha(await c.request(`/applications/${id}/snapshot-vehicle`,undefined,{bytes:true})):null};}));}
const before=await capture();execFileSync('docker',['compose','restart','api','worker','web'],{encoding:'utf8',windowsHide:true});
await until(async()=>{try{return (await fetch('http://localhost:7180/api/v1/health')).ok;}catch{return false;}},x=>x,60000);
assert.deepEqual(await capture(),before);
writeFileSync(root+'/restart.json',JSON.stringify({at:new Date().toISOString(),id:'RH_RESTART01',status:'PASS',applications:ids,unchanged:['reference','snapshot','delivery attempts and receipts','timeline','document bytes','frozen vehicle image bytes']},null,2));console.log('PASS RH_RESTART01 new and legacy frozen evidence survives restart');
