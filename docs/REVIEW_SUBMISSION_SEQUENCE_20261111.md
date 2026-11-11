# Review — single-click submission sequence, 11 November 2026

Workspace: `D:\DriveMatch`. Local URL: `http://localhost:7180`. Environment: `DEMO / LOCAL_SIMULATOR`, existing five-service DriveMatch Compose project. No live provider or real customer messages are enabled.

## Behaviour

1. Review reads saved customer, quotation, selected offer and exact document versions. These fields are read-only; there are no supported pending Review-level edits requiring another Save step.
2. **Submit to Dealer CRM** immediately locks repeated clicks and shows **Submitting…**. It still initiates both existing independent destinations: dealer CRM and selected bank.
3. The server validates the current session, permission and branch, locks the existing purchase, and checks its revision and evidence hash. Expired/incomplete offers, stale quotations and missing/unsafe/mismatched documents still block submission. There is no automatic offer refresh or lender replacement.
4. If the displayed revision/evidence has changed, submission returns a conflict. The UI reloads the saved details and asks the presenter to review them before another explicit click. It never resubmits by itself.
5. The existing transaction verifies private objects before freezing one snapshot and recording one outbox event, exactly two destination submissions, staff audit and the final saved application state. The permanent reference, customer and application remain the same. No customer-consent events are fabricated.
6. The response now includes the persisted application ID/reference, snapshot ID, status, submission time, revision, replay indicator and each destination's actual state. A fresh QUEUED receipt is not delivery success or bank approval.
7. The UI immediately reflects that persisted submission, then loads the frozen details. If that read fails, it still says **submission is saved**, keeps the purchase read-only, and offers normal reconnect/reload recovery. It does not display the misleading “not submitted” state.
8. If the submit response itself is lost, the UI reads server state once without repeating the POST. A saved submission opens the existing result. Reload/reopen uses persisted step/state and the same snapshot/destinations.

The server's existing completed-submission replay path remains idempotent even with an old review revision. Authorization is still checked first. Delivery recovery continues to use the existing stable destination keys and receipt reconciliation.

## Files

- `api/src/modules/outbound/service.ts`: persisted receipt for fresh/repeated submission; clear 409 conflicts for stale review revision/scope. Existing evidence, transaction and worker behaviour retained.
- `api/src/shared/openapi.ts`: additive `SubmissionReceipt` response schema for both submit routes.
- `web/app/workspace.tsx`: submitting state, immediate click lock, committed-result recovery and truthful frozen-details loading. Customer/Vehicle/Finance/Documents components and navigation design unchanged.
- `tests/review-step.ts`: stronger concurrent/repeated receipt, exact saved evidence, unchanged associations and authorization assertions.
- `tests/browser/review-step.spec.ts`: assertion for the new submitting label.
- `tests/browser/review-sequence.spec.ts`: actual commit followed by read outage or lost response, reopen/back-navigation and no repeat write.
- API contract, presenter guide, current status/test/traceability notes and this report.

No migration, seed, dependency, credential or provider-configuration change is required. The existing startup build preserves saved work. No database reset or other Docker project operation was performed.

## Verification

Evidence directory: `test-results/review-sequence-20261111/`. Older passing reports remain historical, not results for this candidate. Tests create separate synthetic purchases and do not alter the presenter's saved applications. Legacy snapshot preservation is asserted by the API suite.

Commands (PowerShell, from `D:\DriveMatch`):

```powershell
npm run typecheck
.\Start-DriveMatch.ps1 -Build -NoBrowser
npx tsx --test tests/review-authorization.test.ts tests/review-readiness.test.ts
$env:DM_TEST_EVIDENCE_DIR='test-results/review-sequence-20261111/api-sequence'
npx tsx tests/review-step.ts
$env:DM_TEST_EVIDENCE_DIR='test-results/review-sequence-20261111/api-gates'
npx tsx tests/review-gates.ts
$env:DM_TEST_EVIDENCE_DIR='test-results/review-sequence-20261111/browser'
$env:PLAYWRIGHT_JSON_OUTPUT_NAME='test-results/review-sequence-20261111/browser/results.json'
npx playwright test tests/browser/review-step.spec.ts tests/browser/review-sequence.spec.ts --grep '390x844|768x1024|1440x900|REVIEW-UI-03|REVIEW-UI-04|RS-UI' --project=chromium --project=webkit
npm run test:structure
node scripts/candidate-manifest.mjs
```

