# Section 12 — source tests and execution evidence

Run 6a66ef9b-42b0-4483-9e64-f4634567a840; 2026-10-23T00:21:16.117Z UTC. Local synthetic application at http://localhost:7180.

Exactly T01–T40 from technical pages 27–30 are retained. Counts: {"PASS":38,"FAIL":0,"BLOCKED":1,"NOT_RUN":1}. These are test results, not completion percentages. T30 retains the Firefox limitation; T31 requires a named physical device. No PASS is inferred from source code or screenshots.

Candidate c89e9aaa2b7020e4ce8f34c67682f9ef48d4a51477f6727c259c46a94097a287; images {"apiWorker":"sha256:4bc96043762a5fc5a497f7a8819b88c605161dc27d8191118d9a2181353cfdcf","web":"sha256:0acc01936d3592fe8e62c1a25a7ef19d6b3184460f8a761663927385477f1d90"}. Seven migration checksums, seed hashes, command, times, scenario/version and expected/actual are repeated in each [machine-readable result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/TEST_REGISTER.json). This metadata applies to every row below. Git does not fully track this checkout; the source manifest identifies it. No runtime code/migration changed in Section 12.

SC01–SC09: SC01 PASS; SC02 PASS; SC03 PASS; SC04 PASS; SC05 PASS; SC06 PASS; SC07 PASS; SC08 PASS; SC09 PASS. SC05B is an additive inverse-delivery scenario; S12-* are additive evidence/schema tests. Real local UI/database/files/ClamAV/workers are exercised against fictional provider adapters. No live provider result is implied.

150 current application screenshots are hashed, including nested S01–S13 captures. [Detailed acceptance](PHASE1_ACCEPTANCE_20261023.md).

| Source ID | Result | Exact expected assertion | Executed records below |
|---|---|---|---|
| T01 | PASS | Active demo staff logs in; branch list is server-scoped; revoked staff cannot resume. | R042, R064, R070, R071, R085, R093, R096, R124, R125, R130, R131, R132, R133, R134, R135, R136, R137, R138, R139 |
| T02 | PASS | Alter tenant, role or application ID in a request; server denies access without revealing another branch record. | R018, R045, R064, R067, R070, R082, R083, R084, R087, R093, R094, R096, R122, R124, R125 |
| T03 | PASS | No consent selected: no simulated profile retrieval. Reject or withdraw remains visible and blocks dependent actions. | R026, R031, R032, R053, R080 |
| T04 | PASS | Success, invalid code, expired challenge and locked challenge scenarios persist; retry countdown explains next action. | R026, R043, R086, R095, R107, R130, R131, R132, R133, R134, R135, R136, R137, R138, R139 |
| T05 | PASS | Reused or superseded OTP cannot verify; successful mobile simulation never implies identity completion. | R026, R031, R043, R068, R095, R130, R131, R132, R133, R134, R135, R136, R137, R138, R139 |
| T06 | PASS | Scenario prefill and staff edits preserve provenance; missing income stays unknown, not zero. | R019, R108, R115 |
| T07 | PASS | Same customer starts two purchases; distinct application IDs/quotes/references and no automatic merge. | R018, R032, R044, R052, R108, R114 |
| T08 | PASS | Inactive brand/variant, expired or wrong-branch price cannot produce a current usable quote. | R019, R097, R109 |
| T09 | PASS | Price components sum exactly; discounts cannot make total negative; saving preserves original quote versions. | R022, R024, R044, R097 |
| T10 | PASS | Principal + down payment = approved on-road total; invalid decimals, negative/overflow and unsupported tenure denied. | R024, R027, R044, R073, R080, R097 |
| T11 | PASS | Zero-interest boundary and final rounded instalment match Decimal schedule; fee null differs from zero. | R022, R023, R027, R044, R055 |
| T12 | PASS | Changing profile/quote/loan invalidates old result hash; expiry or replaced policy blocks stale selection. | R028, R030, R040, R054, R057, R080, R108, R147, R149 |
| T13 | PASS | Unavailable/ineligible/review-required lenders remain visible; never turn a scenario into a sanction. | R027, R044, R107 |
| T14 | PASS | Double-click Select returns one selection operation, one permanent DM reference and one checklist revision. | R028, R029, R044, R079, R106, R114 |
| T15 | PASS | Persisted upload survives refresh; interrupted/repeated finalize creates exactly one version for the upload key. | R020, R034, R035, R046, R099, R118, R126, R128, R130, R131, R132, R133, R134, R135, R136, R137, R138, R139 |
| T16 | PASS | Fake MIME, traversal filename, malformed PDF, over-size/page limit and infected test file are rejected/quarantined. | R098, R099 |
| T17 | PASS | Scanner unavailable/stale: not clean; no preview, OCR or outbound inclusion before safe verdict. | R041, R061, R098, R099 |
| T18 | PASS | OCR source fields remain immutable; unknown confidence/bounds stay null; correction stores actor and reason. | R020, R033, R035, R036, R046, R130, R131, R132, R133, R134, R135, R136, R137, R138, R139 |
| T19 | PASS | Ambiguous ref or other customer match cannot synchronize; confirmed binding is exact version + purchase. | R020, R033, R036, R037, R046, R103 |
| T20 | PASS | Replace file: prior review/match/share permission cannot approve new version. Required review enforces D07. | R020, R038, R103 |
| T21 | PASS | Missing mandatory document, expired result or wrong-bank permission blocks submit with actionable field links. | R039, R040, R041, R046, R057, R058, R061, R080, R081, R099, R130, R131, R132, R133, R134, R135, R136, R137, R138, R139, R147, R149 |
| T22 | PASS | Duplicate Submit, two tabs and refreshed response produce one snapshot/event and exactly two destination records. | R021, R029, R048, R059, R060, R067, R081, R106, R118, R130, R131, R132, R133, R134, R135, R136, R137, R138, R139, R146, R148 |
| T23 | PASS | CRM fails/bank succeeds: retry CRM only; inverse scenario is equally independent. | R049, R050, R066, R119, R120 |
| T24 | PASS | Timeout after simulated acceptance stays uncertain; stable key and local receipt lookup prevent duplicates. | R021, R051, R063, R105, R116 |
| T25 | PASS | Technical accepted/sent/pending are not sanction/disbursement. No callback or bank-decision UI exists. | R021, R048, R063, R116, R130, R131, R132, R133, R134, R135, R136, R137, R138, R139 |
| T26 | PASS | Old submitted snapshot unchanged by profile/price/rule edits; post-submit mutation is blocked. | R018, R021, R048, R067, R069, R118, R130, R131, R132, R133, R134, R135, R136, R137, R138, R139, R146, R148, R151, R152, R153 |
| T27 | PASS | Cross-tenant, expired-session and unauthorized file resolver/download access denied. | R039, R041, R045, R047, R069, R084, R085, R087, R093 |
| T28 | PASS | Logout clears session and sensitive client state; back navigation cannot recover data; CSRF/XSS payloads rejected. | R045, R056, R067, R071, R081, R085, R086, R096, R112, R124, R125, R130, R131, R132, R133, R134, R135, R136, R137, R138, R139, R141, R144 |
| T29 | PASS | Refresh/resume uses saved server state; offline never silently submits; draft conflict reports newer row version. | R060, R097, R118, R126, R127, R128, R129, R130, R131, R132, R133, R134, R135, R136, R137, R138, R139, R140, R142, R143, R145, R146, R148 |
| T30 | BLOCKED | Desktop and tablet complete identical journey; keyboard/focus/errors accessible; costs/actions visible at narrow width. | R130, R131, R132, R133, R134, R135, R136, R137, R138, R139 |
| T31 | NOT_RUN | Physical device camera permission/rotation/capture/file fallback/stream cleanup tested only on named actual device. | No physical device run |
| T32 | PASS | Application restart preserves data/files/job states; restore reconciles hashes and completed destinations without replay. | R016, R090, R150, R151, R152, R153 |
| T33 | PASS | Dashboard and list counts match same scoped database cohort; no UI hard-coded customers/offers/statistics. | R072, R110, R121 |
| T34 | PASS | Simulation rejects production hosts, credentials, dataset mismatch and synthetic-to-real transfer; no fallback. | R017, R057, R065, R088, R100, R101, R117 |
| T35 | PASS | Crash/expired lease and retry exhaustion preserve attempts; successful destination never reset. | R021, R063, R066, R105, R111 |
| T36 | PASS | Canary secrets/OTP/document contents absent from logs; audit records redacted and actor-scoped. | R089, R091, R092, R102, R112 |
| T37 | PASS | Repeat same seed version without duplicating masters or deleting user-created demo applications. | R015, R016, R017, R018, R019, R150 |
| T38 | PASS | Withdraw while queued: unsent sharing blocked; already copied data not claimed deleted. | R062, R104 |
| T39 | PASS | Readable messages replace generic Bad Request; branch change/session expiry retain only authorized saved work. | R071, R073, R112, R124, R125, R130, R131, R132, R133, R134, R135, R136, R137, R138, R139, R142, R145, R147, R149 |
| T40 | PASS | One canonical URL works after documented start; another port cannot point to an unexplained second demo. | R090, R150 |

## Limitations

Firefox: BLOCKED; browserType.launch: spawn UNKNOWN. T31 NOT_RUN: no physical device supplied. Performance target: **NOT_RUN** — 5 concurrent demo sessions / 100 applications; non-upload API p95 <1s; saved comparison <2s; exclude intentional delays. Functional test durations are not this controlled workload. No capacity, load or latency acceptance is claimed.

## Per-result evidence

### R001 — STAGE-1

Status: **PASS**. Scenario: No purchase / tooling contract; dataset PHASE1/v1.

Expected: TypeScript

Actual: Command exited 0

Command: `npm.cmd run typecheck`. Time (stage boundary): 2026-10-23T00:04:36.4168170Z → 2026-10-23T00:04:41.4953544Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/1.log) (whole log); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/1.log).

### R002 — S10-U1

Status: **PASS**. Scenario: Dataset-wide unit fixtures; dataset PHASE1/v1.

Expected: S10-U1 dependency, migration and scanner failures prevent services/readiness

Actual: Executed assertions completed: S10-U1 dependency, migration and scanner failures prevent services/readiness

Command: `node --test --test-reporter=tap tests/local-operations.test.mjs`. Time (stage boundary): 2026-10-23T00:04:41.5203594Z → 2026-10-23T00:04:42.7501788Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/2.log) (TAP assertion 1); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/2.log).

### R003 — S10-U2

Status: **PASS**. Scenario: Dataset-wide unit fixtures; dataset PHASE1/v1.

Expected: S10-U2 explicit ports, scope and private configuration fail closed

Actual: Executed assertions completed: S10-U2 explicit ports, scope and private configuration fail closed

Command: `node --test --test-reporter=tap tests/local-operations.test.mjs`. Time (stage boundary): 2026-10-23T00:04:41.5203594Z → 2026-10-23T00:04:42.7501788Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/2.log) (TAP assertion 2); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/2.log).

### R004 — S10-U3

Status: **PASS**. Scenario: Dataset-wide unit fixtures; dataset PHASE1/v1.

Expected: S10-U3 backup wrong/missing key and changed ciphertext reject without disclosure

Actual: Executed assertions completed: S10-U3 backup wrong/missing key and changed ciphertext reject without disclosure

Command: `node --test --test-reporter=tap tests/local-operations.test.mjs`. Time (stage boundary): 2026-10-23T00:04:41.5203594Z → 2026-10-23T00:04:42.7501788Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/2.log) (TAP assertion 3); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/2.log).

### R005 — S11-R1

Status: **PASS**. Scenario: Dataset-wide unit fixtures; dataset PHASE1/v1.

Expected: S11-R1 complete current stages pass without a fixed historical stage count

Actual: Executed assertions completed: S11-R1 complete current stages pass without a fixed historical stage count

Command: `node --test --test-reporter=tap tests/acceptance-report.test.mjs tests/result-register.test.mjs`. Time (stage boundary): 2026-10-23T00:04:42.7521810Z → 2026-10-23T00:04:44.4862610Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/3.log) (TAP assertion 1); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/3.log).

### R006 — S11-R2

Status: **PASS**. Scenario: Dataset-wide unit fixtures; dataset PHASE1/v1.

Expected: S11-R2 missing, failed, reordered and stale stages cannot manufacture completion

Actual: Executed assertions completed: S11-R2 missing, failed, reordered and stale stages cannot manufacture completion

Command: `node --test --test-reporter=tap tests/acceptance-report.test.mjs tests/result-register.test.mjs`. Time (stage boundary): 2026-10-23T00:04:42.7521810Z → 2026-10-23T00:04:44.4862610Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/3.log) (TAP assertion 2); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/3.log).

### R007 — S12-R1

Status: **PASS**. Scenario: Dataset-wide unit fixtures; dataset PHASE1/v1.

Expected: S12-R1 absent assertion status cannot be counted as a pass

Actual: Executed assertions completed: S12-R1 absent assertion status cannot be counted as a pass

Command: `node --test --test-reporter=tap tests/acceptance-report.test.mjs tests/result-register.test.mjs`. Time (stage boundary): 2026-10-23T00:04:42.7521810Z → 2026-10-23T00:04:44.4862610Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/3.log) (TAP assertion 3); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/3.log).

