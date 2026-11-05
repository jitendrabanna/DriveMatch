import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import {spawnSync} from 'node:child_process';

export const root=path.resolve(import.meta.dirname,'..');
export function validPort(value) {
 const port=Number(value);
 if(!/^\d+$/.test(String(value))||!Number.isInteger(port)||port<1024||port>65535)throw Error('Choose one explicit local port from 1024 to 65535.');
 return port;
}
export function runtime() {
 const file=path.join(root,'.env');let port=7180;
 if(fs.existsSync(file)) {
  const lines=fs.readFileSync(file,'utf8').split(/\r?\n/).map(s=>s.trim()).filter(s=>s&&!s.startsWith('#'));
  if(lines.length!==1||!/^DRIVEMATCH_PORT=\d+$/.test(lines[0]))throw Error('The local .env is not a DriveMatch port-only configuration. Review it without overwriting its contents.');
  port=validPort(lines[0].split('=')[1]);
 }
 return {port,origin:`http://localhost:${port}`};
}
export function savePort(port) {
 runtime();port=validPort(port);
 const target=path.join(root,'.env'),temp=target+'.next';
 fs.writeFileSync(temp,`# DriveMatch local port. Change explicitly using Start-DriveMatch.ps1 -Port.\nDRIVEMATCH_PORT=${port}\n`,{mode:0o600,flag:'wx'});
 fs.renameSync(temp,target);
 const access=path.join(root,'.local','DEMO_ACCESS.txt');
 if(fs.existsSync(access))fs.writeFileSync(access,fs.readFileSync(access,'utf8').replace(/^URL: .*$/m,`URL: http://localhost:${port}`));
}
export function environment(port=runtime().port) {
 const env={...process.env,DRIVEMATCH_PORT:String(validPort(port))};
 // A calling shell must not redirect project-owned operations to another stack.
 for(const key of ['COMPOSE_FILE','COMPOSE_PROJECT_NAME','COMPOSE_PROFILES','COMPOSE_ENV_FILES'])delete env[key];
 return env;
}
export function docker(args,input,allow=false,port=runtime().port) {
 const r=spawnSync('docker',args,{cwd:root,env:environment(port),input,encoding:undefined,maxBuffer:256*1024*1024,windowsHide:true});
 if((r.status!==0||r.error)&&!allow)throw Error(`DriveMatch Docker ${args[0]} failed. Existing data was preserved; run Diagnostics-DriveMatch.ps1.`);
 return {status:r.status??1,stdout:r.stdout||Buffer.alloc(0),stderr:r.stderr||Buffer.alloc(0)};
}
export function compose(args,input,allow=false,port=runtime().port) {
 return docker(['compose','--project-directory',root,'-p','drivematch','-f',path.join(root,'compose.yaml'),...args],input,allow,port);
}
export function projectContainers() {
 const ids=docker(['ps','-aq','--filter','label=com.docker.compose.project=drivematch']).stdout.toString().trim().split(/\s+/).filter(Boolean);
 if(!ids.length)return [];
 const rows=JSON.parse(docker(['inspect',...ids]).stdout.toString());
 for(const row of rows) {
  const labels=row.Config.Labels||{},dir=labels['com.docker.compose.project.working_dir'];
  if(!dir||path.resolve(dir).toLowerCase()!==root.toLowerCase()||!['web','api','worker','postgres','scanner'].includes(labels['com.docker.compose.service']))throw Error('A container named for drivematch belongs to another checkout or an unknown service. Nothing was stopped.');
 }
 return rows;
}
export function validateCompose(port=runtime().port) {
 const c=JSON.parse(compose(['config','--format','json'],undefined,false,port).stdout.toString());
 return validateConfiguration(c,port);
}
export function validateConfiguration(c,port) {
 if(JSON.stringify(Object.keys(c.services).sort())!==JSON.stringify(['api','postgres','scanner','web','worker']))throw Error('Expected only the five DriveMatch services.');
 for(const [name,s] of Object.entries(c.services)) {
  const ports=s.ports||[];
  if(name==='web') {
   if(ports.length!==1||ports[0].host_ip!=='127.0.0.1'||Number(ports[0].published)!==port||Number(ports[0].target)!==3000)throw Error('Web must publish only the explicit loopback port.');
  } else if(ports.length)throw Error('Database, API, worker and scanner must not publish host ports.');
  if(['api','worker'].includes(name)&& (s.environment.DM_MODE!=='DEMO'||s.environment.BUSINESS_PROVIDER!=='LOCAL_SIMULATOR'||s.environment.CANONICAL_ORIGIN!==`http://localhost:${port}`||Object.keys(s.networks).join(',')!=='private'))throw Error('Unsafe application environment or network configuration.');
 }
 if(c.networks.private.internal!==true)throw Error('Private application network is required.');
 return c;
}
export function assertLocalDocker() {
 const override=process.env.DOCKER_HOST;
 if(override&&!/^(npipe|unix):/.test(override))throw Error('DriveMatch local operations refuse a remote Docker host.');
 const context=JSON.parse(docker(['context','inspect']).stdout.toString())[0];
 if(!override&&!/^(npipe|unix):/.test(context?.Endpoints?.docker?.Host||''))throw Error('Select a local Docker Desktop context before operating DriveMatch.');
}
export async function portAvailable(port,host='127.0.0.1') {
 return new Promise((resolve,reject)=>{const s=net.createServer();s.once('error',e=>{if(e.code==='EADDRINUSE')resolve(false);else if(host==='::1'&&['EAFNOSUPPORT','EADDRNOTAVAIL'].includes(e.code))resolve(true);else reject(Error('Cannot safely check local port ownership.'));});s.listen({port,host,exclusive:true},()=>s.close(()=>resolve(true)));});
}
export async function assertPort(port,containers=projectContainers()) {
 const owned=containers.some(c=>c.State.Running&&c.Config.Labels['com.docker.compose.service']==='web'&&(c.NetworkSettings.Ports?.['3000/tcp']||[]).some(p=>p.HostIp==='127.0.0.1'&&Number(p.HostPort)===port));
 if((!await portAvailable(port)&&!owned)||!await portAvailable(port,'::1'))throw Error(`Port ${port} is occupied by another listener. Nothing was killed or moved. Resolve the conflict, or explicitly run Start-DriveMatch.ps1 -Port <free-port>.`);
}
export function lockOperation(name) {
 const dir=path.join(root,'.local','operation.lock');fs.mkdirSync(path.dirname(dir),{recursive:true});
 try{fs.mkdirSync(dir);}catch{throw Error('Another DriveMatch operation holds .local/operation.lock. Do not overlap startup, stop or backup. If interrupted, inspect owner.json and follow the recovery guide.');}
 fs.writeFileSync(path.join(dir,'owner.json'),JSON.stringify({pid:process.pid,operation:name,startedAt:new Date().toISOString()}),{mode:0o600});
 return ()=>{fs.unlinkSync(path.join(dir,'owner.json'));fs.rmdirSync(dir);};
}
export async function waitFor(label,probe,{timeoutMs=180000,intervalMs=2000}={}) {
 const deadline=Date.now()+timeoutMs;
 while(true){if(await probe())return;if(Date.now()>=deadline)throw Error(`${label} did not become ready. Saved work is preserved; run Diagnostics-DriveMatch.ps1.`);await new Promise(r=>setTimeout(r,intervalMs));}
}
export function serviceRows() {return projectContainers().filter(c=>c.Config.Labels['com.docker.compose.oneoff']!=='True');}
