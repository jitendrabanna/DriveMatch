# Section 8 — submission and independent outbound simulation

Workspace: `D:\DriveMatch`. Environment: **DEMO / LOCAL_SIMULATOR**, at `http://localhost:7180`. This extends the new Phase 1 application. The retired runtime and unrelated projects were not used.

## Implemented behavior

- Technical PDF pages 22–23 were read and visually inspected. All 46 method/path combinations remain available. Canonical submission accepts `Idempotency-Key` and optional numeric `If-Match`, retaining existing body arguments. Canonical verification returns its verification ID and rejects an old path ID even with the new challenge's correct code. No external callback was added.
- S11 checks current staff permission, purchase-specific assurance, current profile/quotation, comparison input hash/expiry, saved principal/tenure, branch participation, offer dates, current checklist/review/match and original hash. Customer-row locking serializes freeze with profile edits in another purchase. Disabled simulation, invalid policy/notice and destination configuration produce coded blockers with stage links.
- The prepared scope hashes selected result/costs/terms, recipients, exact document versions/hashes, recipient policies and endpoint/retry contract versions. Separate customer choices bind this scope before a submission snapshot exists. Changed evidence/configuration requires new choices. S11 clears stale permission labels and reloads saved state after a rejection.
- Submit writes and reads back the encrypted private snapshot and both permitted payload objects before inserting submission records. One transaction creates snapshot, event, exactly two destinations, document bindings, request receipt and history. Locks/uniqueness make concurrent and lost-response retries return the original snapshot. Failed storage can leave private unreferenced objects, but no partial database submission. Automatic destructive cleanup was not added.
- Migration `007_outbound_evidence.sql` protects frozen destination/event/document bindings, bounds states/targets/attempts, makes attempt numbering unique, and enforces one CRM and one BANK row at event commit. Existing local receipts gain `ACCEPTED` metadata because the previous adapter created them only after fixture acceptance; this is not new external evidence.
- Workers check lease token/expiry. Exact persisted local receipts are reconciled before another send, including after withdrawal. A `PENDING` observation stays `SIMULATED_PENDING`; it is never silently promoted or treated as sanction. The pending test explicitly inserts a local pending receipt into a new synthetic case. Named scenario masters remain unchanged; there is no bank polling/callback route.
- Unsent delivery rechecks staff submission permission, recipient grant/notice, approved endpoint, recipient projection and exact safe document evidence. Unreadable evidence becomes visibly `BLOCKED`. Delivery state stays readable if the frozen snapshot fails integrity. Completion/block/reconciliation appends timeline observations without changing a bank business status.
- The existing versioned endpoint seed controls three attempts, 5s/30s delays and 0–499ms jitter. Invalid policies fail closed; manual retry preserves schedule/budget. Third known failure exhausts only that destination; uncertain receipt receives local lookup first. Withdrawal is idempotent and does not recall accepted copies.
- Narrow purchase navigation now wraps into three columns so Delivery & history remains readable. S01–S13 remain one application.

## Validation

Final results and candidate identity are in `test-results/command-results.json`, `candidate-manifest.json` and `submission-handover-summary.json`. The final run is recorded below; earlier passes are not reused as final evidence after code changes.

| IDs | Coverage |
|---|---|
| S8-01/02 | Stale inputs/expiry/participation, disabled simulation, linked blockers, changed destination approval, invalid retry configuration |
| S8-03 | Second object write fails; corrupted readback; no snapshot/event/jobs/submission history committed |
| S8-04 | Stale If-Match, six concurrent submits, response-loss replay, immutable payload binding |
| S8-05 | Corrupt queued payload blocked independently; corrupt snapshot still exposes safe recovery status |
| S8-06 | Withdrawal during unknown receipt preserves prior acceptance, blocks unsent CRM, records once |
| S8-07 | Pending receipt remains pending; stale lease cannot send; pending cannot be retried as a new creation |
| S8-08/09 | Current role permission and exact endpoint version rechecked before unsent delivery |
| S8-10 | CRM and bank inverse failures; measured 5s/30s scheduling; manual retry cannot accelerate/reset budget |
| S8-11 | Cross-tenant/CSRF denial, immutable history, incomplete destination transaction rejected |
| S8-12 | Canonical verification path binds its exact active challenge |
| S8-UI1/2 | Chromium/WebKit response loss and reload, narrow layout, changed comparison and functioning recovery link; stale approval labels cleared |

