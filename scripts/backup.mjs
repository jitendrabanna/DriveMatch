import fs from 'node:fs';import path from 'node:path';
import {root,runtime,compose,projectContainers,validateCompose,assertLocalDocker,lockOperation} from './local-runtime.mjs';
import {sha,readKey,seal} from './backup-format.mjs';
import {recoveryQuery} from './recovery-state.mjs';
process.chdir(root);
const release=lockOperation('backup');let resume=[];let complete=false;
try {
 assertLocalDocker();const config=validateCompose(),rows=projectContainers();
 if(rows.some(c=>c.State.Running&&c.Config.Labels['com.docker.compose.oneoff']==='True'))throw Error('An independent DriveMatch command is still running. Finish it before backup.');
 if(!rows.some(c=>c.Config.Labels['com.docker.compose.service']==='postgres'&&c.State.Running))throw Error('Start the existing DriveMatch database before backup. No services were changed.');
 const key=readKey(fs.readFileSync('.local/settings.json','utf8'));
 resume=rows.filter(c=>c.State.Running&&['api','worker','web'].includes(c.Config.Labels['com.docker.compose.service'])).map(c=>c.Config.Labels['com.docker.compose.service']);
 compose(['stop','web','api','worker']);
 const dir=path.join(root,'.local','backups',new Date().toISOString().replace(/[:.]/g,'-'));fs.mkdirSync(dir,{recursive:true});
 const sql=q=>compose(['exec','-T','postgres','psql','-U','postgres','-d','drivematch','-At','-v','ON_ERROR_STOP=1','-c',q]).stdout.toString().trim();
 const inventory=Buffer.from(JSON.stringify(JSON.parse(sql(recoveryQuery))));
 const dump=compose(['exec','-T','postgres','pg_dump','-Fc','--no-owner','-U','postgres','drivematch']).stdout;
 const objects=compose(['run','--rm','--no-deps','api','tar','-cf','-','-C','/app/storage','.']).stdout;
 for(const [name,bytes] of [['database',dump],['objects',objects],['inventory',inventory]])fs.writeFileSync(path.join(dir,name+'.aes'),seal(bytes,key),{flag:'wx',mode:0o600});
 const manifest={format:'DMB1',metadataVersion:2,createdAt:new Date().toISOString(),origin:runtime().origin,databaseSha256:sha(dump),objectsTarSha256:sha(objects),inventorySha256:sha(inventory),databaseBytes:dump.length,objectArchiveBytes:objects.length,postgresVersion:sql('show server_version'),postgresImage:config.services.postgres.image,applicationImages:rows.filter(c=>['api','worker','web'].includes(c.Config.Labels['com.docker.compose.service'])).map(c=>({service:c.Config.Labels['com.docker.compose.service'],image:c.Image})),consistency:'API, web and worker stopped during database, object and recovery-state capture',keyLocation:'Separate .local/settings.json; never included in backup',recovery:'Verify in an isolated network-disabled project. Workers never resume in the verifier.'};
 fs.writeFileSync(path.join(dir,'manifest.json'),JSON.stringify(manifest,null,2),{flag:'wx',mode:0o600});complete=true;
 console.log('Encrypted database and object backup: '+dir);
} catch(e){console.error(e.message);process.exitCode=1;}
finally {
 try {if(resume.length)compose(['start',...resume]);if(!complete)console.error('No complete new backup was declared. Previously running services were restored where possible.');}
 catch{console.error('Backup service-state recovery failed. Run diagnostics and explicitly start DriveMatch; no data was reset.');process.exitCode=1;}
 finally{release();}
}
