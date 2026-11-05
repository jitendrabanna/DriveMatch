import fs from 'node:fs';import net from 'node:net';import assert from 'node:assert/strict';import crypto from 'node:crypto';import {spawn} from 'node:child_process';
import {root,runtime,compose,portAvailable,lockOperation,serviceRows} from '../scripts/local-runtime.mjs';
import {recoveryQuery} from '../scripts/recovery-state.mjs';
process.chdir(root);const results=[];
const run=(file,args=[])=>new Promise(resolve=>{const p=spawn('powershell',['-NoProfile','-ExecutionPolicy','Bypass','-File',file,...args],{cwd:root,windowsHide:true});let text='';p.stdout.on('data',b=>text+=b);p.stderr.on('data',b=>text+=b);p.on('exit',code=>resolve({code,text}));p.on('error',e=>resolve({code:1,text:e.message}));});
const command=async(file,args=[])=>{const r=await run(file,args);assert.equal(r.code,0,r.text);return r;};
const state=()=>JSON.parse(compose(['exec','-T','postgres','psql','-U','postgres','-d','drivematch','-At','-v','ON_ERROR_STOP=1','-c',recoveryQuery]).stdout.toString());
const digest=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const keyFiles=['.local/settings.json','.local/bootstrap.json','.local/db-password'];
async function check(id,name,fn){await fn();results.push({id,name,status:'PASS'});console.log('PASS '+id+' '+name);}
let baseline;const originalPort=runtime().port;let sentinel;
try {
 assert.equal(originalPort,7180,'This test expects the canonical presenter port 7180; do not change another selected port.');
 assert.ok(await portAvailable(7181),'Explicit test port 7181 is unavailable. No random alternative is chosen.');
 baseline=state();const keys=keyFiles.map(digest);
 await check('S10-I1','Operation overlap is rejected without stopping services',async()=>{const release=lockOperation('isolated-overlap-test');try{const r=await run('Stop-DriveMatch.ps1');assert.notEqual(r.code,0);assert.match(r.text,/operation.lock/);assert.ok(serviceRows().every(c=>c.State.Running));}finally{release();}});
 await check('S10-I2','Cold stop/start waits for readiness and preserves work, seeds and keys',async()=>{
  const seeds=()=>compose(['exec','-T','postgres','psql','-U','postgres','-d','drivematch','-At','-c','select row_to_json(x) from (select * from seed_installations order by tenant_id,code,version)x']).stdout.toString();const beforeSeeds=seeds();
  await command('Stop-DriveMatch.ps1');assert.ok(serviceRows().every(c=>!c.State.Running));await command('Start-DriveMatch.ps1',['-NoBrowser']);assert.deepEqual(state(),baseline);assert.equal(seeds(),beforeSeeds);assert.deepEqual(keyFiles.map(digest),keys);assert.equal((await fetch(runtime().origin)).status,200);
 });
 await check('S10-I3','Explicit alternative has one URL, authenticated session and matching CSRF origin',async()=>{
  await command('Start-DriveMatch.ps1',['-Port','7181','-NoBrowser']);assert.equal(runtime().origin,'http://localhost:7181');const endpoint=runtime().origin;
  assert.equal((await fetch(endpoint+'/api/v1/health')).status,200);assert.ok(fs.readFileSync('.local/DEMO_ACCESS.txt','utf8').includes('URL: '+endpoint));
  const cfg=JSON.parse(fs.readFileSync('.local/bootstrap.json','utf8')),body=JSON.stringify({username:'boundary',password:cfg.boundaryPassword});
  assert.equal((await fetch(endpoint+'/api/v1/session/login',{method:'POST',headers:{Origin:'http://localhost:7180','Content-Type':'application/json'},body})).status,403);
  const login=await fetch(endpoint+'/api/v1/session/login',{method:'POST',headers:{Origin:endpoint,'Content-Type':'application/json'},body});assert.equal(login.status,201);
  const cookies=login.headers.getSetCookie().map(s=>s.split(';')[0]),cookie=cookies.join('; '),csrf=cookies.find(s=>s.startsWith('dm_csrf=')).split('=')[1];assert.ok(login.headers.getSetCookie().some(s=>s.startsWith('dm_session=')&&s.includes('HttpOnly')&&s.includes('SameSite=Strict')));
  assert.equal((await fetch(endpoint+'/api/v1/session',{headers:{Cookie:cookie}})).status,200);
  assert.equal((await fetch(endpoint+'/api/v1/session/logout',{method:'POST',headers:{Origin:endpoint,Cookie:cookie,'Content-Type':'application/json','X-CSRF-Token':'wrong'},body:'{}'})).status,403);
  assert.equal((await fetch(endpoint+'/api/v1/session/logout',{method:'POST',headers:{Origin:endpoint,Cookie:cookie,'Content-Type':'application/json','X-CSRF-Token':csrf},body:'{}'})).status,201);
  await assert.rejects(()=>fetch('http://localhost:7180/',{signal:AbortSignal.timeout(3000)}));assert.deepEqual(state(),baseline);
 });
 await check('S10-I4','Real 7180 conflict leaves the listener, selected port and saved work intact',async()=>{
  sentinel=net.createServer();await new Promise((resolve,reject)=>{sentinel.once('error',reject);sentinel.listen(7180,'127.0.0.1',resolve);});
  try{const r=await run('Start-DriveMatch.ps1',['-Port','7180','-NoBrowser']);assert.notEqual(r.code,0);assert.match(r.text,/Port 7180 is occupied/);assert.ok(sentinel.listening);assert.equal(runtime().port,7181);assert.equal((await fetch(runtime().origin)).status,200);assert.deepEqual(state(),baseline);}finally{await new Promise(resolve=>sentinel.close(resolve));sentinel=null;}
  await command('Start-DriveMatch.ps1',['-Port','7180','-NoBrowser']);assert.equal(runtime().port,7180);assert.deepEqual(keyFiles.map(digest),keys);
 });
 await check('S10-I5','Diagnostics distinguish a stopped worker from API availability',async()=>{
  compose(['stop','worker']);try{assert.equal((await fetch(runtime().origin+'/api/v1/health')).status,200);const r=await run('Diagnostics-DriveMatch.ps1');assert.equal(r.code,1);const d=JSON.parse(r.text);assert.equal(d.status,'NOT_READY');assert.equal(d.checks.find(c=>c.name==='five running services').status,'FAIL');}finally{compose(['start','worker']);}
  const d=JSON.parse((await command('Diagnostics-DriveMatch.ps1')).text);assert.equal(d.status,'READY');assert.deepEqual(state(),baseline);
 });
}catch(e){results.push({id:'S10-INTEGRATION-FAILURE',status:'FAIL',reason:e.message});console.error(e.message);process.exitCode=1;}
finally{if(sentinel)await new Promise(r=>sentinel.close(r));if(runtime().port!==originalPort){const r=await run('Start-DriveMatch.ps1',['-Port',String(originalPort),'-NoBrowser']);if(r.code!==0){console.error('Explicit original-port recovery failed; run startup with -Port '+originalPort);process.exitCode=1;}}fs.writeFileSync('test-results/local-operations-results.json',JSON.stringify({at:new Date().toISOString(),origin:runtime().origin,results},null,2));}