Additional read-only installed OpenAPI assertions verify the 201 `SubmissionReceipt` schema on `/submit` and `/submissions` and all required persisted receipt fields (`openapi.json`). The first default-sandbox attempt was blocked from localhost with EACCES; the same local check passed with the required tool network permission. No application assertion failed in that attempt.

| Requirement | Executed evidence |
|---|---|
| Repeat-click lock and pending label | REVIEW-UI-01: delayed real POST, two immediate clicks, one actual write, disabled Submitting button |
| Current authentication, branch, origin, CSRF | REVIEW-API-03 and extended REVIEW-API-05: unauthorized initial and repeated reads/submits denied |
| Exact reviewed records and changed-record recovery | REVIEW-API-04/05: version/scope conflicts; frozen quote, customer, loan and document hashes match; REVIEW-UI-04: another session changes terms, original click rejected and updated blockers shown |
| Remaining validations and no implicit replacement | RG-API-02/03/04/07: expired/incomplete offers, expired quotation, earlier-quotation/replaced/wrong-purchase documents blocked |
| One atomic saved snapshot and existing outbound process | REVIEW-API-05: simultaneous requests, one snapshot/outbox event, two destination rows, one reference, exact customer/quote/selection preserved |
| Actual submission/delivery result | Extended REVIEW-API-05: fresh result QUEUED, later replay SIMULATED_SENT with the original receipts and no extra attempt; RS-CONTRACT-01: installed contract |
| Clear success, interrupted reads/response recovery and reopen | RS-UI-01/02: real commit then injected read outage/lost response, one POST, saved state retained/reloaded, unchanged snapshot, reopening and Review read-only |
| Independent destination outcomes and legacy history | REVIEW-API-06/07/08: withdrawal preserves successful destination; CRM-fails/bank-succeeds, inverse and uncertain-receipt reconciliation; old snapshots unchanged |

Source fingerprint: `e47e90f041fc08375b5cbb8521a8f428ee4c9032e6cb87f8c6996874c01a0b9b`. `candidate-manifest.json` records both running image IDs, all applied migration checksums, dataset `PHASE1/v1`, Windows/Node environment, source hashes and exact API/worker/web runtime match. `preservation.json` and before/after diffs show the three runtime files changed, all other fingerprinted runtime files unchanged, and unchanged migrations. The pre-existing worktree changes remain uncommitted and preserved.

### Results on this candidate

| Check | Result | Evidence under the evidence directory |
|---|---|---|
| Type checking | PASS, exit 0 | `typecheck.log` |
| Build/start existing DriveMatch services | PASS, exit 0 | `build.log` |
| Review authorization/readiness units | 5 PASS, exit 0 | `unit.log` |
| Submission API/worker groups | 10 PASS, exit 0 | `api-sequence.log`, `api-sequence/results.json` |
| Evidence gate API groups | 7 PASS, exit 0 | `api-gates.log`, `api-gates/results.json` |
| Focused Chromium/WebKit browser cases | 14 PASS, 0 FAIL, exit 0 | `browser.log`, `browser/results.json` |
| Existing architecture checks | ARCH01–04 PASS, exit 0 | `structure.log` |
| Installed OpenAPI receipt schema | RS-CONTRACT-01 PASS, exit 0 | `openapi.json` |
| Installed source match/preservation | PASS, exit 0 | `manifest.log`, `candidate-manifest.json`, `preservation.json` |

Browser coverage includes 390×844, 768×1024 and 1440×900 Review layouts, real double-click/pending submission, rejected-request retry, stale evidence, read outage after commit, lost response, refresh and saved-route reopen. Actual screenshots are in `browser/screenshots/`; the tablet interrupted-read screen was visually inspected. Tests assert database-backed application/file/snapshot/worker state; destination outcomes remain local simulations. `summary.json` records counts, command exits and hashes of the relevant test files.

No outstanding blocker was found for this targeted sequence. Firefox, physical-device, full unrelated-module regression and live-provider acceptance were **NOT_RUN** in this run. No new approval or release claim is implied; only the existing local demonstration was rebuilt. The work stops at Review/submission recovery.

## Presenter check

Open a saved purchase's Review, resolve listed checks, and click **Submit to Dealer CRM** once. Wait for **Your purchase and submission are saved**. Refresh or reopen the same purchase: the reference, frozen evidence and the two destination histories must remain. A pending or failed destination is not a reason to create a new purchase or resend the successful destination.
