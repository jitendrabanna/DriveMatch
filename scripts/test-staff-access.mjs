import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {root,runtime,compose,projectContainers,validateCompose} from './local-runtime.mjs';
process.chdir(root);
try {
 const containers=projectContainers();validateCompose();
 if(!['api','postgres'].every(s=>containers.some(c=>c.Config.Labels['com.docker.compose.service']===s && c.State.Running)))throw Error('Start DriveMatch first using Start-DriveMatch.ps1.');
 const folder=path.join(root,'test-results','staff-access-'+new Date().toISOString().replace(/[:.]/g,'-'));
 fs.mkdirSync(folder,{recursive:true});
 const result=compose(['run','--rm','--no-deps','-T','-v',path.join(root,'.local/bootstrap.json')+':/run/bootstrap.json:ro','-v',folder+':/evidence','-v',path.join(root,'tests/staff-access.mjs')+':/app/tests/staff-access.mjs:ro','api','node','tests/staff-access.mjs'],undefined,true);
 process.stdout.write(result.stdout);process.stderr.write(result.stderr);
 fs.writeFileSync(path.join(folder,'run.json'),JSON.stringify({at:new Date().toISOString(),origin:runtime().origin,command:'Test-DriveMatch-StaffAccess.ps1',exitCode:result.status,testSha256:createHash('sha256').update(fs.readFileSync('tests/staff-access.mjs')).digest('hex'),images:containers.filter(c=>['api','postgres'].includes(c.Config.Labels['com.docker.compose.service'])).map(c=>({service:c.Config.Labels['com.docker.compose.service'],image:c.Image}))},null,2));
 console.log('Evidence: '+folder);process.exitCode=result.status;
}catch(e){console.error(e.message);process.exitCode=1;}