### R008 — S11-R3

Status: **PASS**. Scenario: Dataset-wide unit fixtures; dataset PHASE1/v1.

Expected: S11-R3 old JSON, failed assertions and flaky browsers are refused

Actual: Executed assertions completed: S11-R3 old JSON, failed assertions and flaky browsers are refused

Command: `node --test --test-reporter=tap tests/acceptance-report.test.mjs tests/result-register.test.mjs`. Time (stage boundary): 2026-10-23T00:04:42.7521810Z → 2026-10-23T00:04:44.4862610Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/3.log) (TAP assertion 4); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/3.log).

### R009 — S12-R2

Status: **PASS**. Scenario: Dataset-wide unit fixtures; dataset PHASE1/v1.

Expected: S12-R2 source IDs remain unchanged; refinements are linked additions

Actual: Executed assertions completed: S12-R2 source IDs remain unchanged; refinements are linked additions

Command: `node --test --test-reporter=tap tests/acceptance-report.test.mjs tests/result-register.test.mjs`. Time (stage boundary): 2026-10-23T00:04:42.7521810Z → 2026-10-23T00:04:44.4862610Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/3.log) (TAP assertion 5); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/3.log).

### R010 — S12-R3

Status: **PASS**. Scenario: Dataset-wide unit fixtures; dataset PHASE1/v1.

Expected: S12-R3 unknown, skipped and unexecuted evidence never becomes PASS

Actual: Executed assertions completed: S12-R3 unknown, skipped and unexecuted evidence never becomes PASS

Command: `node --test --test-reporter=tap tests/acceptance-report.test.mjs tests/result-register.test.mjs`. Time (stage boundary): 2026-10-23T00:04:42.7521810Z → 2026-10-23T00:04:44.4862610Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/3.log) (TAP assertion 6); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/3.log).

### R011 — S12-R4

Status: **PASS**. Scenario: Dataset-wide unit fixtures; dataset PHASE1/v1.

Expected: S12-R4 individual unit outcomes and failures survive normalization

Actual: Executed assertions completed: S12-R4 individual unit outcomes and failures survive normalization

Command: `node --test --test-reporter=tap tests/acceptance-report.test.mjs tests/result-register.test.mjs`. Time (stage boundary): 2026-10-23T00:04:42.7521810Z → 2026-10-23T00:04:44.4862610Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/3.log) (TAP assertion 7); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/3.log).

### R012 — SEED01

Status: **PASS**. Scenario: Dataset-wide unit fixtures; dataset PHASE1/v1.

Expected: SEED01: versioned seed has named scenarios, two disclosed SC01 offers and separate missing-fee behavior

Actual: Executed assertions completed: SEED01: versioned seed has named scenarios, two disclosed SC01 offers and separate missing-fee behavior

Command: `npx.cmd tsx --test --test-reporter=tap tests/seed-validation.test.ts`. Time (stage boundary): 2026-10-23T00:04:44.4883371Z → 2026-10-23T00:04:47.7044067Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/4.log) (TAP assertion 1); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/4.log).

### R013 — SEED02

Status: **PASS**. Scenario: Dataset-wide unit fixtures; dataset PHASE1/v1.

Expected: SEED02: pre-import rejection of unknown columns, duplicate keys, wrong references and real identifiers

Actual: Executed assertions completed: SEED02: pre-import rejection of unknown columns, duplicate keys, wrong references and real identifiers

Command: `npx.cmd tsx --test --test-reporter=tap tests/seed-validation.test.ts`. Time (stage boundary): 2026-10-23T00:04:44.4883371Z → 2026-10-23T00:04:47.7044067Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/4.log) (TAP assertion 2); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/4.log).

### R014 — SEED03

Status: **PASS**. Scenario: Dataset-wide unit fixtures; dataset PHASE1/v1.

Expected: SEED03: unknown values remain null; negative money, inverted dates and unsupported routes rejected

Actual: Executed assertions completed: SEED03: unknown values remain null; negative money, inverted dates and unsupported routes rejected

Command: `npx.cmd tsx --test --test-reporter=tap tests/seed-validation.test.ts`. Time (stage boundary): 2026-10-23T00:04:44.4883371Z → 2026-10-23T00:04:47.7044067Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/4.log) (TAP assertion 3); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/4.log).

### R015 — SEED04

Status: **PASS**. Scenario: SC01, SC08, isolated schema fixtures; dataset PHASE1/v1.

Expected: Fresh migration and seed install; anchor-relative dates and no fabricated customer

Actual: Executed assertions completed: Fresh migration and seed install; anchor-relative dates and no fabricated customer

Command: `docker compose run --rm --no-deps -v D:\DriveMatch/.local/bootstrap.json:/run/bootstrap.json:ro -v D:\DriveMatch/test-results:/evidence -v D:\DriveMatch/tests/seed-database.mjs:/app/tests/seed-database.mjs:ro api node tests/seed-database.mjs`. Time (stage boundary): 2026-10-23T00:04:47.7064075Z → 2026-10-23T00:04:50.8225049Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/seed-database-results.json) ($.results[0]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/5.log).

### R016 — SEED05

Status: **PASS**. Scenario: SC01, SC08, isolated schema fixtures; dataset PHASE1/v1.

Expected: Full database reapplication equality, persisted work, sequence, credentials and intentional expiry

Actual: Executed assertions completed: Full database reapplication equality, persisted work, sequence, credentials and intentional expiry

Command: `docker compose run --rm --no-deps -v D:\DriveMatch/.local/bootstrap.json:/run/bootstrap.json:ro -v D:\DriveMatch/test-results:/evidence -v D:\DriveMatch/tests/seed-database.mjs:/app/tests/seed-database.mjs:ro api node tests/seed-database.mjs`. Time (stage boundary): 2026-10-23T00:04:47.7064075Z → 2026-10-23T00:04:50.8225049Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/seed-database-results.json) ($.results[1]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/5.log).

### R017 — SEED06

Status: **PASS**. Scenario: SC01, SC08, isolated schema fixtures; dataset PHASE1/v1.

Expected: Same-version content change fails closed and leaves all persisted rows intact

Actual: Executed assertions completed: Same-version content change fails closed and leaves all persisted rows intact

Command: `docker compose run --rm --no-deps -v D:\DriveMatch/.local/bootstrap.json:/run/bootstrap.json:ro -v D:\DriveMatch/test-results:/evidence -v D:\DriveMatch/tests/seed-database.mjs:/app/tests/seed-database.mjs:ro api node tests/seed-database.mjs`. Time (stage boundary): 2026-10-23T00:04:47.7064075Z → 2026-10-23T00:04:50.8225049Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/seed-database-results.json) ($.results[2]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/5.log).

### R018 — SEED07

Status: **PASS**. Scenario: SC01, SC08, isolated schema fixtures; dataset PHASE1/v1.

Expected: Tenant foreign keys, current/version uniqueness, global references and immutable sources/audit

Actual: Executed assertions completed: Tenant foreign keys, current/version uniqueness, global references and immutable sources/audit

Command: `docker compose run --rm --no-deps -v D:\DriveMatch/.local/bootstrap.json:/run/bootstrap.json:ro -v D:\DriveMatch/test-results:/evidence -v D:\DriveMatch/tests/seed-database.mjs:/app/tests/seed-database.mjs:ro api node tests/seed-database.mjs`. Time (stage boundary): 2026-10-23T00:04:47.7064075Z → 2026-10-23T00:04:50.8225049Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/seed-database-results.json) ($.results[3]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/5.log).

### R019 — SEED08

Status: **PASS**. Scenario: SC01, SC08, isolated schema fixtures; dataset PHASE1/v1.

Expected: Intentional expired source dates and unknowns survive installation/reapplication in isolated copy

Actual: Executed assertions completed: Intentional expired source dates and unknowns survive installation/reapplication in isolated copy

Command: `docker compose run --rm --no-deps -v D:\DriveMatch/.local/bootstrap.json:/run/bootstrap.json:ro -v D:\DriveMatch/test-results:/evidence -v D:\DriveMatch/tests/seed-database.mjs:/app/tests/seed-database.mjs:ro api node tests/seed-database.mjs`. Time (stage boundary): 2026-10-23T00:04:47.7064075Z → 2026-10-23T00:04:50.8225049Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/seed-database-results.json) ($.results[4]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/5.log).

### R020 — S12-DB1

Status: **PASS**. Scenario: SC01, SC08, isolated schema fixtures; dataset PHASE1/v1.

Expected: Migration 006 keeps original/provenance/review identity immutable and document ownership unique

Actual: Executed assertions completed: Migration 006 keeps original/provenance/review identity immutable and document ownership unique

Command: `docker compose run --rm --no-deps -v D:\DriveMatch/.local/bootstrap.json:/run/bootstrap.json:ro -v D:\DriveMatch/test-results:/evidence -v D:\DriveMatch/tests/seed-database.mjs:/app/tests/seed-database.mjs:ro api node tests/seed-database.mjs`. Time (stage boundary): 2026-10-23T00:04:47.7064075Z → 2026-10-23T00:04:50.8225049Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/seed-database-results.json) ($.results[5]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/5.log).

### R021 — S12-DB2

Status: **PASS**. Scenario: SC01, SC08, isolated schema fixtures; dataset PHASE1/v1.

Expected: Migration 007 requires exactly two destinations, immutable bindings, valid states and unique attempts

Actual: Executed assertions completed: Migration 007 requires exactly two destinations, immutable bindings, valid states and unique attempts

Command: `docker compose run --rm --no-deps -v D:\DriveMatch/.local/bootstrap.json:/run/bootstrap.json:ro -v D:\DriveMatch/test-results:/evidence -v D:\DriveMatch/tests/seed-database.mjs:/app/tests/seed-database.mjs:ro api node tests/seed-database.mjs`. Time (stage boundary): 2026-10-23T00:04:47.7064075Z → 2026-10-23T00:04:50.8225049Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/seed-database-results.json) ($.results[6]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/5.log).

### R022 — T09/T11

Status: **PASS**. Scenario: Dataset-wide unit fixtures; dataset PHASE1/v1.

Expected: T09/T11 golden quote and independently calculated BigInt schedule

Actual: Executed assertions completed: T09/T11 golden quote and independently calculated BigInt schedule

Command: `npx.cmd tsx --test --test-reporter=tap tests/unit.test.ts`. Time (stage boundary): 2026-10-23T00:04:50.8246656Z → 2026-10-23T00:04:54.2345021Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/6.log) (TAP assertion 1); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/6.log).

### R023 — T11

Status: **PASS**. Scenario: Dataset-wide unit fixtures; dataset PHASE1/v1.

Expected: T11 zero interest and unknown fee remain distinct from zero

Actual: Executed assertions completed: T11 zero interest and unknown fee remain distinct from zero

Command: `npx.cmd tsx --test --test-reporter=tap tests/unit.test.ts`. Time (stage boundary): 2026-10-23T00:04:50.8246656Z → 2026-10-23T00:04:54.2345021Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/6.log) (TAP assertion 2); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/6.log).

### R024 — T09/T10

Status: **PASS**. Scenario: Dataset-wide unit fixtures; dataset PHASE1/v1.

Expected: T09/T10 invalid inputs cannot be silently rounded

Actual: Executed assertions completed: T09/T10 invalid inputs cannot be silently rounded

Command: `npx.cmd tsx --test --test-reporter=tap tests/unit.test.ts`. Time (stage boundary): 2026-10-23T00:04:50.8246656Z → 2026-10-23T00:04:54.2345021Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/6.log) (TAP assertion 3); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/6.log).

### R025 — S6-CALC

Status: **PASS**. Scenario: Dataset-wide unit fixtures; dataset PHASE1/v1.

Expected: S6-CALC fractional zero-interest final payment and rate boundaries

Actual: Executed assertions completed: S6-CALC fractional zero-interest final payment and rate boundaries

Command: `npx.cmd tsx --test --test-reporter=tap tests/unit.test.ts`. Time (stage boundary): 2026-10-23T00:04:50.8246656Z → 2026-10-23T00:04:54.2345021Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/6.log) (TAP assertion 4); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/6.log).

### R026 — S6-01

Status: **PASS**. Scenario: SC01, SC07, boundary fixtures; dataset PHASE1/v1.

Expected: Visible code is session/permission bound; contact does not imply identity/sharing

Actual: Executed assertions completed: Visible code is session/permission bound; contact does not imply identity/sharing

Command: `docker compose run --rm --no-deps -v D:\DriveMatch/.local/bootstrap.json:/run/bootstrap.json:ro -v D:\DriveMatch/test-results:/evidence -v D:\DriveMatch/tests/finance.mjs:/app/tests/finance.mjs:ro api node tests/finance.mjs`. Time (stage boundary): 2026-10-23T00:04:54.2355039Z → 2026-10-23T00:04:57.0966388Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/finance-results.json) ($.results[0]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/7.log).

### R027 — S6-02

Status: **PASS**. Scenario: SC01, SC07, boundary fixtures; dataset PHASE1/v1.

Expected: Concurrent finance saves persist one comparison and one set of outcomes

