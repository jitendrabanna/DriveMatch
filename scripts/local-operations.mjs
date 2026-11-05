import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {root,runtime,validPort,savePort,environment,docker,compose,projectContainers,validateCompose,assertPort,assertLocalDocker,lockOperation,waitFor,serviceRows} from './local-runtime.mjs';
const scannerProbe="import {clamd,scannerVersion} from './dist/documents.js'; try {scannerVersion(await clamd('VERSION'));process.exit(0)} catch {process.exit(1)}";
export async function startStages(io) {
 // No API/worker starts after a failed prerequisite, and no premature browser opening.
 await io.dependencies();await io.database();await io.bootstrap();await io.scanner();await io.services();await io.http();
}
async function httpReady(origin) {
 try {const h=await fetch(origin+'/api/v1/health',{signal:AbortSignal.timeout(5000),redirect:'error'});if(!h.ok||(await h.json()).status!=='ready')return false;const w=await fetch(origin+'/',{signal:AbortSignal.timeout(5000),redirect:'error'});return w.ok&&(await w.text()).includes('DriveMatch');}catch{return false;}
}
async function engine(){assertLocalDocker();await waitFor('Docker Desktop',()=>docker(['info','--format','{{.ServerVersion}}'],undefined,true).status===0,{intervalMs:5000});}
export async function start({port,build=false}={}) {
 const release=lockOperation('start');
 try {
  const selected=port===undefined?runtime().port:validPort(port);
  await engine();const existing=projectContainers();await assertPort(selected,existing);validateCompose(selected);
  const volumes=docker(['volume','ls','--filter','label=com.docker.compose.project=drivematch','--format','{{.Name}}']).stdout.toString().trim();
  if(!fs.existsSync(path.join(root,'.local','settings.json'))&&(existing.length||volumes))throw Error('Existing DriveMatch containers or volumes were found without their private settings. Recover the original keys; startup will not generate replacements.');
  const init=spawnSync(process.execPath,['scripts/initialize.cjs'],{cwd:root,env:environment(selected),stdio:'pipe',windowsHide:true});
  if(init.status!==0)throw Error('Private initialization failed. Recover the existing private configuration; do not regenerate its keys.');
  if(build||docker(['image','inspect','drivematch-local:phase1'],undefined,true).status!==0||docker(['image','inspect','drivematch-web:phase1'],undefined,true).status!==0){console.log('Building the two DriveMatch application images…');compose(['build','api','web'],undefined,false,selected);}
  const imageMigrations=JSON.parse(compose(['run','--rm','--no-deps','api','node','-e',"const fs=require('fs'),c=require('crypto');console.log(JSON.stringify(fs.readdirSync('migrations').filter(n=>n.endsWith('.sql')).sort().map(n=>n+':'+c.createHash('sha256').update(fs.readFileSync('migrations/'+n)).digest('hex'))))"],undefined,false,selected).stdout.toString());
  const localMigrations=fs.readdirSync(path.join(root,'migrations')).filter(n=>n.endsWith('.sql')).sort().map(n=>n+':'+createHash('sha256').update(fs.readFileSync(path.join(root,'migrations',n))).digest('hex'));
  if(JSON.stringify(imageMigrations)!==JSON.stringify(localMigrations))throw Error('The application image contains different migrations. Review the source then run Start-DriveMatch.ps1 -Build. No migration or saved work was changed.');
  compose(['stop','web','api','worker']);savePort(selected);
  await startStages({
   dependencies:()=>{console.log('Starting internal database and scanner…');compose(['up','-d','postgres','scanner']);},
   database:()=>waitFor('PostgreSQL application database',()=>compose(['exec','-T','postgres','psql','-U','postgres','-d','drivematch','-At','-v','ON_ERROR_STOP=1','-c','select 1'],undefined,true).status===0),
   bootstrap:()=>{console.log('Checking migrations and applying only idempotent versioned seeds…');try{compose(['run','--rm','--no-deps','-v',path.join(root,'.local','bootstrap.json')+':/run/bootstrap.json:ro','api','node','dist/bootstrap.js']);}catch{throw Error('Migration or seed validation failed. Application writers remain stopped. Run diagnostics and review the migration/seed checksums; never replace applied migrations or reset saved work.');}},
   scanner:()=>waitFor('Scanner and fresh definitions',()=>compose(['run','--rm','--no-deps','api','node','--input-type=module','-e',scannerProbe],undefined,true).status===0,{intervalMs:5000}),
   services:async()=>{compose(['up','-d','api','worker','web']);await waitFor('All five services',()=>{const rows=serviceRows();return rows.length===5&&rows.every(c=>c.State.Running&&!c.State.Restarting&&c.State.Status==='running');});},
   http:()=>waitFor('Canonical API and web page',()=>httpReady(runtime().origin))
  });
  console.log(`DriveMatch is ready at ${runtime().origin}. Demo access: .local/DEMO_ACCESS.txt. No saved work was reset.`);return runtime();
 }finally{release();}
}
export async function stop(){const release=lockOperation('stop');try{await engine();projectContainers();compose(['stop']);console.log('DriveMatch stopped. Database, documents, keys, snapshots and completed deliveries are preserved.');}finally{release();}}
export async function diagnostics() {
 const result={at:new Date().toISOString(),origin:runtime().origin,mode:'DEMO/LOCAL_SIMULATOR',checks:[]};
 const check=async(name,fn)=>{try{const detail=await fn();result.checks.push({name,status:'PASS',...(detail?{detail}:{})});}catch(e){result.checks.push({name,status:'FAIL',reason:e.message});}};
 await check('local Docker engine',()=>{assertLocalDocker();docker(['info','--format','{{.ServerVersion}}']);});
 if(result.checks[0].status==='PASS') {
  await check('checkout ownership and explicit port',async()=>{const rows=projectContainers();await assertPort(runtime().port,rows);return rows.map(c=>({service:c.Config.Labels['com.docker.compose.service'],state:c.State.Status}));});
  await check('private network and canonical configuration',()=>{validateCompose();});
  await check('five running services',()=>{const rows=serviceRows();if(rows.length!==5||rows.some(c=>!c.State.Running||c.State.Restarting))throw Error('One or more DriveMatch services are stopped or restarting.');});
  await check('PostgreSQL',()=>{compose(['exec','-T','postgres','pg_isready','-U','postgres','-d','drivematch']);});
  await check('migration checksum ledger',()=>{const rows=compose(['exec','-T','postgres','psql','-U','postgres','-d','drivematch','-At','-c',"select name||':'||sha256 from schema_migrations order by name"]).stdout.toString().trim().split('\n');const expected=fs.readdirSync(path.join(root,'migrations')).filter(n=>n.endsWith('.sql')).sort().map(n=>n+':'+createHash('sha256').update(fs.readFileSync(path.join(root,'migrations',n))).digest('hex'));if(JSON.stringify(rows)!==JSON.stringify(expected))throw Error('Migration ledger differs from this checkout. Use the reviewed matching build; never replace applied migrations.');return {count:rows.length};});
  await check('scanner and fresh definitions',()=>{compose(['exec','-T','api','node','--input-type=module','-e',scannerProbe]);});
  await check('canonical API and web page',async()=>{if(!await httpReady(runtime().origin))throw Error('The canonical API or frontend is not ready.');});
 }
 result.status=result.checks.every(c=>c.status==='PASS')?'READY':'NOT_READY';console.log(JSON.stringify(result,null,2));return result;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href) {
 try {const [command,...args]=process.argv.slice(2);
  if(command==='start'){if(args.some((a,i)=>!['--build','--port'].includes(a)&&args[i-1]!=='--port'))throw Error('Unknown startup option.');const i=args.indexOf('--port');await start({build:args.includes('--build'),port:i<0?undefined:args[i+1]??'invalid'});}
  else if(command==='stop')await stop();else if(command==='diagnostics'){if((await diagnostics()).status!=='READY')process.exitCode=1;}else if(command==='origin')console.log(runtime().origin);else throw Error('Use start, stop, diagnostics or origin.');
 }catch(e){console.error(e.message);process.exitCode=1;}
}
