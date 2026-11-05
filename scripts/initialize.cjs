const fs=require('node:fs'),crypto=require('node:crypto'),path=require('node:path'),{execFileSync}=require('node:child_process');
const dir=path.join(__dirname,'../.local');fs.mkdirSync(dir,{recursive:true});
if(!fs.existsSync(path.join(dir,'settings.json'))){
 if(['bootstrap.json','db-password','DEMO_ACCESS.txt'].some(n=>fs.existsSync(path.join(dir,n))))throw Error('Incomplete private configuration. Restore existing settings; keys will not be regenerated.');
 const hex=n=>crypto.randomBytes(n).toString('hex');
 const cfg={dbPassword:hex(24),key:hex(32),adminPassword:hex(24),demoPassword:'Demo-'+hex(6),boundaryPassword:'Test-'+hex(6)};
 const write=(name,text)=>fs.writeFileSync(path.join(dir,name),text,{flag:'wx',mode:0o600});
 write('settings.json',JSON.stringify({dbPassword:cfg.dbPassword,key:cfg.key}));write('bootstrap.json',JSON.stringify(cfg));write('db-password',cfg.adminPassword);
 write('DEMO_ACCESS.txt',`DriveMatch LOCAL SYNTHETIC DEMO ONLY\nURL: http://localhost:7180\nUsername: riya\nPassword: ${cfg.demoPassword}\n\nIsolated boundary test account (not a second application):\nUsername: boundary\nPassword: ${cfg.boundaryPassword}\n\nNever use real identifiers. Keep this gitignored file local. Ordinary startup does not rotate credentials.\n`);
 console.log('Local keys and gitignored demo handover created.');
}else console.log('Existing local keys preserved.');
// On Windows, POSIX mode 0600 alone does not establish a private ACL.
const names=['settings.json','bootstrap.json','db-password','DEMO_ACCESS.txt'];
if(names.some(n=>!fs.existsSync(path.join(dir,n))))throw Error('Incomplete private configuration. Restore missing files without replacing keys.');
if(process.platform==='win32') {
 const identity=execFileSync('whoami',['/user','/fo','csv','/nh'],{encoding:'utf8',windowsHide:true});
 const sid=identity.match(/S-1-5-[0-9-]+/)?.[0];if(!sid)throw Error('Cannot resolve the local owner for private settings.');
 for(const name of names)execFileSync('icacls',[path.join(dir,name),'/inheritance:r','/grant:r',`*${sid}:F`,'*S-1-5-18:F','*S-1-5-32-544:F','/remove:g','*S-1-1-0','*S-1-5-11','*S-1-5-32-545'],{stdio:'pipe',windowsHide:true});
} else for(const name of names)fs.chmodSync(path.join(dir,name),0o600);
console.log('Private configuration permissions checked; existing key bytes preserved.');
