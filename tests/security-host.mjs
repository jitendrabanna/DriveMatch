import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash,randomUUID} from 'node:crypto';
import {execFileSync} from 'node:child_process';
const run=(exe,args)=>execFileSync(exe,args,{encoding:'utf8',windowsHide:true,stdio:['pipe','pipe','pipe']});
const files=['settings.json','bootstrap.json','db-password','DEMO_ACCESS.txt'].map(f=>'.local/'+f),digest=p=>createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const results=[];
async function check(id,name,fn){await fn();results.push({id,name,status:'PASS'});console.log('PASS '+id+' '+name);}
try {
 await check('S9-H1','Initializer preserves all key/credential bytes and private Windows ACLs',()=>{
  const before=files.map(digest);run(process.execPath,['scripts/initialize.cjs']);assert.deepEqual(files.map(digest),before);
  const sid=run('whoami',['/user','/fo','csv','/nh']).match(/S-1-5-[0-9-]+/)[0];
  const script="$names=@('settings.json','bootstrap.json','db-password','DEMO_ACCESS.txt'); foreach($name in $names){$acl=[System.IO.File]::GetAccessControl([System.IO.Path]::GetFullPath('.local/'+$name)); [pscustomobject]@{name=$name;protected=$acl.AreAccessRulesProtected;rules=@($acl.GetAccessRules($true,$true,[System.Security.Principal.SecurityIdentifier]) | ForEach-Object {[pscustomobject]@{sid=$_.IdentityReference.Translate([System.Security.Principal.SecurityIdentifier]).Value;inherited=$_.IsInherited;type=$_.AccessControlType.ToString()}})}} | ConvertTo-Json -Depth 4";
  // PowerShell requires an explicit array around the foreach pipeline result.
  const safeScript=script.replace('foreach($name in $names){','@(foreach($name in $names){').replace('}} | ConvertTo-Json','}}) | ConvertTo-Json');
  const acl=JSON.parse(run('powershell',['-NoProfile','-Command',safeScript]));
  assert.equal(acl.length,4);for(const file of acl){assert.equal(file.protected,true);assert.equal(file.rules.length,3);for(const r of file.rules){assert.equal(r.inherited,false);if(r.type==='Allow')assert.ok([sid,'S-1-5-18','S-1-5-32-544'].includes(r.sid),'Unexpected settings ACL principal');}}
 });
 await check('S9-H2','Source control and built images exclude private settings/credentials',()=>{
  for(const file of [...files,'.env','.env.sandbox','private.key'])assert.equal(run('git',['check-ignore',file]).trim().replaceAll('\\','/'),file);
  const tracked=run('git',['ls-files']).split(/\r?\n/);assert.ok(!tracked.some(p=>p.startsWith('.local/')||/^\.env/.test(p)));
  for(const service of ['api','worker','web'])run('docker',['compose','exec','-T',service,'node','-e',"const fs=require('fs'); if(fs.existsSync('/app/.local') || fs.existsSync('/app/.env') || fs.existsSync('/app/.git'))process.exit(1)"]);
 });
 await check('S9-H3','Canary request data absent from actual application/worker logs',async()=>{
  const canary='test-secret-'+randomUUID(),since=new Date(Date.now()-2000).toISOString();
  const response=await fetch('http://localhost:7180/api/v1/session/login',{method:'POST',headers:{Origin:'http://localhost:7180','Content-Type':'application/json'},body:JSON.stringify({username:canary,password:canary,otp:canary,documentUrl:canary})});assert.equal(response.status,401);const body=await response.text();assert.ok(!body.includes(canary));
  const malformed=await fetch('http://localhost:7180/api/v1/session/login',{method:'POST',headers:{Origin:'http://localhost:7180','Content-Type':'application/json'},body:'{"password":"'+canary});assert.equal(malformed.status,400);assert.ok(!(await malformed.text()).includes(canary));
  const log=run('docker',['compose','logs','--no-color','--since',since,'api','worker','web']);assert.ok(!log.includes(canary));
 });
 await check('S9-H4','Every protected REST method/path rejects an anonymous request',async()=>{
  const routes=JSON.parse(fs.readFileSync('tests/contracts/phase1-routes.json','utf8'));
  const publicRoutes=new Set(['GET /api/v1/health','POST /api/v1/session','POST /api/v1/session/login']);
  let checked=0;
  for(const route of routes.filter(r=>!publicRoutes.has(r))){
   const [method,path]=route.split(' '),url=path.replaceAll('{id}',randomUUID()).replace('{action}','profile-consent');
   const binary=method==='PUT'&&url.startsWith('/api/v1/uploads/');
   const response=await fetch('http://localhost:7180'+url,{method,headers:{Origin:'http://localhost:7180','Content-Type':binary?'application/octet-stream':'application/json'},body:method==='GET'?undefined:binary?Buffer.from('harmless'):JSON.stringify({})});
   assert.equal(response.status,401,route+' must require a server session');checked++;
  }
  assert.equal(checked,43);
 });
} catch(e){console.error(e.message);results.push({id:'HOST_FAILURE',status:'FAIL',error:e.message});process.exitCode=1;}
finally{fs.writeFileSync('test-results/security-host-results.json',JSON.stringify({at:new Date().toISOString(),results},null,2));}