Actual: Executed assertions completed: Concurrent finance saves persist one comparison and one set of outcomes

Command: `docker compose run --rm --no-deps -v D:\DriveMatch/.local/bootstrap.json:/run/bootstrap.json:ro -v D:\DriveMatch/test-results:/evidence -v D:\DriveMatch/tests/finance.mjs:/app/tests/finance.mjs:ro api node tests/finance.mjs`. Time (stage boundary): 2026-10-23T00:04:54.2355039Z → 2026-10-23T00:04:57.0966388Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/finance-results.json) ($.results[1]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/7.log).

### R028 — S6-03

Status: **PASS**. Scenario: SC01, SC07, boundary fixtures; dataset PHASE1/v1.

Expected: Changed stale inputs denied; concurrent selection is one atomic permanent lead

Actual: Executed assertions completed: Changed stale inputs denied; concurrent selection is one atomic permanent lead

Command: `docker compose run --rm --no-deps -v D:\DriveMatch/.local/bootstrap.json:/run/bootstrap.json:ro -v D:\DriveMatch/test-results:/evidence -v D:\DriveMatch/tests/finance.mjs:/app/tests/finance.mjs:ro api node tests/finance.mjs`. Time (stage boundary): 2026-10-23T00:04:54.2355039Z → 2026-10-23T00:04:57.0966388Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/finance-results.json) ($.results[2]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/7.log).

### R029 — S6-04

Status: **PASS**. Scenario: SC01, SC07, boundary fixtures; dataset PHASE1/v1.

Expected: Separate purchases keep separate references; stale comparison cannot select

Actual: Executed assertions completed: Separate purchases keep separate references; stale comparison cannot select

Command: `docker compose run --rm --no-deps -v D:\DriveMatch/.local/bootstrap.json:/run/bootstrap.json:ro -v D:\DriveMatch/test-results:/evidence -v D:\DriveMatch/tests/finance.mjs:/app/tests/finance.mjs:ro api node tests/finance.mjs`. Time (stage boundary): 2026-10-23T00:04:54.2355039Z → 2026-10-23T00:04:57.0966388Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/finance-results.json) ($.results[3]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/7.log).

### R030 — S6-05

Status: **PASS**. Scenario: SC01, SC07, boundary fixtures; dataset PHASE1/v1.

Expected: Expired result and changed stored input cannot create a selection

Actual: Executed assertions completed: Expired result and changed stored input cannot create a selection

Command: `docker compose run --rm --no-deps -v D:\DriveMatch/.local/bootstrap.json:/run/bootstrap.json:ro -v D:\DriveMatch/test-results:/evidence -v D:\DriveMatch/tests/finance.mjs:/app/tests/finance.mjs:ro api node tests/finance.mjs`. Time (stage boundary): 2026-10-23T00:04:54.2355039Z → 2026-10-23T00:04:57.0966388Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/finance-results.json) ($.results[4]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/7.log).

### R031 — S6-06

Status: **PASS**. Scenario: SC01, SC07, boundary fixtures; dataset PHASE1/v1.

Expected: New permission cannot reuse an older contact verification

Actual: Executed assertions completed: New permission cannot reuse an older contact verification

Command: `docker compose run --rm --no-deps -v D:\DriveMatch/.local/bootstrap.json:/run/bootstrap.json:ro -v D:\DriveMatch/test-results:/evidence -v D:\DriveMatch/tests/finance.mjs:/app/tests/finance.mjs:ro api node tests/finance.mjs`. Time (stage boundary): 2026-10-23T00:04:54.2355039Z → 2026-10-23T00:04:57.0966388Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/finance-results.json) ($.results[5]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/7.log).

### R032 — S6-07

Status: **PASS**. Scenario: SC01, SC07, boundary fixtures; dataset PHASE1/v1.

Expected: Existing profiles cannot bypass this purchase handoff or current permission

Actual: Executed assertions completed: Existing profiles cannot bypass this purchase handoff or current permission

Command: `docker compose run --rm --no-deps -v D:\DriveMatch/.local/bootstrap.json:/run/bootstrap.json:ro -v D:\DriveMatch/test-results:/evidence -v D:\DriveMatch/tests/finance.mjs:/app/tests/finance.mjs:ro api node tests/finance.mjs`. Time (stage boundary): 2026-10-23T00:04:54.2355039Z → 2026-10-23T00:04:57.0966388Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/finance-results.json) ($.results[6]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/7.log).

### R033 — S7-01

Status: **PASS**. Scenario: SC01, SC07, unknown-file fixtures; dataset PHASE1/v1.

Expected: Generated samples bind actual customer, vehicle, quote and reference; no review bypass

Actual: Executed assertions completed: Generated samples bind actual customer, vehicle, quote and reference; no review bypass

Command: `docker compose run --rm --no-deps -v D:\DriveMatch/.local/bootstrap.json:/run/bootstrap.json:ro -v D:\DriveMatch/test-results:/evidence -v D:\DriveMatch/tests/documents.mjs:/app/tests/documents.mjs:ro api node tests/documents.mjs`. Time (stage boundary): 2026-10-23T00:04:57.0976346Z → 2026-10-23T00:05:24.0706030Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/document-results.json) ($.results[0]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/8.log).

### R034 — S7-02

Status: **PASS**. Scenario: SC01, SC07, unknown-file fixtures; dataset PHASE1/v1.

Expected: Interrupted/repeated/concurrent finalize makes one version per reservation in one document

Actual: Executed assertions completed: Interrupted/repeated/concurrent finalize makes one version per reservation in one document

Command: `docker compose run --rm --no-deps -v D:\DriveMatch/.local/bootstrap.json:/run/bootstrap.json:ro -v D:\DriveMatch/test-results:/evidence -v D:\DriveMatch/tests/documents.mjs:/app/tests/documents.mjs:ro api node tests/documents.mjs`. Time (stage boundary): 2026-10-23T00:04:57.0976346Z → 2026-10-23T00:05:24.0706030Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/document-results.json) ($.results[1]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/8.log).

### R035 — S7-03

Status: **PASS**. Scenario: SC01, SC07, unknown-file fixtures; dataset PHASE1/v1.

Expected: Exact-hash OCR provenance, scan signatures and immutable originals/reviews

Actual: Executed assertions completed: Exact-hash OCR provenance, scan signatures and immutable originals/reviews

Command: `docker compose run --rm --no-deps -v D:\DriveMatch/.local/bootstrap.json:/run/bootstrap.json:ro -v D:\DriveMatch/test-results:/evidence -v D:\DriveMatch/tests/documents.mjs:/app/tests/documents.mjs:ro api node tests/documents.mjs`. Time (stage boundary): 2026-10-23T00:04:57.0976346Z → 2026-10-23T00:05:24.0706030Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/document-results.json) ($.results[2]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/8.log).

### R036 — S7-04

Status: **PASS**. Scenario: SC01, SC07, unknown-file fixtures; dataset PHASE1/v1.

Expected: Unknown hash with a fixture filename requires manual transcription; corrections remain separate

Actual: Executed assertions completed: Unknown hash with a fixture filename requires manual transcription; corrections remain separate

Command: `docker compose run --rm --no-deps -v D:\DriveMatch/.local/bootstrap.json:/run/bootstrap.json:ro -v D:\DriveMatch/test-results:/evidence -v D:\DriveMatch/tests/documents.mjs:/app/tests/documents.mjs:ro api node tests/documents.mjs`. Time (stage boundary): 2026-10-23T00:04:57.0976346Z → 2026-10-23T00:05:24.0706030Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/document-results.json) ($.results[3]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/8.log).

### R037 — S7-05

Status: **PASS**. Scenario: SC01, SC07, unknown-file fixtures; dataset PHASE1/v1.

Expected: Wrong document type or second purchase cannot override known critical source mismatch

Actual: Executed assertions completed: Wrong document type or second purchase cannot override known critical source mismatch

Command: `docker compose run --rm --no-deps -v D:\DriveMatch/.local/bootstrap.json:/run/bootstrap.json:ro -v D:\DriveMatch/test-results:/evidence -v D:\DriveMatch/tests/documents.mjs:/app/tests/documents.mjs:ro api node tests/documents.mjs`. Time (stage boundary): 2026-10-23T00:04:57.0976346Z → 2026-10-23T00:05:24.0706030Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/document-results.json) ($.results[4]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/8.log).

### R038 — S7-06

Status: **PASS**. Scenario: SC01, SC07, unknown-file fixtures; dataset PHASE1/v1.

Expected: Replacement preserves earlier bytes and invalidates exact-version review and sharing permission

Actual: Executed assertions completed: Replacement preserves earlier bytes and invalidates exact-version review and sharing permission

Command: `docker compose run --rm --no-deps -v D:\DriveMatch/.local/bootstrap.json:/run/bootstrap.json:ro -v D:\DriveMatch/test-results:/evidence -v D:\DriveMatch/tests/documents.mjs:/app/tests/documents.mjs:ro api node tests/documents.mjs`. Time (stage boundary): 2026-10-23T00:04:57.0976346Z → 2026-10-23T00:05:24.0706030Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/document-results.json) ($.results[5]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/8.log).

### R039 — S7-07

Status: **PASS**. Scenario: SC01, SC07, unknown-file fixtures; dataset PHASE1/v1.

Expected: Separate recipient grants; exact field/document projections include dealer only where allowed

Actual: Executed assertions completed: Separate recipient grants; exact field/document projections include dealer only where allowed

Command: `docker compose run --rm --no-deps -v D:\DriveMatch/.local/bootstrap.json:/run/bootstrap.json:ro -v D:\DriveMatch/test-results:/evidence -v D:\DriveMatch/tests/documents.mjs:/app/tests/documents.mjs:ro api node tests/documents.mjs`. Time (stage boundary): 2026-10-23T00:04:57.0976346Z → 2026-10-23T00:05:24.0706030Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/document-results.json) ($.results[6]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/8.log).

### R040 — S7-09

Status: **PASS**. Scenario: SC01, SC07, unknown-file fixtures; dataset PHASE1/v1.

Expected: Regenerated checklist and changed quotation cannot silently reuse old confirmation

Actual: Executed assertions completed: Regenerated checklist and changed quotation cannot silently reuse old confirmation

Command: `docker compose run --rm --no-deps -v D:\DriveMatch/.local/bootstrap.json:/run/bootstrap.json:ro -v D:\DriveMatch/test-results:/evidence -v D:\DriveMatch/tests/documents.mjs:/app/tests/documents.mjs:ro api node tests/documents.mjs`. Time (stage boundary): 2026-10-23T00:04:57.0976346Z → 2026-10-23T00:05:24.0706030Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/document-results.json) ($.results[7]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/8.log).

### R041 — S7-08

Status: **PASS**. Scenario: SC01, SC07, unknown-file fixtures; dataset PHASE1/v1.

Expected: Changed stored hash fails access and preflight; originals restored after isolated corruption check

Actual: Executed assertions completed: Changed stored hash fails access and preflight; originals restored after isolated corruption check

Command: `docker compose run --rm --no-deps -v D:\DriveMatch/.local/bootstrap.json:/run/bootstrap.json:ro -v D:\DriveMatch/test-results:/evidence -v D:\DriveMatch/tests/documents.mjs:/app/tests/documents.mjs:ro api node tests/documents.mjs`. Time (stage boundary): 2026-10-23T00:04:57.0976346Z → 2026-10-23T00:05:24.0706030Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/document-results.json) ($.results[8]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/8.log).

### R042 — T01

Status: **PASS**. Scenario: SC01, SC05, SC05B, SC06, SC07, SC08, SC10; dataset PHASE1/v1.

Expected: named staff session and scoped masters

Actual: Executed assertions completed: named staff session and scoped masters

Command: `npm.cmd run test:api`. Time (stage boundary): 2026-10-23T00:05:24.0722398Z → 2026-10-23T00:07:17.2811192Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/api-results.json) ($.evidence[0]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/9.log).

### R043 — T04,T05

Status: **PASS**. Scenario: SC01, SC05, SC05B, SC06, SC07, SC08, SC10; dataset PHASE1/v1.

Expected: wrong then correct code; reuse rejected; separate identity

Actual: Executed assertions completed: wrong then correct code; reuse rejected; separate identity

Command: `npm.cmd run test:api`. Time (stage boundary): 2026-10-23T00:05:24.0722398Z → 2026-10-23T00:07:17.2811192Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/api-results.json) ($.evidence[1]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/9.log).

### R044 — T07,T09,T10,T11,T13,T14

Status: **PASS**. Scenario: SC01, SC05, SC05B, SC06, SC07, SC08, SC10; dataset PHASE1/v1.

Expected: SC01 quotation, two complete offers, permanent selection

Actual: Executed assertions completed: SC01 quotation, two complete offers, permanent selection

Command: `npm.cmd run test:api`. Time (stage boundary): 2026-10-23T00:05:24.0722398Z → 2026-10-23T00:07:17.2811192Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/api-results.json) ($.evidence[2]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/9.log).

### R045 — T02,T27,T28

Status: **PASS**. Scenario: SC01, SC05, SC05B, SC06, SC07, SC08, SC10; dataset PHASE1/v1.