The upgrade inventory compared 21 existing table projections, the reference sequence and 2,715 opaque private objects. Original fields and all inventoried bytes were unchanged. Only the newly added `acceptance_state` field is excluded from the row projection. See `submission-preservation-before.json` and `submission-preservation-after.json`.

Tests use new synthetic purchases. Object corruption probes restore test bytes in `finally`. Role revocation uses a rolled-back owner transaction; it never commits a change to existing staff. Other domain checks use the non-owner runtime role; cross-tenant/CSRF checks exercise real HTTP sessions.

Historical Section 7 evidence: `test-results/before-submission-20261022/`. Source backup: `.local/submission-before-20261022/`. Initial test-script syntax/fixture errors were corrected without weakening application guards. Failed fixture runs: `submission-test-setup-failure.json`, `submission-test-role-fixture-failure.json`. An intermediate regression was stopped to fix the stale sharing label found in visual inspection; its evidence is under `submission-before-ui-refresh/`.

## Boundaries and restart

Only local simulation is enabled. No actual partner receipts, underwriting, real identity/credit access or production approval is claimed. Firefox remains blocked by the recorded host runtime issue; physical devices are not tested. Local restore evidence does not establish off-device protection, PITR or capacity.

Use `Start-DriveMatch.ps1`; do not recreate data or edit applied migrations. Rollback requires an image compatible with schema 007 and pending receipt semantics. An older worker that treats every receipt as successful is not a supported rollback. No subsequent Phase 1 section or extra module was started.

The final regression's existing T34 test initially expected HTTP 400 for a mismatched dataset. It was updated to the requested read-only preflight contract: HTTP 200 with ready=false and a SIMULATION_DISABLED stage link, plus HTTP 409 on Submit and zero outbox events. The failed expectation is preserved under test-results/submission-preflight-contract-expectation/. Application code did not change; already passing stages were retained and unfinished stages resumed. This changes no test denominator and does not allow submission.

The isolated restore verification also checks pending receipt/destination counts and preserves their state through normal restart; it does not promote pending fixture evidence to acceptance.

## Final observed result — 2026-10-22T13:57:54.258Z

**PASS for Section 8 in local simulation.** All 16 regression stages exited 0; 107 executable groups passed, including 12 new submission groups and 19 Chromium/WebKit browser cases. One WebKit synthetic-media case was explicitly skipped. Normal restart and encrypted isolated restore passed afterward; pending receipts/destinations were preserved, working data remained unchanged and restored outbound workers were never started.

Source SHA-256: f08803d58b7faca05bcae16c19b96a90554e59013dccbb740d2cd054b613d97c. API/worker image: sha256:1ddc3004c9e5e7880f5594a89ef8b0120190440b929901b85daa8cfe62321945. Web image: sha256:623db64716e710071cfdb9e82af525410d7901b6cbfc93204bc3ff6f560006ec. All three running source trees match the checkout. Git HEAD does not represent the entire untracked source; use the full manifest. Seven migrations are installed. Root and health returned HTTP 200; all five Compose services are running.

Commands: docker compose build api web (exit 0), additive bootstrap (exit 0), npm run typecheck (exit 0), scripts/test-phase1.ps1 plus recorded unchanged-candidate continuation (all 16 stages exit 0), node tests/recovery.mjs (exit 0), node scripts/candidate-manifest.mjs (exit 0). Exact per-stage commands/timestamps and evidence hashes are in test-results/submission-handover-summary.json and command-results.json.
