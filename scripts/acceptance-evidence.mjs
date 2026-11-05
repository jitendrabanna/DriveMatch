import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import {pathToFileURL} from 'node:url';
const root=path.resolve(import.meta.dirname,'..');
export const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
export const read=p=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8').replace(/^\uFEFF/,''));
export function testInputs(){const walk=p=>fs.readdirSync(path.join(root,p),{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(p+'/'+e.name):[p+'/'+e.name]);return Object.fromEntries([...walk('tests'),...walk('scripts'),'playwright.config.ts'].sort().map(p=>[p,sha(fs.readFileSync(path.join(root,p)))]));}
export function validateRun(plan,commands,run,candidate,inputs){
 if(!run?.runId||candidate.sourceSha256!==run.candidateSourceSha256||JSON.stringify(inputs)!==JSON.stringify(run.testInputs))throw Error('Candidate or test inputs changed; rerun affected acceptance before writing completion.');
 if(commands.length!==plan.length)throw Error('Acceptance stages are missing or unexpected.');
 for(let i=0;i<plan.length;i++){const c=commands[i];if(c.name!==plan[i].name||c.runId!==run.runId||c.exitCode!==0||c.status!=='PASS'||!Number.isFinite(Date.parse(c.startedAt))||!Number.isFinite(Date.parse(c.completedAt))||Date.parse(c.startedAt)<Date.parse(run.startedAt)||Date.parse(c.completedAt)<Date.parse(c.startedAt))throw Error('Unfinished, failed or stale acceptance stage: '+plan[i].name);}
}
export function validateEvidence(evidence,command,file){
 const at=evidence.stats?.startTime||evidence.at;
 // Stage start and JSON date have millisecond precision; allow only formatting precision, not previous runs.
 if(!Number.isFinite(Date.parse(at))||Date.parse(at)<Date.parse(command.startedAt)-1000||Date.parse(at)>Date.parse(command.completedAt)+1000)throw Error('Stale evidence: '+file);
 const rows=evidence.results||evidence.evidence;
 if(rows&&(!rows.length||rows.some(r=>r.status!=='PASS')))throw Error('Failed, unknown or empty evidence: '+file);
 if(evidence.status&&evidence.status!=='PASS')throw Error('Failed evidence: '+file);
 if(evidence.stats&&(evidence.stats.unexpected||evidence.stats.flaky||evidence.errors?.length))throw Error('Browser failure or flaky result: '+file);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){
 if(process.argv[2]!=='begin')throw Error('Use begin after recording the runtime candidate.');
 const candidate=read('test-results/candidate-manifest.json');
 const run={runId:crypto.randomUUID(),startedAt:new Date().toISOString(),candidateSourceSha256:candidate.sourceSha256,testInputs:testInputs()};
 fs.writeFileSync(path.join(root,'test-results/acceptance-run.json'),JSON.stringify(run,null,2));fs.writeFileSync(path.join(root,'test-results/command-results.json'),'[]');console.log('Acceptance evidence initialized; no earlier pass is counted as current.');
}