Expected: cross-tenant purchase and CSRF/origin denial

Actual: Executed assertions completed: cross-tenant purchase and CSRF/origin denial

Command: `npm.cmd run test:api`. Time (stage boundary): 2026-10-23T00:05:24.0722398Z → 2026-10-23T00:07:17.2811192Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/api-results.json) ($.evidence[3]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/9.log).

### R046 — T15,T18,T19,T21

Status: **PASS**. Scenario: SC01, SC05, SC05B, SC06, SC07, SC08, SC10; dataset PHASE1/v1.

Expected: real samples, immutable finalize, scanner and exact review

Actual: Executed assertions completed: real samples, immutable finalize, scanner and exact review

Command: `npm.cmd run test:api`. Time (stage boundary): 2026-10-23T00:05:24.0722398Z → 2026-10-23T00:07:17.2811192Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/api-results.json) ($.evidence[4]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/9.log).

### R047 — T27

Status: **PASS**. Scenario: SC01, SC05, SC05B, SC06, SC07, SC08, SC10; dataset PHASE1/v1.

Expected: cross-tenant preview denied

Actual: Executed assertions completed: cross-tenant preview denied

Command: `npm.cmd run test:api`. Time (stage boundary): 2026-10-23T00:05:24.0722398Z → 2026-10-23T00:07:17.2811192Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/api-results.json) ($.evidence[5]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/9.log).

### R048 — T22,T25,T26

Status: **PASS**. Scenario: SC01, SC05, SC05B, SC06, SC07, SC08, SC10; dataset PHASE1/v1.

Expected: concurrent submit one snapshot/two deliveries; post-submit immutable

Actual: Executed assertions completed: concurrent submit one snapshot/two deliveries; post-submit immutable

Command: `npm.cmd run test:api`. Time (stage boundary): 2026-10-23T00:05:24.0722398Z → 2026-10-23T00:07:17.2811192Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/api-results.json) ($.evidence[6]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/9.log).

### R049 — T23

Status: **PASS**. Scenario: SC01, SC05, SC05B, SC06, SC07, SC08, SC10; dataset PHASE1/v1.

Expected: SC05 independent transport recovery

Actual: Executed assertions completed: SC05 independent transport recovery

Command: `npm.cmd run test:api`. Time (stage boundary): 2026-10-23T00:05:24.0722398Z → 2026-10-23T00:07:17.2811192Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/api-results.json) ($.evidence[7]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/9.log).

### R050 — T23

Status: **PASS**. Scenario: SC01, SC05, SC05B, SC06, SC07, SC08, SC10; dataset PHASE1/v1.

Expected: SC05B independent transport recovery

Actual: Executed assertions completed: SC05B independent transport recovery

Command: `npm.cmd run test:api`. Time (stage boundary): 2026-10-23T00:05:24.0722398Z → 2026-10-23T00:07:17.2811192Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/api-results.json) ($.evidence[8]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/9.log).

### R051 — T24

Status: **PASS**. Scenario: SC01, SC05, SC05B, SC06, SC07, SC08, SC10; dataset PHASE1/v1.

Expected: SC06 independent transport recovery

Actual: Executed assertions completed: SC06 independent transport recovery

Command: `npm.cmd run test:api`. Time (stage boundary): 2026-10-23T00:05:24.0722398Z → 2026-10-23T00:07:17.2811192Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/api-results.json) ($.evidence[9]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/9.log).

### R052 — T07

Status: **PASS**. Scenario: SC01, SC05, SC05B, SC06, SC07, SC08, SC10; dataset PHASE1/v1.

Expected: SC07 two purchases preserve separate references

Actual: Executed assertions completed: SC07 two purchases preserve separate references

Command: `npm.cmd run test:api`. Time (stage boundary): 2026-10-23T00:05:24.0722398Z → 2026-10-23T00:07:17.2811192Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/api-results.json) ($.evidence[10]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/9.log).

### R053 — T03

Status: **PASS**. Scenario: SC01, SC05, SC05B, SC06, SC07, SC08, SC10; dataset PHASE1/v1.

Expected: profile refusal blocks retrieval

Actual: Executed assertions completed: profile refusal blocks retrieval

Command: `npm.cmd run test:api`. Time (stage boundary): 2026-10-23T00:05:24.0722398Z → 2026-10-23T00:07:17.2811192Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/api-results.json) ($.evidence[11]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/9.log).

### R054 — T12

Status: **PASS**. Scenario: SC01, SC05, SC05B, SC06, SC07, SC08, SC10; dataset PHASE1/v1.

Expected: SC08 material quote edit invalidates comparison and preserves reference

Actual: Executed assertions completed: SC08 material quote edit invalidates comparison and preserves reference

Command: `npm.cmd run test:api`. Time (stage boundary): 2026-10-23T00:05:24.0722398Z → 2026-10-23T00:07:17.2811192Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/api-results.json) ($.evidence[12]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/9.log).

### R055 — T11

Status: **PASS**. Scenario: SC01, SC05, SC05B, SC06, SC07, SC08, SC10; dataset PHASE1/v1.

Expected: unknown required fee cannot be selected

Actual: Executed assertions completed: unknown required fee cannot be selected

Command: `npm.cmd run test:api`. Time (stage boundary): 2026-10-23T00:05:24.0722398Z → 2026-10-23T00:07:17.2811192Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/api-results.json) ($.evidence[13]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/9.log).

### R056 — T28

Status: **PASS**. Scenario: SC01, SC05, SC05B, SC06, SC07, SC08, SC10; dataset PHASE1/v1.

Expected: logout immediately revokes saved token

Actual: Executed assertions completed: logout immediately revokes saved token

Command: `npm.cmd run test:api`. Time (stage boundary): 2026-10-23T00:05:24.0722398Z → 2026-10-23T00:07:17.2811192Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/api-results.json) ($.evidence[14]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/9.log).

### R057 — S8-01

Status: **PASS**. Scenario: SC01, SC05, SC05B, controlled fault fixtures; dataset PHASE1/v1.

Expected: Current input, expiry, participation and simulation checks return linked blockers

Actual: Executed assertions completed: Current input, expiry, participation and simulation checks return linked blockers

Command: `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/test-submission.ps1`. Time (stage boundary): 2026-10-23T00:07:17.2821482Z → 2026-10-23T00:08:33.9584802Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/submission-results.json) ($.results[0]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/10.log).

### R058 — S8-02

Status: **PASS**. Scenario: SC01, SC05, SC05B, controlled fault fixtures; dataset PHASE1/v1.

Expected: Destination/version change invalidates approval; unsafe retry policy fails closed

Actual: Executed assertions completed: Destination/version change invalidates approval; unsafe retry policy fails closed

Command: `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/test-submission.ps1`. Time (stage boundary): 2026-10-23T00:07:17.2821482Z → 2026-10-23T00:08:33.9584802Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/submission-results.json) ($.results[1]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/10.log).

### R059 — S8-03

Status: **PASS**. Scenario: SC01, SC05, SC05B, controlled fault fixtures; dataset PHASE1/v1.

Expected: Storage outage and readback hash failure commit no snapshot/event/delivery/history

Actual: Executed assertions completed: Storage outage and readback hash failure commit no snapshot/event/delivery/history

Command: `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/test-submission.ps1`. Time (stage boundary): 2026-10-23T00:07:17.2821482Z → 2026-10-23T00:08:33.9584802Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/submission-results.json) ($.results[2]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/10.log).

### R060 — S8-04

Status: **PASS**. Scenario: SC01, SC05, SC05B, controlled fault fixtures; dataset PHASE1/v1.

Expected: Stale If-Match denied; concurrent tabs/lost response use exactly one snapshot and two jobs

Actual: Executed assertions completed: Stale If-Match denied; concurrent tabs/lost response use exactly one snapshot and two jobs

Command: `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/test-submission.ps1`. Time (stage boundary): 2026-10-23T00:07:17.2821482Z → 2026-10-23T00:08:33.9584802Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/submission-results.json) ($.results[3]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/10.log).

### R061 — S8-05

Status: **PASS**. Scenario: SC01, SC05, SC05B, controlled fault fixtures; dataset PHASE1/v1.

Expected: Corrupt queued payload blocks only that destination; original evidence restored after probe

Actual: Executed assertions completed: Corrupt queued payload blocks only that destination; original evidence restored after probe

Command: `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/test-submission.ps1`. Time (stage boundary): 2026-10-23T00:07:17.2821482Z → 2026-10-23T00:08:33.9584802Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/submission-results.json) ($.results[4]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/10.log).

### R062 — S8-06

Status: **PASS**. Scenario: SC01, SC05, SC05B, controlled fault fixtures; dataset PHASE1/v1.

Expected: Withdraw while queued preserves known acceptance and blocks unsent CRM

Actual: Executed assertions completed: Withdraw while queued preserves known acceptance and blocks unsent CRM

Command: `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/test-submission.ps1`. Time (stage boundary): 2026-10-23T00:07:17.2821482Z → 2026-10-23T00:08:33.9584802Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/submission-results.json) ($.results[5]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/10.log).

### R063 — S8-07

Status: **PASS**. Scenario: SC01, SC05, SC05B, controlled fault fixtures; dataset PHASE1/v1.

Expected: Persisted pending fixture remains pending, not success; stale lease cannot send

Actual: Executed assertions completed: Persisted pending fixture remains pending, not success; stale lease cannot send

Command: `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/test-submission.ps1`. Time (stage boundary): 2026-10-23T00:07:17.2821482Z → 2026-10-23T00:08:33.9584802Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/submission-results.json) ($.results[6]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/10.log).

### R064 — S8-08

Status: **PASS**. Scenario: SC01, SC05, SC05B, controlled fault fixtures; dataset PHASE1/v1.

Expected: Queued job rechecks role permission without altering any existing staff

Actual: Executed assertions completed: Queued job rechecks role permission without altering any existing staff

Command: `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/test-submission.ps1`. Time (stage boundary): 2026-10-23T00:07:17.2821482Z → 2026-10-23T00:08:33.9584802Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/submission-results.json) ($.results[7]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/10.log).

### R065 — S8-09

Status: **PASS**. Scenario: SC01, SC05, SC05B, controlled fault fixtures; dataset PHASE1/v1.

Expected: Approved endpoint changes after freeze block unsent delivery

Actual: Executed assertions completed: Approved endpoint changes after freeze block unsent delivery

Command: `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/test-submission.ps1`. Time (stage boundary): 2026-10-23T00:07:17.2821482Z → 2026-10-23T00:08:33.9584802Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/submission-results.json) ($.results[8]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/10.log).

### R066 — S8-10

Status: **PASS**. Scenario: SC01, SC05, SC05B, controlled fault fixtures; dataset PHASE1/v1.

Expected: CRM/bank independent 5s/30s retries preserve success; manual action cannot bypass backoff

Actual: Executed assertions completed: CRM/bank independent 5s/30s retries preserve success; manual action cannot bypass backoff

Command: `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/test-submission.ps1`. Time (stage boundary): 2026-10-23T00:07:17.2821482Z → 2026-10-23T00:08:33.9584802Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/submission-results.json) ($.results[9]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/10.log).

### R067 — S8-11

Status: **PASS**. Scenario: SC01, SC05, SC05B, controlled fault fixtures; dataset PHASE1/v1.

Expected: Scoped API/CSRF denial and immutable history; database refuses a one-destination commit

Actual: Executed assertions completed: Scoped API/CSRF denial and immutable history; database refuses a one-destination commit

Command: `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/test-submission.ps1`. Time (stage boundary): 2026-10-23T00:07:17.2821482Z → 2026-10-23T00:08:33.9584802Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/submission-results.json) ($.results[10]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/10.log).

### R068 — S8-12

Status: **PASS**. Scenario: SC01, SC05, SC05B, controlled fault fixtures; dataset PHASE1/v1.

Expected: Canonical verification API binds the path ID to the exact active challenge

Actual: Executed assertions completed: Canonical verification API binds the path ID to the exact active challenge

Command: `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/test-submission.ps1`. Time (stage boundary): 2026-10-23T00:07:17.2821482Z → 2026-10-23T00:08:33.9584802Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/submission-results.json) ($.results[11]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/10.log).

### R069 — SCREEN-API-05

Status: **PASS**. Scenario: SC01; dataset PHASE1/v1.

Expected: Frozen document downloads match snapshot bytes; anonymous, foreign-tenant and logged-out access denied

Actual: Executed assertions completed: Frozen document downloads match snapshot bytes; anonymous, foreign-tenant and logged-out access denied

Command: `npx.cmd tsx tests/snapshot-download.ts`. Time (stage boundary): 2026-10-23T00:08:33.9584802Z → 2026-10-23T00:08:36.8679911Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/snapshot-download-results.json) ($.results[0]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/11.log).

### R070 — SCREEN-API-01

Status: **PASS**. Scenario: SC01, branch fixtures; dataset PHASE1/v1.

Expected: Only current active branch assignments are selectable

Actual: Executed assertions completed: Only current active branch assignments are selectable

