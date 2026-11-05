import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {root,compose,docker,environment,lockOperation,serviceRows} from '../scripts/local-runtime.mjs';
import {recoveryQuery} from '../scripts/recovery-state.mjs';
process.chdir(root);
const results=[];
const run=(script,...args)=>spawnSync(process.execPath,[script,...args],{cwd:root,env:environment(),encoding:'utf8',windowsHide:true,maxBuffer:4*1024*1024});
const state=()=>JSON.parse(compose(['exec','-T','postgres','psql','-U','postgres','-d','drivematch','-At','-v','ON_ERROR_STOP=1','-c',recoveryQuery]).stdout.toString());
const restoreProjects=()=>docker(['ps','-aq','--filter','label=drivematch.test=isolated-restore']).stdout.toString().trim();
const check=(id,name,fn)=>{fn();results.push({id,name,status:'PASS'});console.log('PASS '+id+' '+name);};
let backupDirectory;
const before=state(),original=serviceRows().filter(c=>c.State.Running).map(c=>c.Config.Labels['com.docker.compose.service']).sort();
try {
 assert.deepEqual(original,['api','postgres','scanner','web','worker']);
 check('S10-B1','An overlapping backup is refused without changing service state',()=>{
  const release=lockOperation('backup-negative-test');try{const r=run('scripts/backup.mjs');assert.notEqual(r.status,0);assert.match(r.stderr,/operation.lock/);assert.deepEqual(state(),before);}finally{release();}
 });
 check('S10-B2','Backup preserves an intentionally stopped worker and all business evidence',()=>{
  compose(['stop','worker']);
  try{const r=run('scripts/backup.mjs');assert.equal(r.status,0,r.stderr);backupDirectory=r.stdout.match(/Encrypted database and object backup: (.+)/)?.[1]?.trim();assert.ok(backupDirectory);
   const rows=serviceRows();assert.equal(rows.find(c=>c.Config.Labels['com.docker.compose.service']==='worker').State.Running,false);assert.ok(rows.filter(c=>c.Config.Labels['com.docker.compose.service']!=='worker').every(c=>c.State.Running));
   assert.deepEqual(state(),before);const manifest=JSON.parse(fs.readFileSync(path.join(backupDirectory,'manifest.json')));assert.equal(manifest.metadataVersion,2);assert.ok(manifest.inventorySha256);assert.deepEqual(fs.readdirSync(backupDirectory).sort(),['database.aes','inventory.aes','manifest.json','objects.aes']);
  }finally{compose(['start','worker']);}
 });
 const scratch=fs.mkdtempSync(path.join(root,'.local','backup-negative-'));
 check('S10-B3','Corrupted encrypted copy is rejected before any restore container is created',()=>{
  const dir=path.join(scratch,'corrupt');fs.mkdirSync(dir);fs.copyFileSync(path.join(backupDirectory,'manifest.json'),path.join(dir,'manifest.json'));
  const bytes=fs.readFileSync(path.join(backupDirectory,'database.aes'));bytes[bytes.length-1]^=1;fs.writeFileSync(path.join(dir,'database.aes'),bytes);
  const projects=restoreProjects(),r=run('scripts/verify-restore.mjs',dir);assert.notEqual(r.status,0);assert.match(r.stderr,/Backup authentication failed/);assert.equal(restoreProjects(),projects);assert.deepEqual(state(),before);
 });
 check('S10-B4','Incomplete encrypted backup is rejected without resuming restored workers',()=>{
  const dir=path.join(scratch,'incomplete');fs.mkdirSync(dir);for(const name of ['manifest.json','database.aes'])fs.copyFileSync(path.join(backupDirectory,name),path.join(dir,name));
  const projects=restoreProjects(),r=run('scripts/verify-restore.mjs',dir);assert.notEqual(r.status,0);assert.match(r.stderr,/objects.aes/);assert.equal(restoreProjects(),projects);assert.deepEqual(state(),before);
 });
}catch(e){results.push({id:'S10-BACKUP-FAILURE',status:'FAIL',reason:e.message});console.error(e.message);process.exitCode=1;}
finally{if(original.includes('worker'))compose(['start','worker']);fs.writeFileSync('test-results/backup-operations-results.json',JSON.stringify({at:new Date().toISOString(),backupDirectory,results},null,2));}
