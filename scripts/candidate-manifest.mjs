import {runtime,environment} from './local-runtime.mjs';
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import {execFileSync,spawnSync} from 'node:child_process';
process.chdir(path.resolve(import.meta.dirname,'..'));
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
function walk(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(dir+'/'+e.name):[dir+'/'+e.name]);}
const files=[...walk('api/src'),...walk('shared'),...walk('web/app'),...walk('web/public'),...walk('migrations'),...walk('seeds').filter(f=>f.endsWith('.json')),'api/tsconfig.json','web/next.config.ts','web/postcss.config.mjs','package.json','package-lock.json','Dockerfile','compose.yaml'].filter(f=>fs.existsSync(f)).sort();
const hashes=Object.fromEntries(files.map(f=>[f,sha(fs.readFileSync(f))]));
const code="const fs=require('fs'),c=require('crypto'),paths=JSON.parse(fs.readFileSync(0,'utf8'));process.stdout.write(JSON.stringify(Object.fromEntries(paths.map(p=>[p,c.createHash('sha256').update(fs.readFileSync(p)).digest('hex')]))))";
for(const service of ['api','worker','web']){const r=spawnSync('docker',['compose','exec','-T',service,'node','-e',code],{input:JSON.stringify(files),encoding:'utf8',windowsHide:true,env:environment()});if(r.status!==0)throw Error('Cannot fingerprint '+service);if(JSON.stringify(JSON.parse(r.stdout))!==JSON.stringify(hashes))throw Error('Runtime/source mismatch: '+service);}
const docker=args=>execFileSync('docker',args,{encoding:'utf8',windowsHide:true,env:environment()}).trim();
const images=JSON.parse(docker(['image','inspect','drivematch-local:phase1','drivematch-web:phase1','--format','{{json .Id}}'] ).split('\n').map(x=>x.trim()).reduce((a,b,i)=>a+(i?',':'')+b,'[')+']');
const gitHead=spawnSync('git',['rev-parse','HEAD'],{encoding:'utf8',windowsHide:true,env:environment()});
const gitFiles=spawnSync('git',['ls-files'],{encoding:'utf8',windowsHide:true,env:environment()});
const tracked=new Set((gitFiles.stdout||'').trim().split(/\r?\n/));
const manifest={at:new Date().toISOString(),workspace:process.cwd(),origin:runtime().origin,mode:'DEMO/LOCAL_SIMULATOR',sourceSha256:sha(JSON.stringify(hashes)),sourceHashes:hashes,runningImages:{apiWorker:images[0],web:images[1]},runtimeSourcesMatch:true,migrations:docker(['compose','exec','-T','postgres','psql','-U','postgres','-d','drivematch','-At','-c','SELECT name||\':\'||sha256 FROM schema_migrations ORDER BY name']).split('\n'),node:process.version,os:process.platform,gitCommit:gitHead.status===0?gitHead.stdout.trim():null,sourceFullyTracked:files.every(f=>tracked.has(f)),gitScopeNote:'Git HEAD may cover only part of this checkout. The source hashes and runtime match identify the tested candidate.',dataset:'PHASE1/v1'};
fs.writeFileSync('test-results/candidate-manifest.json',JSON.stringify(manifest,null,2));console.log('Candidate source/runtime match: '+manifest.sourceSha256);