Command: `docker compose run --rm --no-deps -v D:\DriveMatch/.local/bootstrap.json:/run/bootstrap.json:ro -v D:\DriveMatch/test-results:/evidence -v D:\DriveMatch/tests/screens-api.mjs:/app/tests/screens-api.mjs:ro api node tests/screens-api.mjs`. Time (stage boundary): 2026-10-23T00:08:36.8689905Z → 2026-10-23T00:08:38.5505976Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/screens-api-results.json) ($.results[0]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/12.log).

### R071 — SCREEN-API-02

Status: **PASS**. Scenario: SC01, branch fixtures; dataset PHASE1/v1.

Expected: Branch change requires CSRF, rotates session and retains branch boundaries

Actual: Executed assertions completed: Branch change requires CSRF, rotates session and retains branch boundaries

Command: `docker compose run --rm --no-deps -v D:\DriveMatch/.local/bootstrap.json:/run/bootstrap.json:ro -v D:\DriveMatch/test-results:/evidence -v D:\DriveMatch/tests/screens-api.mjs:/app/tests/screens-api.mjs:ro api node tests/screens-api.mjs`. Time (stage boundary): 2026-10-23T00:08:36.8689905Z → 2026-10-23T00:08:38.5505976Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/screens-api-results.json) ($.results[1]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/12.log).

### R072 — SCREEN-API-03

Status: **PASS**. Scenario: SC01, branch fixtures; dataset PHASE1/v1.

Expected: Search returns a masked contact without contact ciphertext or clear alias

Actual: Executed assertions completed: Search returns a masked contact without contact ciphertext or clear alias

Command: `docker compose run --rm --no-deps -v D:\DriveMatch/.local/bootstrap.json:/run/bootstrap.json:ro -v D:\DriveMatch/test-results:/evidence -v D:\DriveMatch/tests/screens-api.mjs:/app/tests/screens-api.mjs:ro api node tests/screens-api.mjs`. Time (stage boundary): 2026-10-23T00:08:36.8689905Z → 2026-10-23T00:08:38.5505976Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/screens-api-results.json) ($.results[2]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/12.log).

### R073 — SCREEN-API-04

Status: **PASS**. Scenario: SC01, branch fixtures; dataset PHASE1/v1.

Expected: Financial errors identify the input and leave comparison unsaved

Actual: Executed assertions completed: Financial errors identify the input and leave comparison unsaved

Command: `docker compose run --rm --no-deps -v D:\DriveMatch/.local/bootstrap.json:/run/bootstrap.json:ro -v D:\DriveMatch/test-results:/evidence -v D:\DriveMatch/tests/screens-api.mjs:/app/tests/screens-api.mjs:ro api node tests/screens-api.mjs`. Time (stage boundary): 2026-10-23T00:08:36.8689905Z → 2026-10-23T00:08:38.5505976Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/screens-api-results.json) ($.results[3]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/12.log).

### R074 — ARCH01

Status: **PASS**. Scenario: Dataset-wide / no single purchase; dataset PHASE1/v1.

Expected: Nine registered domains, without circular source dependencies

Actual: Executed assertions completed: Nine registered domains, without circular source dependencies

Command: `npm.cmd run test:structure`. Time (stage boundary): 2026-10-23T00:08:38.5515875Z → 2026-10-23T00:08:40.7438741Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/structure-results.json) ($.results[0]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/13.log).

### R075 — ARCH02

Status: **PASS**. Scenario: Dataset-wide / no single purchase; dataset PHASE1/v1.

Expected: Only five Compose services, digest-pinned bases and exact lockfile versions

Actual: Executed assertions completed: Only five Compose services, digest-pinned bases and exact lockfile versions

Command: `npm.cmd run test:structure`. Time (stage boundary): 2026-10-23T00:08:38.5515875Z → 2026-10-23T00:08:40.7438741Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/structure-results.json) ($.results[1]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/13.log).

### R076 — ARCH03

Status: **PASS**. Scenario: Dataset-wide / no single purchase; dataset PHASE1/v1.

Expected: Browser contains no server domain/database imports and keeps same-origin API routing

Actual: Executed assertions completed: Browser contains no server domain/database imports and keeps same-origin API routing

Command: `npm.cmd run test:structure`. Time (stage boundary): 2026-10-23T00:08:38.5515875Z → 2026-10-23T00:08:40.7438741Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/structure-results.json) ($.results[2]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/13.log).

### R077 — ARCH04

Status: **PASS**. Scenario: Dataset-wide / no single purchase; dataset PHASE1/v1.

Expected: Existing method/path contract preserved and domain tags available in live OpenAPI

Actual: Executed assertions completed: Existing method/path contract preserved and domain tags available in live OpenAPI

Command: `npm.cmd run test:structure`. Time (stage boundary): 2026-10-23T00:08:38.5515875Z → 2026-10-23T00:08:40.7438741Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/structure-results.json) ($.results[3]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/13.log).

### R078 — S11-C1

Status: **PASS**. Scenario: Dataset-wide / no single purchase; dataset PHASE1/v1.

Expected: Every actual route retains its request, auth and recovery contract

Actual: Executed assertions completed: Every actual route retains its request, auth and recovery contract

Command: `node tests/openapi.mjs`. Time (stage boundary): 2026-10-23T00:08:40.7477397Z → 2026-10-23T00:08:42.1141282Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/openapi-results.json) ($.results[0]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/14.log).

### R079 — S11-C2

Status: **PASS**. Scenario: Dataset-wide / no single purchase; dataset PHASE1/v1.

Expected: Documented header idempotency and required draft inputs match the API

Actual: Executed assertions completed: Documented header idempotency and required draft inputs match the API

Command: `node tests/openapi.mjs`. Time (stage boundary): 2026-10-23T00:08:40.7477397Z → 2026-10-23T00:08:42.1141282Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/openapi-results.json) ($.results[1]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/14.log).

### R080 — S11-C3

Status: **PASS**. Scenario: Dataset-wide / no single purchase; dataset PHASE1/v1.

Expected: Documented consent, money and stale-version constraints match real workflow

Actual: Executed assertions completed: Documented consent, money and stale-version constraints match real workflow

Command: `node tests/openapi.mjs`. Time (stage boundary): 2026-10-23T00:08:40.7477397Z → 2026-10-23T00:08:42.1141282Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/openapi-results.json) ($.results[2]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/14.log).

### R081 — S11-C4

Status: **PASS**. Scenario: Dataset-wide / no single purchase; dataset PHASE1/v1.

Expected: Published docs do not bypass auth, CSRF, safety or preflight

Actual: Executed assertions completed: Published docs do not bypass auth, CSRF, safety or preflight

Command: `node tests/openapi.mjs`. Time (stage boundary): 2026-10-23T00:08:40.7477397Z → 2026-10-23T00:08:42.1141282Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/openapi-results.json) ($.results[3]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/14.log).

### R082 — S9-01

Status: **PASS**. Scenario: SC01, boundary fixtures; dataset PHASE1/v1.

Expected: Non-owner/non-bypass runtime, forced RLS and tenant-safe foreign keys

Actual: Executed assertions completed: Non-owner/non-bypass runtime, forced RLS and tenant-safe foreign keys

Command: `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/test-security.ps1`. Time (stage boundary): 2026-10-23T00:08:42.1156976Z → 2026-10-23T00:08:55.9507498Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/security-results.json) ($.results[0]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/15.log).

### R083 — S9-02

Status: **PASS**. Scenario: SC01, boundary fixtures; dataset PHASE1/v1.

Expected: Concurrent pooled transaction contexts reset after commit and rollback

Actual: Executed assertions completed: Concurrent pooled transaction contexts reset after commit and rollback

Command: `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/test-security.ps1`. Time (stage boundary): 2026-10-23T00:08:42.1156976Z → 2026-10-23T00:08:55.9507498Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/security-results.json) ($.results[1]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/15.log).

### R084 — S9-03

Status: **PASS**. Scenario: SC01, boundary fixtures; dataset PHASE1/v1.

Expected: Server assignment beats tenant/branch claims; parameterized search; private files

Actual: Executed assertions completed: Server assignment beats tenant/branch claims; parameterized search; private files

Command: `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/test-security.ps1`. Time (stage boundary): 2026-10-23T00:08:42.1156976Z → 2026-10-23T00:08:55.9507498Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/security-results.json) ($.results[2]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/15.log).

### R085 — S9-04

Status: **PASS**. Scenario: SC01, boundary fixtures; dataset PHASE1/v1.

Expected: Session expiry/logout and business-transaction recheck; account/assignment invalidation

Actual: Executed assertions completed: Session expiry/logout and business-transaction recheck; account/assignment invalidation

Command: `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/test-security.ps1`. Time (stage boundary): 2026-10-23T00:08:42.1156976Z → 2026-10-23T00:08:55.9507498Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/security-results.json) ($.results[3]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/15.log).

### R086 — S9-05

Status: **PASS**. Scenario: SC01, boundary fixtures; dataset PHASE1/v1.

Expected: Origin, CSRF and expired private helper access fail closed

Actual: Executed assertions completed: Origin, CSRF and expired private helper access fail closed

Command: `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/test-security.ps1`. Time (stage boundary): 2026-10-23T00:08:42.1156976Z → 2026-10-23T00:08:55.9507498Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/security-results.json) ($.results[4]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/15.log).

### R087 — S9-06

Status: **PASS**. Scenario: SC01, boundary fixtures; dataset PHASE1/v1.

Expected: Worker resolves its own tenant record before opening bytes

Actual: Executed assertions completed: Worker resolves its own tenant record before opening bytes

Command: `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/test-security.ps1`. Time (stage boundary): 2026-10-23T00:08:42.1156976Z → 2026-10-23T00:08:55.9507498Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/security-results.json) ($.results[5]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/15.log).

### R088 — S9-07

Status: **PASS**. Scenario: SC01, boundary fixtures; dataset PHASE1/v1.

Expected: API and worker reject production/live modes; malformed keys and endpoint configuration

Actual: Executed assertions completed: API and worker reject production/live modes; malformed keys and endpoint configuration

Command: `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/test-security.ps1`. Time (stage boundary): 2026-10-23T00:08:42.1156976Z → 2026-10-23T00:08:55.9507498Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/security-results.json) ($.results[6]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/15.log).

### R089 — S9-08

Status: **PASS**. Scenario: SC01, boundary fixtures; dataset PHASE1/v1.

Expected: Audit allowlist excludes canary credentials, OTP, links and financial details

Actual: Executed assertions completed: Audit allowlist excludes canary credentials, OTP, links and financial details

Command: `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/test-security.ps1`. Time (stage boundary): 2026-10-23T00:08:42.1156976Z → 2026-10-23T00:08:55.9507498Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/security-results.json) ($.results[7]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/15.log).

### R090 — S9-H1

Status: **PASS**. Scenario: boundary fixtures; dataset PHASE1/v1.

Expected: Initializer preserves all key/credential bytes and private Windows ACLs

Actual: Executed assertions completed: Initializer preserves all key/credential bytes and private Windows ACLs

Command: `node tests/security-host.mjs`. Time (stage boundary): 2026-10-23T00:08:55.9528839Z → 2026-10-23T00:09:02.5619729Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/security-host-results.json) ($.results[0]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/16.log).

### R091 — S9-H2

Status: **PASS**. Scenario: boundary fixtures; dataset PHASE1/v1.

Expected: Source control and built images exclude private settings/credentials

Actual: Executed assertions completed: Source control and built images exclude private settings/credentials

Command: `node tests/security-host.mjs`. Time (stage boundary): 2026-10-23T00:08:55.9528839Z → 2026-10-23T00:09:02.5619729Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/security-host-results.json) ($.results[1]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/16.log).

### R092 — S9-H3

Status: **PASS**. Scenario: boundary fixtures; dataset PHASE1/v1.

Expected: Canary request data absent from actual application/worker logs

Actual: Executed assertions completed: Canary request data absent from actual application/worker logs

Command: `node tests/security-host.mjs`. Time (stage boundary): 2026-10-23T00:08:55.9528839Z → 2026-10-23T00:09:02.5619729Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/security-host-results.json) ($.results[2]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/16.log).

### R093 — S9-H4

Status: **PASS**. Scenario: boundary fixtures; dataset PHASE1/v1.

Expected: Every protected REST method/path rejects an anonymous request

Actual: Executed assertions completed: Every protected REST method/path rejects an anonymous request

Command: `node tests/security-host.mjs`. Time (stage boundary): 2026-10-23T00:08:55.9528839Z → 2026-10-23T00:09:02.5619729Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/security-host-results.json) ($.results[3]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/16.log).

### R094 — T02

Status: **PASS**. Scenario: SC04, boundary fixtures; dataset PHASE1/v1.

Expected: non-bypass runtime RLS and pooled tenant contexts

Actual: Executed assertions completed: non-bypass runtime RLS and pooled tenant contexts

Command: `docker compose run --rm --no-deps -v D:\DriveMatch/.local/bootstrap.json:/run/bootstrap.json:ro -v D:\DriveMatch/test-results:/evidence -v D:\DriveMatch/tests/deep.mjs:/app/tests/deep.mjs:ro api node tests/deep.mjs`. Time (stage boundary): 2026-10-23T00:09:02.5635978Z → 2026-10-23T00:09:06.1243451Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/deep-results.json) ($.results[0]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/17.log).

### R095 — T04,T05

