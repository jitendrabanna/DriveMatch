import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
const root='test-results/review-history-20261128',json=name=>JSON.parse(readFileSync(root+'/'+name,'utf8'));
const cases=new Map();
function visit(suites){for(const suite of suites||[]){for(const spec of suite.specs||[])for(const test of spec.tests||[]){const last=test.results.at(-1);cases.set(test.projectName+'|'+spec.file+'|'+spec.title,{id:spec.title,project:test.projectName,file:spec.file,status:last?.status==='passed'?'PASS':last?.status==='skipped'?'SKIPPED':'FAIL'});}visit(suite.suites);}}
// Later targeted reruns replace only matching earlier cases, never erase a failure in another case.
for(const name of ['regression.json','dashboard-accepted.json','final-acceptance.json','recovery-final.json'])visit(json(name).suites);
const browser=[...cases.values()];assert.equal(browser.filter(x=>x.status==='FAIL').length,0);
const api=[...json('api/results.json').results,...json('documents-api/results.json').results];assert.ok(api.every(x=>x.status==='PASS'));
const restart=json('restart.json');assert.equal(restart.status,'PASS');
const units=readFileSync(root+'/unit.log','utf8');assert.match(units,/fail 0/);const unitCount=Number(units.match(/pass (\d+)/)[1]);
const build=json('installed-source.json'),result={at:new Date().toISOString(),workspace:'D:\\DriveMatch',url:build.url,build:build.build,units:{pass:unitCount},api:{pass:api.length,results:api},browser:{pass:browser.filter(x=>x.status==='PASS').length,skipped:browser.filter(x=>x.status==='SKIPPED').length,results:browser},restart,total:{pass:unitCount+api.length+browser.filter(x=>x.status==='PASS').length+1,fail:0,skipped:browser.filter(x=>x.status==='SKIPPED').length},notRun:['Firefox','physical tablets/cameras','native browser-toolbar zoom','full historical T01–T40 register'],notes:['Final delivery-read refinement: eight affected browser cases rerun plus two new transient-failure cases. Repeats counted once.','Development failures remain in separate logs; corrected dashboard assertion supersedes its earlier failure.']};
writeFileSync(root+'/completion.json',JSON.stringify(result,null,2));console.log(JSON.stringify({build:build.build,units:unitCount,api:api.length,browser:result.browser.pass,restart:1,total:result.total}));
