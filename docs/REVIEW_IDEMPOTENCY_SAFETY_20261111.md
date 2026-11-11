# Review idempotency and failure safety — 11 November 2026

Workspace: `D:\DriveMatch`. Verified local URL: `http://localhost:7180`. Environment: `DEMO / LOCAL_SIMULATOR`; dataset: `PHASE1/v1`. This change covers Screen 5, section 8. It does not enable real dealer/bank transfers.

## Implemented change

Unexpected submission persistence failures now return HTTP 503 with an actionable message: reload the same purchase, check its saved state, and retain its application/reference. The server does not claim that an uncertain transaction rolled back or that it succeeded. Existing HTTP authorization, stale-version, evidence and explicit storage errors retain their status and explanation.

Only `api/src/modules/outbound/service.ts` changed among runtime files. Its existing transaction body is unchanged. Customer, Vehicle, Finance, Documents, frontend, worker, configuration, migrations and seeds are unchanged relative to the previous candidate. No dependency or credential change is required.

## Reused safety mechanisms

- Current staff/branch authorization runs before submission and before returning a prior submission.
- The existing application row lock serializes concurrent writes. A prior snapshot is checked before creating new work. Retries with the same or a different request key reuse that purchase's original snapshot and destinations.
- Snapshot evidence, one outbox event, exactly two destination submissions, request key, application status and history commit in one database transaction. Existing uniqueness and deferred destination constraints remain in force.
- Private snapshot/payload writes and hash readback must succeed before database acceptance. Required document originals are not replaced.
- Each destination retains its stable key, bounded retry budget, payload and receipt reconciliation. A successful peer is not reissued when the other destination fails.
- The browser checks saved state after an uncertain result without automatically repeating the POST. If both submission response and recovery read are interrupted, it stays on Review without guessing success. Reconnect reloads saved work; an accepted submission opens its existing delivery history.

Historical dealer/bank sharing rows and audits remain intact. New local staff submission works for a valid unsubmitted application with no such rows, old grants or old declines, without writing new customer approvals. Previously frozen legacy snapshots are not rewritten or silently converted to the new authorization basis.

## Actual fault-test method

`tests/review-safety.ts` creates separate synthetic purchases through the existing APIs, sample generation, real file scanning and exact-version review. `tests/review-persistence-faults.mjs` then runs in a dedicated Node process inside the existing API container with the authenticated runtime session and normal tenant database role. The session is supplied on stdin, never logged or included in command arguments.

Only that process injects file-write/readback errors or database transaction faults. There are no production fault endpoints, database trigger changes, global configuration changes, worker pauses, resets or deletions. The rollback test executes a real PostgreSQL error after pending transaction writes. The lost-commit test raises an error after the real COMMIT completes. These are controlled fault tests, not claims of an actual infrastructure outage.

| Test IDs | Verified behavior |
|---|---|
| SAFE-DOMAIN-01–02 | Second object-write failure and corrupted hash readback block acceptance; app/originals/submission records remain unchanged. |
| SAFE-DOMAIN-03 | Database rollback after pending writes leaves no snapshot, event, jobs, key, submission history/audit or Submitted flag. |
| SAFE-DOMAIN-04 | Corrected retry submits the same purchase/reference once, with one snapshot/event and two jobs. |
| SAFE-DOMAIN-05 | Lost commit acknowledgment returns uncertainty; the next request reuses the accepted snapshot/jobs and unchanged originals. |
| SAFE-API-02, NONE/GRANTED/DECLINED | Six concurrent requests with different keys produce one snapshot and two destinations for each sharing-history case; original sharing rows/audits remain unchanged. |
| SAFE-API-03 | Pre-run application, consent, frozen-snapshot and audit rows retain their recorded digests. |
| REVIEW-API-01–08 | Required evidence, security, stale data, concurrency, withdrawal, independent destination failures, unknown receipts and legacy snapshots retain their existing behavior. |
| REVIEW-UI-03–04 | Pre-acceptance failure preserves data and allows retry; changed terms in another session prevent stale submission. |
| RS-UI-01–02 / SAFE-UI-01 | Saved receipt/read outage, lost submission response, and combined response/read outage recover without another POST or false success. |