Status: **PASS**. Scenario: SC04, boundary fixtures; dataset PHASE1/v1.

Expected: expired, locked and superseded OTP challenges fail closed

Actual: Executed assertions completed: expired, locked and superseded OTP challenges fail closed

Command: `docker compose run --rm --no-deps -v D:\DriveMatch/.local/bootstrap.json:/run/bootstrap.json:ro -v D:\DriveMatch/test-results:/evidence -v D:\DriveMatch/tests/deep.mjs:/app/tests/deep.mjs:ro api node tests/deep.mjs`. Time (stage boundary): 2026-10-23T00:09:02.5635978Z → 2026-10-23T00:09:06.1243451Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/deep-results.json) ($.results[1]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/17.log).

### R096 — T01,T02,T28

Status: **PASS**. Scenario: SC04, boundary fixtures; dataset PHASE1/v1.

Expected: current assignment, branch tamper, expiry and logout checks

Actual: Executed assertions completed: current assignment, branch tamper, expiry and logout checks

Command: `docker compose run --rm --no-deps -v D:\DriveMatch/.local/bootstrap.json:/run/bootstrap.json:ro -v D:\DriveMatch/test-results:/evidence -v D:\DriveMatch/tests/deep.mjs:/app/tests/deep.mjs:ro api node tests/deep.mjs`. Time (stage boundary): 2026-10-23T00:09:02.5635978Z → 2026-10-23T00:09:06.1243451Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/deep-results.json) ($.results[2]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/17.log).

### R097 — T08,T09,T10,T29

Status: **PASS**. Scenario: SC04, boundary fixtures; dataset PHASE1/v1.

Expected: quote expiry, invalid arithmetic and stale row version

Actual: Executed assertions completed: quote expiry, invalid arithmetic and stale row version

Command: `docker compose run --rm --no-deps -v D:\DriveMatch/.local/bootstrap.json:/run/bootstrap.json:ro -v D:\DriveMatch/test-results:/evidence -v D:\DriveMatch/tests/deep.mjs:/app/tests/deep.mjs:ro api node tests/deep.mjs`. Time (stage boundary): 2026-10-23T00:09:02.5635978Z → 2026-10-23T00:09:06.1243451Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/deep-results.json) ($.results[3]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/17.log).

### R098 — T16,T17

Status: **PASS**. Scenario: SC04, boundary fixtures; dataset PHASE1/v1.

Expected: real ClamAV benign/EICAR and fail-closed stale/outage/malformed limits

Actual: Executed assertions completed: real ClamAV benign/EICAR and fail-closed stale/outage/malformed limits

Command: `docker compose run --rm --no-deps -v D:\DriveMatch/.local/bootstrap.json:/run/bootstrap.json:ro -v D:\DriveMatch/test-results:/evidence -v D:\DriveMatch/tests/deep.mjs:/app/tests/deep.mjs:ro api node tests/deep.mjs`. Time (stage boundary): 2026-10-23T00:09:02.5635978Z → 2026-10-23T00:09:06.1243451Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/deep-results.json) ($.results[4]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/17.log).

### R099 — T15,T16,T17,T21

Status: **PASS**. Scenario: SC04, boundary fixtures; dataset PHASE1/v1.

Expected: interrupted upload, path traversal, false MIME stays out of OCR/preview

Actual: Executed assertions completed: interrupted upload, path traversal, false MIME stays out of OCR/preview

Command: `docker compose run --rm --no-deps -v D:\DriveMatch/.local/bootstrap.json:/run/bootstrap.json:ro -v D:\DriveMatch/test-results:/evidence -v D:\DriveMatch/tests/deep.mjs:/app/tests/deep.mjs:ro api node tests/deep.mjs`. Time (stage boundary): 2026-10-23T00:09:02.5635978Z → 2026-10-23T00:09:06.1243451Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/deep-results.json) ($.results[5]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/17.log).

### R100 — T34

Status: **PASS**. Scenario: SC04, boundary fixtures; dataset PHASE1/v1.

Expected: disabled or mismatched dataset blocks creation and dependent actions

Actual: Executed assertions completed: disabled or mismatched dataset blocks creation and dependent actions

Command: `docker compose run --rm --no-deps -v D:\DriveMatch/.local/bootstrap.json:/run/bootstrap.json:ro -v D:\DriveMatch/test-results:/evidence -v D:\DriveMatch/tests/deep.mjs:/app/tests/deep.mjs:ro api node tests/deep.mjs`. Time (stage boundary): 2026-10-23T00:09:02.5635978Z → 2026-10-23T00:09:06.1243451Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/deep-results.json) ($.results[6]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/17.log).

### R101 — T34

Status: **PASS**. Scenario: SC04, boundary fixtures; dataset PHASE1/v1.

Expected: production/environment flags fail closed in shared domain boundary

Actual: Executed assertions completed: production/environment flags fail closed in shared domain boundary

Command: `docker compose run --rm --no-deps -v D:\DriveMatch/.local/bootstrap.json:/run/bootstrap.json:ro -v D:\DriveMatch/test-results:/evidence -v D:\DriveMatch/tests/deep.mjs:/app/tests/deep.mjs:ro api node tests/deep.mjs`. Time (stage boundary): 2026-10-23T00:09:02.5635978Z → 2026-10-23T00:09:06.1243451Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/deep-results.json) ($.results[7]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/17.log).

### R102 — T36

Status: **PASS**. Scenario: SC04, boundary fixtures; dataset PHASE1/v1.

Expected: audit stores no demo OTP or credential values

Actual: Executed assertions completed: audit stores no demo OTP or credential values

Command: `docker compose run --rm --no-deps -v D:\DriveMatch/.local/bootstrap.json:/run/bootstrap.json:ro -v D:\DriveMatch/test-results:/evidence -v D:\DriveMatch/tests/deep.mjs:/app/tests/deep.mjs:ro api node tests/deep.mjs`. Time (stage boundary): 2026-10-23T00:09:02.5635978Z → 2026-10-23T00:09:06.1243451Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/deep-results.json) ($.results[8]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/17.log).

### R103 — T19,T20

Status: **PASS**. Scenario: SC01, SC06, SC07; dataset PHASE1/v1.

Expected: wrong purchase cannot be reassigned by editing critical OCR fields; replacement supersedes old match

Actual: Executed assertions completed: wrong purchase cannot be reassigned by editing critical OCR fields; replacement supersedes old match

Command: `npx.cmd tsx tests/lifecycle.ts`. Time (stage boundary): 2026-10-23T00:09:06.1263446Z → 2026-10-23T00:09:41.3219601Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/lifecycle-results.json) ($.results[0]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/18.log).

### R104 — T38

Status: **PASS**. Scenario: SC01, SC06, SC07; dataset PHASE1/v1.

Expected: withdrawal while queued blocks both unsent destinations

Actual: Executed assertions completed: withdrawal while queued blocks both unsent destinations

Command: `npx.cmd tsx tests/lifecycle.ts`. Time (stage boundary): 2026-10-23T00:09:06.1263446Z → 2026-10-23T00:09:41.3219601Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/lifecycle-results.json) ($.results[1]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/18.log).

### R105 — T35,T24

Status: **PASS**. Scenario: SC01, SC06, SC07; dataset PHASE1/v1.

Expected: actual worker termination after lease claim and stable receipt reconciliation

Actual: Executed assertions completed: actual worker termination after lease claim and stable receipt reconciliation

Command: `npx.cmd tsx tests/lifecycle.ts`. Time (stage boundary): 2026-10-23T00:09:06.1263446Z → 2026-10-23T00:09:41.3219601Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/lifecycle-results.json) ($.results[2]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/18.log).

### R106 — T14,T22

Status: **PASS**. Scenario: SC01, SC02, SC03, SC07; dataset PHASE1/v1.

Expected: concurrent draft idempotency and input-key conflict

Actual: Executed assertions completed: concurrent draft idempotency and input-key conflict

Command: `npx.cmd tsx tests/acceptance.ts`. Time (stage boundary): 2026-10-23T00:09:41.3239656Z → 2026-10-23T00:10:06.7738012Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/acceptance-results.json) ($.results[0]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/19.log).

### R107 — T04,T13

Status: **PASS**. Scenario: SC01, SC02, SC03, SC07; dataset PHASE1/v1.

Expected: SC02 deterministic verification failure and SC03 all participating outcomes

Actual: Executed assertions completed: SC02 deterministic verification failure and SC03 all participating outcomes

Command: `npx.cmd tsx tests/acceptance.ts`. Time (stage boundary): 2026-10-23T00:09:41.3239656Z → 2026-10-23T00:10:06.7738012Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/acceptance-results.json) ($.results[1]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/19.log).

### R108 — T06,T07,T12

Status: **PASS**. Scenario: SC01, SC02, SC03, SC07; dataset PHASE1/v1.

Expected: declared version preserves source; unknown amounts and two-purchase stale selections

Actual: Executed assertions completed: declared version preserves source; unknown amounts and two-purchase stale selections

Command: `npx.cmd tsx tests/acceptance.ts`. Time (stage boundary): 2026-10-23T00:09:41.3239656Z → 2026-10-23T00:10:06.7738012Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/acceptance-results.json) ($.results[2]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/19.log).

### R109 — T08

Status: **PASS**. Scenario: SC01, SC02, SC03, SC07; dataset PHASE1/v1.

Expected: disabled brand and expired source cannot create a quotation

Actual: Executed assertions completed: disabled brand and expired source cannot create a quotation

Command: `npx.cmd tsx tests/acceptance.ts`. Time (stage boundary): 2026-10-23T00:09:41.3239656Z → 2026-10-23T00:10:06.7738012Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/acceptance-results.json) ($.results[3]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/19.log).

### R110 — T33

Status: **PASS**. Scenario: SC01, SC02, SC03, SC07; dataset PHASE1/v1.

Expected: persisted reference/name/contact search, pagination and scoped dashboard counts

Actual: Executed assertions completed: persisted reference/name/contact search, pagination and scoped dashboard counts

Command: `npx.cmd tsx tests/acceptance.ts`. Time (stage boundary): 2026-10-23T00:09:41.3239656Z → 2026-10-23T00:10:06.7738012Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/acceptance-results.json) ($.results[4]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/19.log).

### R111 — T35

Status: **PASS**. Scenario: SC01, SC02, SC03, SC07; dataset PHASE1/v1.

Expected: three-attempt exhausted job performs receipt lookup but never creates a fourth request

Actual: Executed assertions completed: three-attempt exhausted job performs receipt lookup but never creates a fourth request

Command: `npx.cmd tsx tests/acceptance.ts`. Time (stage boundary): 2026-10-23T00:09:41.3239656Z → 2026-10-23T00:10:06.7738012Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/acceptance-results.json) ($.results[5]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/19.log).

### R112 — T28,T36,T39

Status: **PASS**. Scenario: SC01, SC02, SC03, SC07; dataset PHASE1/v1.

Expected: untrusted input stays text and credentials/canary absent from service logs

Actual: Executed assertions completed: untrusted input stays text and credentials/canary absent from service logs

Command: `npx.cmd tsx tests/acceptance.ts`. Time (stage boundary): 2026-10-23T00:09:41.3239656Z → 2026-10-23T00:10:06.7738012Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/acceptance-results.json) ($.results[6]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/19.log).

### R113 — CONTRACT

Status: **PASS**. Scenario: SC01, SC02, SC03, SC07; dataset PHASE1/v1.

Expected: OpenAPI and explicit session/dashboard contracts available

Actual: Executed assertions completed: OpenAPI and explicit session/dashboard contracts available

Command: `npx.cmd tsx tests/acceptance.ts`. Time (stage boundary): 2026-10-23T00:09:41.3239656Z → 2026-10-23T00:10:06.7738012Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/acceptance-results.json) ($.results[7]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/19.log).

### R114 — SEED09

Status: **PASS**. Scenario: SC01, SC07; dataset PHASE1/v1.

Expected: Minimum context before durable creation; retry is one purchase; existing customer gets another purchase

Actual: Executed assertions completed: Minimum context before durable creation; retry is one purchase; existing customer gets another purchase

Command: `npx.cmd tsx tests/seed-journey.ts`. Time (stage boundary): 2026-10-23T00:10:06.7788023Z → 2026-10-23T00:10:20.2845544Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/seed-journey-results.json) ($.results[0]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/20.log).

### R115 — SEED10

Status: **PASS**. Scenario: SC01, SC07; dataset PHASE1/v1.

Expected: Concurrent declared-income edits create two audited profile versions and never change the master

Actual: Executed assertions completed: Concurrent declared-income edits create two audited profile versions and never change the master

Command: `npx.cmd tsx tests/seed-journey.ts`. Time (stage boundary): 2026-10-23T00:10:06.7788023Z → 2026-10-23T00:10:20.2845544Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/seed-journey-results.json) ($.results[1]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/20.log).

### R116 — SEED11

Status: **PASS**. Scenario: SC01, SC07; dataset PHASE1/v1.

Expected: Persisted evaluations and both accepted destination receipts identify exact scenario behavior

Actual: Executed assertions completed: Persisted evaluations and both accepted destination receipts identify exact scenario behavior

