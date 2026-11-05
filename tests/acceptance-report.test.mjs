import {test} from 'node:test';import assert from 'node:assert/strict';
import {validateRun,validateEvidence} from '../scripts/acceptance-evidence.mjs';
const plan=[{name:'one'},{name:'two'}],inputs={'tests/example':'hash'},run={runId:'isolated',startedAt:'2026-10-23T00:00:00Z',candidateSourceSha256:'abc',testInputs:inputs},candidate={sourceSha256:'abc'};
const commands=plan.map(p=>({...p,runId:run.runId,startedAt:'2026-10-23T00:00:01Z',completedAt:'2026-10-23T00:00:02Z',exitCode:0,status:'PASS'}));
test('S11-R1 complete current stages pass without a fixed historical stage count',()=>{validateRun(plan,commands,run,candidate,inputs);});
test('S11-R2 missing, failed, reordered and stale stages cannot manufacture completion',()=>{
 for(const c of [commands.slice(1),[...commands].reverse(),commands.map((c,i)=>({...c,exitCode:i===1?1:0})),commands.map(c=>({...c,runId:'previous'}))])assert.throws(()=>validateRun(plan,c,run,candidate,inputs));
 assert.throws(()=>validateRun(plan,commands,run,{sourceSha256:'changed'},inputs));assert.throws(()=>validateRun(plan,commands,run,candidate,{extra:'changed'}));
});
test('S12-R1 absent assertion status cannot be counted as a pass',()=>{
 assert.throws(()=>validateEvidence({at:'2026-10-23T00:00:01Z',results:[{id:'T01'}]},commands[0],'missing-status.json'));
});
test('S11-R3 old JSON, failed assertions and flaky browsers are refused',()=>{
 for(const e of [{at:'2026-10-22T00:00:00Z',status:'PASS'},{at:'2026-10-23T00:00:01Z',results:[{status:'FAIL'}]},{stats:{startTime:'2026-10-23T00:00:01Z',flaky:1,unexpected:0}}])assert.throws(()=>validateEvidence(e,commands[0],'isolated.json'));
 validateEvidence({at:'2026-10-23T00:00:01Z',results:[{status:'PASS'}]},commands[0],'isolated.json');
});
