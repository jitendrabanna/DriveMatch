import fs from 'node:fs';import path from 'node:path';import {spawnSync} from 'node:child_process';
import {root,runtime,environment} from './local-runtime.mjs';
import {read,sha,testInputs,validateRun,validateEvidence} from './acceptance-evidence.mjs';
process.chdir(root);
const fingerprint=spawnSync(process.execPath,['scripts/candidate-manifest.mjs'],{encoding:'utf8',env:environment(),windowsHide:true});
if(fingerprint.status!==0)throw Error('Current runtime does not match checkout. No completion report written.');
const plan=read('tests/contracts/phase1-stages.json'),commands=read('test-results/command-results.json'),run=read('test-results/acceptance-run.json'),candidate=read('test-results/candidate-manifest.json');
validateRun(plan,commands,run,candidate,testInputs());
const evidence={};for(let i=0;i<plan.length;i++)if(plan[i].evidence){const file=plan[i].evidence,e=read('test-results/'+file);validateEvidence(e,commands[i],file);evidence[file]=e;}
const recovery=evidence['recovery-results.json'],browser=evidence['browser-results.json'];
if(!recovery.isolatedRestore?.inventoryCompared||recovery.isolatedRestore.workerStarted!==false)throw Error('Exact isolated recovery evidence is incomplete.');
const probe=fs.existsSync('test-results/firefox-probe.json')?read('test-results/firefox-probe.json'):{status:'NOT_RUN'},firefox=probe.status==='BLOCKED'?'BLOCKED':'NOT_RUN';
const check=spawnSync(process.execPath,['scripts/local-operations.mjs','diagnostics'],{encoding:'utf8',env:environment(),windowsHide:true});if(check.status!==0)throw Error('Final local diagnostics are not ready.');const diagnostics=JSON.parse(check.stdout);
const at=new Date().toISOString(),archive='test-results/phase1-acceptance-'+run.runId;fs.mkdirSync(path.join(archive,'screenshots'),{recursive:true});
const files=['acceptance-run.json','candidate-manifest.json','command-results.json',...Object.keys(evidence),'restore-results.json','firefox-probe.json'].filter(p=>fs.existsSync('test-results/'+p));
const hashes={};for(const file of files){const dest=archive+'/'+file;fs.copyFileSync('test-results/'+file,dest);hashes[dest]=sha(fs.readFileSync(dest));}
const screenshots={};function capture(dir,relative=''){for(const entry of fs.readdirSync(dir,{withFileTypes:true})){const source=dir+'/'+entry.name,rel=relative+entry.name;if(entry.isDirectory()){capture(source,rel+'/');continue;}if(fs.statSync(source).mtimeMs>=Date.parse(browser.stats.startTime)){const dest=archive+'/screenshots/'+rel;fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(source,dest);screenshots[dest]=sha(fs.readFileSync(dest));}}}capture('test-results/screenshots');
const rows=plan.map((p,i)=>({increment:p.increment,name:p.name,status:commands[i].status,evidence:p.evidence||'command-results.json',groups:p.evidence?(evidence[p.evidence].results||evidence[p.evidence].evidence)?.length:undefined}));
const summary={at,runId:run.runId,workspace:root,origin:runtime().origin,mode:'DEMO/LOCAL_SIMULATOR',candidate,commands,rows,diagnostics,archive,evidenceHashes:hashes,screenshotHashes:screenshots,browser:browser.stats,recovery,firefoxProbe:probe,gates:{localRegression:'PASS',firefoxJourneys:firefox,physicalDevices:'NOT_RUN',production:'NOT_AUTHORIZED'},note:'Stage/test-group counts are not completion percentages. No stale result or unperformed device/provider test is counted as passed.'};
fs.writeFileSync('test-results/phase1-handover-summary.json',JSON.stringify(summary,null,2));
const table=rows.map(r=>`| ${r.increment} | ${r.name} | PASS | ${r.evidence} |`).join('\n');
const report=`# Phase 1 end-to-end acceptance — 23 October 2026

Recorded ${at} (UTC), run ${run.runId}. Workspace D:\\DriveMatch; ${runtime().origin}; DEMO/LOCAL_SIMULATOR.

## Completed increments and corrections

Foundation, customer-to-quote, financing/selection, documents, submission/recovery and the available Chromium/WebKit path were exercised through the persisted application. Internal OpenAPI request contracts cover all 46 method/path pairs, including action bodies, decimal strings, binary uploads, session/CSRF, idempotency/version headers and linked preflight. Domain services retain transaction validation. Swagger is read-only documentation; use the working application or authenticated test clients for mutations. These are not partner API contracts.

The obsolete seven-stage handover generator now checks the current stage manifest, run ID, timestamps, source/test hashes and evidence. Missing, failed, stale or reordered results refuse completion. The status file is a brief current summary; prior detail is preserved in docs/history/IMPLEMENTATION_STATUS_before_sequence_20261023.md.

## Actual commands and evidence

All ${commands.length} sequential stages exited 0. Browser results: ${browser.stats.expected} passed, ${browser.stats.skipped} skipped, ${browser.stats.unexpected} unexpected, ${browser.stats.flaky} flaky. The WebKit synthetic-camera skip remains visible. Exact command start/end/exit records are in command-results.json. Archive: ${archive}; ${Object.keys(screenshots).length} dated screenshots are indexed by hash. Tests create additional synthetic records and preserve presenter work.

| Increment | Stage | Outcome | Evidence under test-results |
|---|---|---|---|
${table}

## Recovery and candidate

Normal restart and safe seed reapplication preserved existing references, files and deliveries. Isolated encrypted restore verified ${recovery.isolatedRestore.verifiedObjectCount} object/hash references and ${recovery.isolatedRestore.verifiedPreviewCount} previews; exact mappings, snapshots, jobs, receipts and withdrawals matched. Restored workers never started; the working database was not replaced. Section 10's explicit-port conflict/stopped-worker backup checks remain separately dated; this pipeline reruns their unit gates and normal restart/restore.

Source SHA-256: ${candidate.sourceSha256}. API/worker image: ${candidate.runningImages.apiWorker}. Web image: ${candidate.runningImages.web}. Seven unchanged migration checksums are recorded. Host Node ${candidate.node}; Windows; PostgreSQL 18-family; pinned images/npm lockfile. Git HEAD ${candidate.gitCommit} covers only part of the checkout (sourceFullyTracked=${candidate.sourceFullyTracked}); use the full manifest. Final diagnostics: ${diagnostics.status}.

## Remaining / blocked

- Firefox journeys: **${firefox}**. Current launch probe: ${probe.status}; ${probe.reason||probe.next||'no current launch result'}. A launch probe alone never establishes journey acceptance.
- Physical Android/iPad, trusted LAN HTTPS, camera/orientation/interruption: **NOT_RUN**; hardware was not supplied. Emulation is not physical acceptance.
- OpenAPI request bodies are covered; full response DTO generation is not claimed. Dynamic response details remain in API_CONTRACT.md and executable tests.
- No production/provider, independent security, capacity guarantee, off-device backup or PITR acceptance is inferred. These do not prevent use of the approved fictional desktop demo.

No subsequent business module or live integration was started. Evidence and exact test-input hashes: test-results/phase1-handover-summary.json.
`;
fs.writeFileSync('docs/PHASE1_ACCEPTANCE_20261023.md',report);
fs.writeFileSync('docs/IMPLEMENTATION_STATUS.md',`# Phase 1 implementation status

Updated ${at}. **Local demonstration ready at ${runtime().origin}.** Saved demo data and design are preserved. Five services remain in the drivematch project.

| Increment | Completed locally | Status |
|---|---|---|
| Foundation | Nine modules, migrations, versioned seeds, sessions/assignments, tenant isolation, private startup | PASS |
| Customer-to-quote | S04–S07, synthetic customers, role-play consent/code, profile history, frozen quote | PASS |
| Financing/selection | Exact EMI, persisted outcomes, current selection, permanent reference/checklist | PASS |
| Documents | Real bytes, ClamAV, fixture/manual provenance, exact review/match, retry/replacement | PASS |
| Submission/recovery | Preflight, separate permissions, frozen evidence, two simulator deliveries, bounded retry, encrypted isolated restore | PASS |
| End-to-end acceptance | ${commands.length} local stages; ${browser.stats.expected} Chromium/WebKit cases passed, ${browser.stats.skipped} skipped | PARTIAL: gates below |

## Remaining and blocked

- **${firefox}: Firefox journeys.** Current host launch probe: ${probe.status}; exact error in the acceptance report.
- **NOT_RUN: physical devices and trusted LAN HTTPS.** Named Android/iPad hardware and controlled network/certificate setup are needed.
- Full OpenAPI response DTO generation is not claimed; internal request contracts are covered.
- Production/live providers, independent security certification, measured capacity guarantees, off-device backup and PITR are not accepted by this local phase.

## Use and evidence

Start Docker Desktop, then Start-DriveMatch.ps1. Stop-DriveMatch.ps1 preserves data. Credentials remain in private .local/DEMO_ACCESS.txt. [Demo guide](DEMO_GUIDE.md), [startup/recovery](LOCAL_STARTUP_AND_RECOVERY.md), [decisions](DECISIONS.md), [plan](IMPLEMENTATION_PLAN.md), [acceptance](PHASE1_ACCEPTANCE_20261023.md), [traceability](TRACEABILITY.md).

Current source: ${candidate.sourceSha256}. Commands/images/migrations and archived evidence: test-results/phase1-handover-summary.json. Prior detailed status: docs/history/IMPLEMENTATION_STATUS_before_sequence_20261023.md. Counts are not completion percentages. Next safe action: resolve the Firefox/device acceptance inputs; no new business module is authorized.
`);
fs.writeFileSync('docs/TEST_RESULTS.md',`# Current Phase 1 test evidence

Recorded ${at}. [Full local acceptance](PHASE1_ACCEPTANCE_20261023.md): **${commands.length} sequential stages exited 0**, ${browser.stats.expected} Chromium/WebKit cases passed and ${browser.stats.skipped} skipped. Fresh restart/encrypted isolated restore verified ${recovery.isolatedRestore.verifiedObjectCount} hash references and ${recovery.isolatedRestore.verifiedPreviewCount} previews with exact mapping/receipt state.

Source ${candidate.sourceSha256}; API/worker/web match checkout. Exact commands, timestamps and archived hashes: test-results/phase1-handover-summary.json. Firefox journeys ${firefox}; physical devices NOT_RUN. These are separate gates, not passes or completion percentages.

Earlier Section 10 JSON is preserved under test-results/before-sequence-20261023/ and startup-20261023/. Prior reports retain their own dates/candidates. Current archive: ${archive}.
`);
console.log(`Handover written: ${commands.length} current local stages, ${browser.stats.expected} browser passes; Firefox ${firefox}; devices NOT_RUN.`);