Command: `npx.cmd tsx tests/seed-journey.ts`. Time (stage boundary): 2026-10-23T00:10:06.7788023Z → 2026-10-23T00:10:20.2845544Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/seed-journey-results.json) ($.results[2]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/20.log).

### R117 — SEED12

Status: **PASS**. Scenario: SC01, SC07; dataset PHASE1/v1.

Expected: Inactive branch configuration exposes no scenarios and cannot create a draft; no fallback

Actual: Executed assertions completed: Inactive branch configuration exposes no scenarios and cannot create a draft; no fallback

Command: `npx.cmd tsx tests/seed-journey.ts`. Time (stage boundary): 2026-10-23T00:10:06.7788023Z → 2026-10-23T00:10:20.2845544Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/seed-journey-results.json) ($.results[3]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/20.log).

### R118 — S12-DEMO1

Status: **PASS**. Scenario: SC01; dataset PHASE1/v1.

Expected: Complete, refresh, log in again and reopen one immutable lead with exact original files

Actual: {"reference":"DM-2026-000592","documents":3,"deliveries":[{"id":"d644c768-56c9-4d58-85ff-edfed09def8b","target":"BANK","state":"SIMULATED_SENT","attempts":1,"receipt":"SIM-BANK-ed595af4-f15","payloadHash":"ad4bc30097261f56d67752b7ec7fdabd4f7a9ad19c18eafca39c960e0e6b78b4"},{"id":"5d63c7bc-cda2-40e4-ac7d-552106461873","target":"CRM","state":"SIMULATED_SENT","attempts":1,"receipt":"SIM-CRM-f9ce1087-168","payloadHash":"b58ef881f2d4d1031c1f4c19b30882e46de29ebc0f12fdf29c137f582f1f17da"}]}

Command: `npx.cmd tsx tests/scenario-demonstration.ts`. Time (assertion): 2026-10-23T00:10:22.923Z → 2026-10-23T00:10:30.617Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/demonstration-results.json) ($.results[0]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/21.log).

### R119 — S12-DEMO2

Status: **PASS**. Scenario: SC05; dataset PHASE1/v1.

Expected: Retry only the failed destination; accepted peer identity/receipt/attempts stay unchanged

Actual: {"reference":"DM-2026-000593","retried":"CRM","scheduledRetry":"2026-10-23T00:10:41.562Z","unchangedPeer":"BANK","deliveries":[{"id":"094ceab8-6fce-4119-8775-be10d866f9ce","target":"BANK","state":"SIMULATED_SENT","attempts":1,"receipt":"SIM-BANK-8257c994-135","payloadHash":"49eec8c40151de69af9422b8b28b8ba84d100112e736f2c11bed89f24caac919"},{"id":"f7bdf9c1-b4fc-49bc-b1c1-166d82c7b02c","target":"CRM","state":"SIMULATED_SENT","attempts":3,"receipt":"SIM-CRM-28443486-937","payloadHash":"a762969c3ecac45c18b08cdf48e5c506f9900bb72bc5c6423762068588735821"}]}

Command: `npx.cmd tsx tests/scenario-demonstration.ts`. Time (assertion): 2026-10-23T00:10:30.617Z → 2026-10-23T00:11:13.022Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/demonstration-results.json) ($.results[1]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/21.log).

### R120 — S12-DEMO3

Status: **PASS**. Scenario: SC05B; dataset PHASE1/v1.

Expected: Retry only the failed destination; accepted peer identity/receipt/attempts stay unchanged

Actual: {"reference":"DM-2026-000594","retried":"BANK","scheduledRetry":"2026-10-23T00:11:24.812Z","unchangedPeer":"CRM","deliveries":[{"id":"174c61e7-7884-46b2-a8a2-25f48f58204f","target":"BANK","state":"SIMULATED_SENT","attempts":3,"receipt":"SIM-BANK-882a06cf-9ab","payloadHash":"77dedce5e0aa30d07a67f25b16f7978637249b55fabfb52a55ad8ac679026152"},{"id":"ad0006fe-53cb-4c05-a590-3b4bbd253afe","target":"CRM","state":"SIMULATED_SENT","attempts":1,"receipt":"SIM-CRM-ab1f02a1-b6c","payloadHash":"89f3dcdfa229975e503807b09c4ec1a21c0cd31c6e469d6273f71e1a591ebfd3"}]}

Command: `npx.cmd tsx tests/scenario-demonstration.ts`. Time (assertion): 2026-10-23T00:11:13.022Z → 2026-10-23T00:11:57.923Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/demonstration-results.json) ($.results[2]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/21.log).

### R121 — S12-COHORT

Status: **PASS**. Scenario: SC01/SC05/SC05B; dataset PHASE1/v1.

Expected: Dashboard and paginated list exactly match the same branch database cohort

Actual: {"branch":"cbc5851f-67cc-4408-a9ce-e86fafbd9259","counts":{"LEAD_CREATED":178,"SUBMITTED":239,"DRAFT":65,"WITHDRAWN":15,"VERIFIED":19,"QUOTED":42,"PROFILE_READY":6},"total":564}

Command: `npx.cmd tsx tests/scenario-demonstration.ts`. Time (assertion): 2026-10-23T00:11:57.923Z → 2026-10-23T00:12:00.466Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/demonstration-results.json) ($.results[3]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/21.log).

### R122 — S12-SC09

Status: **PASS**. Scenario: SC09; dataset PHASE1/v1.

Expected: Named boundary scenario stays private to its tenant

Actual: {"crossTenantReadsDenied":2,"scenario":"SC09"}

Command: `npx.cmd tsx tests/scenario-demonstration.ts`. Time (assertion): 2026-10-23T00:12:00.466Z → 2026-10-23T00:12:00.615Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/demonstration-results.json) ($.results[4]); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/21.log).

### R123 — FIREFOX-LAUNCH

Status: **BLOCKED**. Scenario: No customer fixture; dataset PHASE1/v1.

Expected: Installed engine launches; actual application journeys required separately

Actual: browserType.launch: spawn UNKNOWN

Command: `node tests/firefox-probe.mjs`. Time (stage boundary): 2026-10-23T00:12:00.6792002Z → 2026-10-23T00:12:01.4806891Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/firefox-probe.json) ($); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/22.log).

### R124 — chromium / S01 authorized branch choice, switch and expired-session recovery

Status: **PASS**. Scenario: SC01 + browser fault fixtures; dataset PHASE1/v1.

Expected: S01 authorized branch choice, switch and expired-session recovery

Actual: Executed assertions completed: S01 authorized branch choice, switch and expired-session recovery

Command: `npx.cmd playwright test --project=chromium --project=webkit`. Time (assertion): 2026-10-23T00:12:04.853Z → 2026-10-23T00:18:17.5146326Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/browser-results.json) (Playwright specs/tests/results); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/23.log).

### R125 — webkit / S01 authorized branch choice, switch and expired-session recovery

Status: **PASS**. Scenario: SC01 + browser fault fixtures; dataset PHASE1/v1.

Expected: S01 authorized branch choice, switch and expired-session recovery

Actual: Executed assertions completed: S01 authorized branch choice, switch and expired-session recovery

Command: `npx.cmd playwright test --project=chromium --project=webkit`. Time (assertion): 2026-10-23T00:14:51.417Z → 2026-10-23T00:18:17.5146326Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/browser-results.json) (Playwright specs/tests/results); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/23.log).

### R126 — chromium / S7-UI1 interrupted finalize retries the same persisted version

Status: **PASS**. Scenario: SC01 + browser fault fixtures; dataset PHASE1/v1.

Expected: S7-UI1 interrupted finalize retries the same persisted version

Actual: Executed assertions completed: S7-UI1 interrupted finalize retries the same persisted version

Command: `npx.cmd playwright test --project=chromium --project=webkit`. Time (assertion): 2026-10-23T00:12:09.109Z → 2026-10-23T00:18:17.5146326Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/browser-results.json) (Playwright specs/tests/results); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/23.log).

### R127 — chromium / S7-UI2 simulated media tracks stop on capture/cancel/navigation/logout and late encoding cannot upload

Status: **PASS**. Scenario: SC01 + browser fault fixtures; dataset PHASE1/v1.

Expected: S7-UI2 simulated media tracks stop on capture/cancel/navigation/logout and late encoding cannot upload

Actual: Executed assertions completed: S7-UI2 simulated media tracks stop on capture/cancel/navigation/logout and late encoding cannot upload

Command: `npx.cmd playwright test --project=chromium --project=webkit`. Time (assertion): 2026-10-23T00:12:15.143Z → 2026-10-23T00:18:17.5146326Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/browser-results.json) (Playwright specs/tests/results); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/23.log).

### R128 — webkit / S7-UI1 interrupted finalize retries the same persisted version

Status: **PASS**. Scenario: SC01 + browser fault fixtures; dataset PHASE1/v1.

Expected: S7-UI1 interrupted finalize retries the same persisted version

Actual: Executed assertions completed: S7-UI1 interrupted finalize retries the same persisted version

Command: `npx.cmd playwright test --project=chromium --project=webkit`. Time (assertion): 2026-10-23T00:14:57.167Z → 2026-10-23T00:18:17.5146326Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/browser-results.json) (Playwright specs/tests/results); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/23.log).

### R129 — webkit / S7-UI2 simulated media tracks stop on capture/cancel/navigation/logout and late encoding cannot upload

Status: **NOT_RUN**. Scenario: SC01 + browser fault fixtures; dataset PHASE1/v1.

Expected: S7-UI2 simulated media tracks stop on capture/cancel/navigation/logout and late encoding cannot upload

Actual: Explicitly skipped; no assertion execution

Command: `npx.cmd playwright test --project=chromium --project=webkit`. Time (assertion): 2026-10-23T00:15:00.952Z → 2026-10-23T00:18:17.5146326Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/browser-results.json) (Playwright specs/tests/results); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/23.log).

### R130 — chromium / S01–S13 presenter journey 390x844, responsive layouts and logout

Status: **PASS**. Scenario: SC01 + browser fault fixtures; dataset PHASE1/v1.

Expected: S01–S13 presenter journey 390x844, responsive layouts and logout

Actual: Executed assertions completed: S01–S13 presenter journey 390x844, responsive layouts and logout

Command: `npx.cmd playwright test --project=chromium --project=webkit`. Time (assertion): 2026-10-23T00:12:23.143Z → 2026-10-23T00:18:17.5146326Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/browser-results.json) (Playwright specs/tests/results); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/23.log).

### R131 — chromium / S01–S13 presenter journey 768x1024, responsive layouts and logout

Status: **PASS**. Scenario: SC01 + browser fault fixtures; dataset PHASE1/v1.

Expected: S01–S13 presenter journey 768x1024, responsive layouts and logout

Actual: Executed assertions completed: S01–S13 presenter journey 768x1024, responsive layouts and logout

Command: `npx.cmd playwright test --project=chromium --project=webkit`. Time (assertion): 2026-10-23T00:12:47.485Z → 2026-10-23T00:18:17.5146326Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/browser-results.json) (Playwright specs/tests/results); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/23.log).

### R132 — chromium / S01–S13 presenter journey 1024x768, responsive layouts and logout

Status: **PASS**. Scenario: SC01 + browser fault fixtures; dataset PHASE1/v1.

Expected: S01–S13 presenter journey 1024x768, responsive layouts and logout

Actual: Executed assertions completed: S01–S13 presenter journey 1024x768, responsive layouts and logout

Command: `npx.cmd playwright test --project=chromium --project=webkit`. Time (assertion): 2026-10-23T00:13:12.190Z → 2026-10-23T00:18:17.5146326Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/browser-results.json) (Playwright specs/tests/results); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/23.log).

### R133 — chromium / S01–S13 presenter journey 1440x900, responsive layouts and logout

Status: **PASS**. Scenario: SC01 + browser fault fixtures; dataset PHASE1/v1.

Expected: S01–S13 presenter journey 1440x900, responsive layouts and logout

Actual: Executed assertions completed: S01–S13 presenter journey 1440x900, responsive layouts and logout

Command: `npx.cmd playwright test --project=chromium --project=webkit`. Time (assertion): 2026-10-23T00:13:36.567Z → 2026-10-23T00:18:17.5146326Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/browser-results.json) (Playwright specs/tests/results); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/23.log).

### R134 — chromium / S01–S13 presenter journey 1920x1080, responsive layouts and logout

Status: **PASS**. Scenario: SC01 + browser fault fixtures; dataset PHASE1/v1.

Expected: S01–S13 presenter journey 1920x1080, responsive layouts and logout

Actual: Executed assertions completed: S01–S13 presenter journey 1920x1080, responsive layouts and logout

Command: `npx.cmd playwright test --project=chromium --project=webkit`. Time (assertion): 2026-10-23T00:14:01.601Z → 2026-10-23T00:18:17.5146326Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/browser-results.json) (Playwright specs/tests/results); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/23.log).

### R135 — webkit / S01–S13 presenter journey 390x844, responsive layouts and logout

Status: **PASS**. Scenario: SC01 + browser fault fixtures; dataset PHASE1/v1.

Expected: S01–S13 presenter journey 390x844, responsive layouts and logout

Actual: Executed assertions completed: S01–S13 presenter journey 390x844, responsive layouts and logout

