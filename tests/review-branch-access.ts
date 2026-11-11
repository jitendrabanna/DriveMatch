import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {client as c} from './integration.js';
import {setup,get} from './review-gates-helper.js';
const root=process.env.DM_TEST_EVIDENCE_DIR||'test-results/review-acceptance-20261111/access';mkdirSync(root,{recursive:true});
try{
 const before=await setup(false),token=c.cookie.match(/dm_session=([^;]+)/)?.[1];assert.ok(token);
 const adminPassword=JSON.parse(readFileSync('.local/bootstrap.json','utf8')).adminPassword;
 const output=execFileSync('docker',['compose','exec','-T','api','node','--input-type=module','-e',readFileSync('tests/review-branch-access.mjs','utf8')],{input:JSON.stringify({application:before.app.id,token,csrf:c.csrf,adminPassword}),encoding:'utf8',windowsHide:true});
 const evidence=JSON.parse(output);assert.equal(evidence.results.length,2);const after=await get(before.app.id);
 assert.deepEqual(after.app,before.app);assert.equal(after.snapshot,null);assert.deepEqual(after.deliveries,[]);
 evidence.unchangedApplication=before.app.id;writeFileSync(root+'/results.json',JSON.stringify(evidence,null,2));console.log('PASS RA-ACCESS-01 same-tenant branch and forged branch denial');console.log('PASS RA-ACCESS-02 inactive staff denial; purchase unchanged');
}catch(e){console.error('Review branch acceptance failed: '+(e as Error).message);process.exitCode=1;}finally{await c.request('/session/logout',{}).catch(()=>{});}
