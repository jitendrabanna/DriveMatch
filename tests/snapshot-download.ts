import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
import {Client} from './integration.js';
const current=JSON.parse(readFileSync('test-results/api-results.json','utf8'));
const owner=new Client(),other=new Client(),anonymous=new Client();
const result:any={id:'SCREEN-API-05',name:'Frozen document downloads match snapshot bytes; anonymous, foreign-tenant and logged-out access denied'};
try {
 await owner.login();await other.login(true);
 const saved=await owner.request('/applications/'+current.presenterApplication);
 assert.equal(saved.snapshot.documents.length,3);
 for(const doc of saved.snapshot.documents){
  const route='/documents/'+doc.versionId+'/original';
  const bytes=await owner.request(route,undefined,{bytes:true});
  assert.equal(createHash('sha256').update(bytes).digest('hex'),doc.sha256);
  await anonymous.request(route,undefined,{status:401});
  await other.request(route,undefined,{status:404});
 }
 await owner.request('/session/logout',{});
 await owner.request('/documents/'+saved.snapshot.documents[0].versionId+'/original',undefined,{status:401});
 await other.request('/session/logout',{});
 result.status='PASS';console.log('PASS SCREEN-API-05 exact snapshot download and access checks');
}catch(error){result.status='FAIL';result.error=(error as Error).message;process.exitCode=1;console.error('Snapshot download check failed; see scoped test evidence.')}
finally{writeFileSync('test-results/snapshot-download-results.json',JSON.stringify({at:new Date().toISOString(),results:[result]},null,2))}