Command: `npx.cmd playwright test --project=chromium --project=webkit`. Time (assertion): 2026-10-23T00:15:01.143Z → 2026-10-23T00:18:17.5146326Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/browser-results.json) (Playwright specs/tests/results); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/23.log).

### R136 — webkit / S01–S13 presenter journey 768x1024, responsive layouts and logout

Status: **PASS**. Scenario: SC01 + browser fault fixtures; dataset PHASE1/v1.

Expected: S01–S13 presenter journey 768x1024, responsive layouts and logout

Actual: Executed assertions completed: S01–S13 presenter journey 768x1024, responsive layouts and logout

Command: `npx.cmd playwright test --project=chromium --project=webkit`. Time (assertion): 2026-10-23T00:15:33.813Z → 2026-10-23T00:18:17.5146326Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/browser-results.json) (Playwright specs/tests/results); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/23.log).

### R137 — webkit / S01–S13 presenter journey 1024x768, responsive layouts and logout

Status: **PASS**. Scenario: SC01 + browser fault fixtures; dataset PHASE1/v1.

Expected: S01–S13 presenter journey 1024x768, responsive layouts and logout

Actual: Executed assertions completed: S01–S13 presenter journey 1024x768, responsive layouts and logout

Command: `npx.cmd playwright test --project=chromium --project=webkit`. Time (assertion): 2026-10-23T00:16:05.865Z → 2026-10-23T00:18:17.5146326Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/browser-results.json) (Playwright specs/tests/results); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/23.log).

### R138 — webkit / S01–S13 presenter journey 1440x900, responsive layouts and logout

Status: **PASS**. Scenario: SC01 + browser fault fixtures; dataset PHASE1/v1.

Expected: S01–S13 presenter journey 1440x900, responsive layouts and logout

Actual: Executed assertions completed: S01–S13 presenter journey 1440x900, responsive layouts and logout

Command: `npx.cmd playwright test --project=chromium --project=webkit`. Time (assertion): 2026-10-23T00:16:36.676Z → 2026-10-23T00:18:17.5146326Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/browser-results.json) (Playwright specs/tests/results); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/23.log).

### R139 — webkit / S01–S13 presenter journey 1920x1080, responsive layouts and logout

Status: **PASS**. Scenario: SC01 + browser fault fixtures; dataset PHASE1/v1.

Expected: S01–S13 presenter journey 1920x1080, responsive layouts and logout

Actual: Executed assertions completed: S01–S13 presenter journey 1920x1080, responsive layouts and logout

Command: `npx.cmd playwright test --project=chromium --project=webkit`. Time (assertion): 2026-10-23T00:17:09.575Z → 2026-10-23T00:18:17.5146326Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/browser-results.json) (Playwright specs/tests/results); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/23.log).

### R140 — chromium / S9-UI1 offline actions do not dispatch; reconnect reads server state only

Status: **PASS**. Scenario: SC01 + browser fault fixtures; dataset PHASE1/v1.

Expected: S9-UI1 offline actions do not dispatch; reconnect reads server state only

Actual: Executed assertions completed: S9-UI1 offline actions do not dispatch; reconnect reads server state only

Command: `npx.cmd playwright test --project=chromium --project=webkit`. Time (assertion): 2026-10-23T00:14:26.655Z → 2026-10-23T00:18:17.5146326Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/browser-results.json) (Playwright specs/tests/results); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/23.log).

### R141 — chromium / S9-UI2 logout clears other tabs and back navigation; no persistent private browser stores

Status: **PASS**. Scenario: SC01 + browser fault fixtures; dataset PHASE1/v1.

Expected: S9-UI2 logout clears other tabs and back navigation; no persistent private browser stores

Actual: Executed assertions completed: S9-UI2 logout clears other tabs and back navigation; no persistent private browser stores

Command: `npx.cmd playwright test --project=chromium --project=webkit`. Time (assertion): 2026-10-23T00:14:28.176Z → 2026-10-23T00:18:17.5146326Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/browser-results.json) (Playwright specs/tests/results); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/23.log).

### R142 — chromium / S9-UI3 transport loss while browser reports online has explicit recovery and private response headers

Status: **PASS**. Scenario: SC01 + browser fault fixtures; dataset PHASE1/v1.

Expected: S9-UI3 transport loss while browser reports online has explicit recovery and private response headers

Actual: Executed assertions completed: S9-UI3 transport loss while browser reports online has explicit recovery and private response headers

Command: `npx.cmd playwright test --project=chromium --project=webkit`. Time (assertion): 2026-10-23T00:14:29.138Z → 2026-10-23T00:18:17.5146326Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/browser-results.json) (Playwright specs/tests/results); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/23.log).

### R143 — webkit / S9-UI1 offline actions do not dispatch; reconnect reads server state only

Status: **PASS**. Scenario: SC01 + browser fault fixtures; dataset PHASE1/v1.

Expected: S9-UI1 offline actions do not dispatch; reconnect reads server state only

Actual: Executed assertions completed: S9-UI1 offline actions do not dispatch; reconnect reads server state only

Command: `npx.cmd playwright test --project=chromium --project=webkit`. Time (assertion): 2026-10-23T00:17:42.278Z → 2026-10-23T00:18:17.5146326Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/browser-results.json) (Playwright specs/tests/results); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/23.log).

### R144 — webkit / S9-UI2 logout clears other tabs and back navigation; no persistent private browser stores

Status: **PASS**. Scenario: SC01 + browser fault fixtures; dataset PHASE1/v1.

Expected: S9-UI2 logout clears other tabs and back navigation; no persistent private browser stores

Actual: Executed assertions completed: S9-UI2 logout clears other tabs and back navigation; no persistent private browser stores

Command: `npx.cmd playwright test --project=chromium --project=webkit`. Time (assertion): 2026-10-23T00:17:45.564Z → 2026-10-23T00:18:17.5146326Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/browser-results.json) (Playwright specs/tests/results); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/23.log).

### R145 — webkit / S9-UI3 transport loss while browser reports online has explicit recovery and private response headers

Status: **PASS**. Scenario: SC01 + browser fault fixtures; dataset PHASE1/v1.

Expected: S9-UI3 transport loss while browser reports online has explicit recovery and private response headers

Actual: Executed assertions completed: S9-UI3 transport loss while browser reports online has explicit recovery and private response headers

Command: `npx.cmd playwright test --project=chromium --project=webkit`. Time (assertion): 2026-10-23T00:17:49.091Z → 2026-10-23T00:18:17.5146326Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/browser-results.json) (Playwright specs/tests/results); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/23.log).

### R146 — chromium / S8-UI1 lost submission response reloads one frozen purchase and two deliveries

Status: **PASS**. Scenario: SC01 + browser fault fixtures; dataset PHASE1/v1.

Expected: S8-UI1 lost submission response reloads one frozen purchase and two deliveries

Actual: Executed assertions completed: S8-UI1 lost submission response reloads one frozen purchase and two deliveries

Command: `npx.cmd playwright test --project=chromium --project=webkit`. Time (assertion): 2026-10-23T00:14:34.439Z → 2026-10-23T00:18:17.5146326Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/browser-results.json) (Playwright specs/tests/results); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/23.log).

### R147 — chromium / S8-UI2 final server preflight reports a changed comparison with a working recovery link

Status: **PASS**. Scenario: SC01 + browser fault fixtures; dataset PHASE1/v1.

Expected: S8-UI2 final server preflight reports a changed comparison with a working recovery link

Actual: Executed assertions completed: S8-UI2 final server preflight reports a changed comparison with a working recovery link

Command: `npx.cmd playwright test --project=chromium --project=webkit`. Time (assertion): 2026-10-23T00:14:44.826Z → 2026-10-23T00:18:17.5146326Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/browser-results.json) (Playwright specs/tests/results); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/23.log).

### R148 — webkit / S8-UI1 lost submission response reloads one frozen purchase and two deliveries

Status: **PASS**. Scenario: SC01 + browser fault fixtures; dataset PHASE1/v1.

Expected: S8-UI1 lost submission response reloads one frozen purchase and two deliveries

Actual: Executed assertions completed: S8-UI1 lost submission response reloads one frozen purchase and two deliveries

Command: `npx.cmd playwright test --project=chromium --project=webkit`. Time (assertion): 2026-10-23T00:17:55.984Z → 2026-10-23T00:18:17.5146326Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/browser-results.json) (Playwright specs/tests/results); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/23.log).

### R149 — webkit / S8-UI2 final server preflight reports a changed comparison with a working recovery link

Status: **PASS**. Scenario: SC01 + browser fault fixtures; dataset PHASE1/v1.

Expected: S8-UI2 final server preflight reports a changed comparison with a working recovery link

Actual: Executed assertions completed: S8-UI2 final server preflight reports a changed comparison with a working recovery link

Command: `npx.cmd playwright test --project=chromium --project=webkit`. Time (assertion): 2026-10-23T00:18:08.896Z → 2026-10-23T00:18:17.5146326Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/browser-results.json) (Playwright specs/tests/results); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/23.log).

### R150 — T32,T37,T40

Status: **PASS**. Scenario: all saved fictional records; dataset PHASE1/v1.

Expected: All persistent business IDs/hashes/states unchanged; no outbound replay

Actual: Deep equality before/after normal restart, seed reapplication and isolated restoration; canonical health/root 200

Command: `node tests/recovery.mjs`. Time (stage boundary): 2026-10-23T00:18:17.5156410Z → 2026-10-23T00:20:39.2383178Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/recovery-results.json) ($); [command log](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/24.log).

### R151 — S12-DEMO4-SC01

Status: **PASS**. Scenario: SC01; dataset PHASE1/v1.

Expected: After restart/isolated restore: unchanged reference, frozen evidence, original bytes and successful deliveries

Actual: {"reference":"DM-2026-000592","documents":3,"deliveries":[{"id":"d644c768-56c9-4d58-85ff-edfed09def8b","target":"BANK","state":"SIMULATED_SENT","attempts":1,"receipt":"SIM-BANK-ed595af4-f15","payloadHash":"ad4bc30097261f56d67752b7ec7fdabd4f7a9ad19c18eafca39c960e0e6b78b4"},{"id":"5d63c7bc-cda2-40e4-ac7d-552106461873","target":"CRM","state":"SIMULATED_SENT","attempts":1,"receipt":"SIM-CRM-f9ce1087-168","payloadHash":"b58ef881f2d4d1031c1f4c19b30882e46de29ebc0f12fdf29c137f582f1f17da"}]}

Command: `node tests/recovery.mjs`. Time (assertion): 2026-10-23T00:20:38.747Z → 2026-10-23T00:20:38.929Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/demonstration-restart-results.json) ($.results[0]); [command log](../test-results/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/24.log).

### R152 — S12-DEMO4-SC05

Status: **PASS**. Scenario: SC05; dataset PHASE1/v1.

Expected: After restart/isolated restore: unchanged reference, frozen evidence, original bytes and successful deliveries

Actual: {"reference":"DM-2026-000593","documents":3,"deliveries":[{"id":"094ceab8-6fce-4119-8775-be10d866f9ce","target":"BANK","state":"SIMULATED_SENT","attempts":1,"receipt":"SIM-BANK-8257c994-135","payloadHash":"49eec8c40151de69af9422b8b28b8ba84d100112e736f2c11bed89f24caac919"},{"id":"f7bdf9c1-b4fc-49bc-b1c1-166d82c7b02c","target":"CRM","state":"SIMULATED_SENT","attempts":3,"receipt":"SIM-CRM-28443486-937","payloadHash":"a762969c3ecac45c18b08cdf48e5c506f9900bb72bc5c6423762068588735821"}]}

Command: `node tests/recovery.mjs`. Time (assertion): 2026-10-23T00:20:38.929Z → 2026-10-23T00:20:39.053Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/demonstration-restart-results.json) ($.results[1]); [command log](../test-results/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/24.log).

### R153 — S12-DEMO4-SC05B

Status: **PASS**. Scenario: SC05B; dataset PHASE1/v1.

Expected: After restart/isolated restore: unchanged reference, frozen evidence, original bytes and successful deliveries

Actual: {"reference":"DM-2026-000594","documents":3,"deliveries":[{"id":"174c61e7-7884-46b2-a8a2-25f48f58204f","target":"BANK","state":"SIMULATED_SENT","attempts":3,"receipt":"SIM-BANK-882a06cf-9ab","payloadHash":"77dedce5e0aa30d07a67f25b16f7978637249b55fabfb52a55ad8ac679026152"},{"id":"ad0006fe-53cb-4c05-a590-3b4bbd253afe","target":"CRM","state":"SIMULATED_SENT","attempts":1,"receipt":"SIM-CRM-ab1f02a1-b6c","payloadHash":"89f3dcdfa229975e503807b09c4ec1a21c0cd31c6e469d6273f71e1a591ebfd3"}]}

Command: `node tests/recovery.mjs`. Time (assertion): 2026-10-23T00:20:39.053Z → 2026-10-23T00:20:39.189Z.

Evidence: [raw result](../test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/demonstration-restart-results.json) ($.results[2]); [command log](../test-results/command-logs/6a66ef9b-42b0-4483-9e64-f4634567a840/24.log).