An aborted transaction can leave an unreferenced private snapshot/payload object under the existing storage design. This change does not add physical cleanup or claim filesystem/database atomicity. No such failed artifact is accepted as a submitted record or shared; document originals remain unchanged. Any cleanup must follow a separately scoped reconciliation process.

## Candidate and evidence

Current runtime source fingerprint: `7722feea83cbdd3cbf7f9dcedcdfdccf439a9802dfc2ef7722d17ecad2492af3`.

Evidence directory: `test-results/review-safety-20261111/`. `candidate-manifest.json` records exact runtime/image identifiers, migration checksums and environment; `before-manifest.json`, `outbound.diff` and `preservation.json` establish the bounded code change. Test source hashes and command outcomes are recorded in `summary.json`. Earlier reports remain historical and are not substituted for current results.

Commands run from `D:\DriveMatch`:

```powershell
npm run typecheck
.\Start-DriveMatch.ps1 -Build -NoBrowser
$env:DM_TEST_EVIDENCE_DIR='test-results/review-safety-20261111/api'
npx tsx tests/review-safety.ts
$env:DM_TEST_EVIDENCE_DIR='test-results/review-safety-20261111/regression'
npx tsx tests/review-step.ts
npx tsx --test tests/review-authorization.test.ts tests/review-readiness.test.ts
npm run test:structure
$env:DM_TEST_EVIDENCE_DIR='test-results/review-safety-20261111/browser'
$env:PLAYWRIGHT_JSON_OUTPUT_NAME='test-results/review-safety-20261111/browser/results.json'
npx playwright test tests/browser/review-step.spec.ts tests/browser/review-sequence.spec.ts --grep '768x1024|REVIEW-UI-03|REVIEW-UI-04|RS-UI|SAFE-UI' --project=chromium --project=webkit
node scripts/candidate-manifest.mjs
```

The ordinary startup was used to rebuild/install the candidate. Existing applied migrations/versioned seeds were retained; no new migration, seed command or data reset is needed.

### Results actually obtained

| Check | Result | Evidence within the dated directory |
|---|---|---|
| API/web TypeScript checks | PASS, exit 0 | `typecheck.log` |
| Existing Compose build/start | PASS, exit 0 | `build.log` |
| New persistence and sharing-history suite | 5 outer groups PASS, exit 0 | `api.log`, `api/results.json` |
| Nested storage/transaction fault assertions | 5 PASS, included within SAFE-API-01 above; not counted twice | `api/faults.json` |
| Existing API/worker regression | 10 groups PASS, exit 0 | `regression.log`, `regression/results.json` |
| Authorization/readiness units | 5 PASS, 0 FAIL | `unit.log` |
| Existing structure checks | ARCH01–04 PASS | `structure.log` |
| Chromium and WebKit | 12 PASS, 0 FAIL, exit 0 | `browser.log`, `browser/results.json` |
| Runtime/source and migration preservation | PASS | `candidate-manifest.json`, `preservation.json`, `outbound.diff` |

Browser coverage includes the 768×1024 portrait layout and the test framework's default desktop viewport. Saved screenshots are in `browser/screenshots/`; the WebKit saved-submission/read-outage screenshot was visually inspected. UI network interception tests are distinguished from the actual PostgreSQL rollback/commit and private-storage fault tests above.

No remaining blocker was found for this local Review safety requirement. Firefox, physical devices, live-provider acceptance and unrelated full-module suites were NOT_RUN in this change. Source files for other screens were preserved, but their entire test suites were not rerun. The existing private orphan-artifact limitation above is retained explicitly.

## Simple recovery steps

1. Click **Submit to Dealer CRM** once when all checks pass.
2. If a validation error appears, correct the linked issue and retry on the same purchase.
3. If the result is uncertain, reconnect/reload that same purchase. Do not create another application.
4. If it was saved, open **View delivery and history**. CRM and selected-bank delivery progress remain separate. Pending delivery does not mean failed application submission or loan approval.
5. If it was not saved and current checks pass, use the same Submit button again.
