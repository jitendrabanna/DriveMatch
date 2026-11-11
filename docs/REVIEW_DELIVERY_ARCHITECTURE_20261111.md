# Review delivery architecture — 11 November 2026

The one visible **Submit to Dealer CRM** action retains both existing outbound destinations: Dealer CRM/DMS and the selected bank. It does not add a second bank action, live integration or inbound bank callback. Workspace: `D:\DriveMatch`; URL: `http://localhost:7180`; mode: `DEMO / LOCAL_SIMULATOR`.

## What changed

The saved result now explicitly shows **Application submitted** and a separate status for each destination. Queued/in-progress means **delivery pending**. Retry waiting, unknown receipt, pending simulator confirmation, blocked and exhausted states have distinct wording. **Delivery confirmed by the local simulator** requires `SIMULATED_SENT` plus its receipt reference. A missing receipt does not produce a green confirmed-delivery badge. These are display rules; stored states and worker behaviour are unchanged.

The selected-bank heading uses the frozen submission bank when available. All original submission details, per-destination cards, attempt history and bounded retry actions remain. Receipt confirmation is local-demo evidence, never loan sanction or real bank approval.

## Preserved recipient boundaries

| Destination | Existing permitted information | Exact permitted documents | Remains excluded |
|---|---|---|---|
| Dealer CRM/DMS | Basic customer/contact, vehicle/quotation, requested finance and selected-bank terms | Booking form and token receipt | Income/obligation/credit-score summary, raw identity/credit reports, OTPs, credentials, application-form document |
| Selected bank | Permitted customer/contact, dealer, vehicle/quotation, requested finance, selected terms and aggregate financial summary | Application form | Booking/token documents, raw identity/credit reports, OTPs, credentials, unapproved file versions |

The existing versioned `allowlist-v2` projection and frozen recipient-policy hashes remain in use. Payloads and document bindings are checked again by the worker. Both payloads carry the same immutable DM reference; the bank destination is bound to the selected bank. The adapters remain `simulator://crm` and `simulator://bank` with the existing environment guards.

## Independent recovery

Each destination retains its own status, stable idempotency key, attempts, payload hash and receipt. Existing three-attempt budgets and 5/30-second retry delays with bounded jitter remain. A manual retry retains that schedule and budget; trying to retry an already successful destination is rejected. Unknown receipt is reconciled against the existing simulator receipt, without another creation. Nothing in this change rewrites partner history or refreshes lender terms.

## Files and scope

- `web/app/delivery-status.ts`: concise, evidence-aware status wording.
- `web/app/workspace.tsx`: separate submission/delivery summary, frozen bank label and receipt-dependent confirmation display.
- `tests/delivery-status.test.ts`: pending, unknown, failed and missing-receipt cases.
- `tests/review-step.ts`: strengthened manual-retry assertions and unchanged successful-peer evidence.
- `tests/review-delivery-payloads.mjs`: read-only checks of actual stored payloads from this run's synthetic purchases, exact document restrictions, selected-bank/reference mapping, private-field canaries and receipt identity.
- Existing Review browser tests: pending/confirmed summaries asserted against real saved receipts.
- Presenter guide, current status/test/traceability notes and this report.

No backend, worker, recipient policy, endpoint, migration, seed, dependency or credential change. No database reset or other Docker project changes. Existing uncommitted user work remains preserved.

## Verification

Evidence: `test-results/review-delivery-20261111/`. New API/browser work uses separate synthetic purchases. Payload checks are read-only and emit identifiers/check outcomes, not raw payloads or credentials.

Candidate source fingerprint: `cfeb953dceb4569b2aee29b88996811dc3ff0d220ca104837e9f389bf869c093`. The manifest records image IDs, applied migration checksums, dataset `PHASE1/v1`, Windows/Node environment and exact runtime/source match for web, API and worker. The preservation check compares this candidate with the pre-change manifest: only the new display helper and `workspace.tsx` changed among runtime files; backend, worker, policy, configuration, seeds, migrations and the other screen components are unchanged.

Reproducible commands from `D:\DriveMatch`:

```powershell
npm run typecheck
npx tsx --test tests/delivery-status.test.ts tests/review-authorization.test.ts
.\Start-DriveMatch.ps1 -Build -NoBrowser
$env:DM_TEST_EVIDENCE_DIR='test-results/review-delivery-20261111/api'
npx tsx tests/review-step.ts
Get-Content -LiteralPath tests/review-boundary.mjs -Raw | docker compose exec -T api node --input-type=module
# Pass the tenant and only application IDs from this run's api/results.json:
Get-Content -LiteralPath tests/review-delivery-payloads.mjs -Raw | docker compose exec -T api node --input-type=module - <test-tenant-id> <test-application-ids>
$env:DM_TEST_EVIDENCE_DIR='test-results/review-delivery-20261111/browser'
$env:PLAYWRIGHT_JSON_OUTPUT_NAME='test-results/review-delivery-20261111/browser/results.json'
npx playwright test tests/browser/review-step.spec.ts tests/browser/review-sequence.spec.ts --grep '768x1024|1440x900|RS-UI-01' --project=chromium --project=webkit
npm run test:structure
node scripts/candidate-manifest.mjs
```

The payload check reads and hash-validates the actual snapshot and both stored destination payloads. It checks closed top-level and customer fields, exclusion of CRM financial summary, permitted document types/version bindings, both references, selected-bank identity, simulator-only routes and exact one-to-one receipt identity. Private-field canaries and an attempted policy broadening are rejected. It does not transfer any document to an external service.

### Results

| Check | Actual result | Evidence |
|---|---|---|
| Type check | PASS, exit 0 | `typecheck.log` |
| Existing Compose build/start | PASS, exit 0 | `build.log` |
| Status/authorization unit tests | 5 PASS, exit 0 | `unit.log` |
| Review API/worker regression | 10 groups PASS, exit 0 | `api.log`, `api/results.json` |
| Actual stored recipient projections/receipts | 5 application groups PASS, exit 0 | `payloads.json` |
| Chromium/WebKit Review checks | 6 PASS, 0 FAIL, exit 0 | `browser.log`, `browser/results.json` |
| Production/live/remote boundary rejection | 3 PASS, exit 0 | `boundary.json` |
| Existing architecture checks | ARCH01–04 PASS, exit 0 | `structure.log` |
| Source/runtime identity and preservation | PASS, exit 0 | `manifest.log`, `candidate-manifest.json`, `preservation.json`, `workspace.diff` |

The first payload-check attempt failed before inspecting payloads because its test setup expected `/run/bootstrap.json`, which is intentionally absent from the running API. `payload-initial-error.log` preserves that result. The checker was corrected to use the existing runtime role with transaction-local tenant context inside `BEGIN READ ONLY`; no admin credentials were mounted and no application permission was widened. The final five groups passed on the same runtime candidate.

REVIEW-API-07 covers CRM failure/bank success and the reverse, an allowed retry retaining its schedule, rejected successful-destination retry, unchanged successful receipt/hash/attempt count, and uncertain-receipt reconciliation. REVIEW-API-05 proves one snapshot/event with exactly two deliveries despite concurrent submissions. RD-PAYLOAD-1–5 verify actual stored payloads and receipt identity for those fresh applications; no inferred live delivery is counted.

Browser tests verify one visible submit action, pending statuses from a real queued receipt during a detail-read outage, later confirmation only after real local receipt processing, duplicate-click protection, reload and preserved references. Tablet 768×1024 and desktop 1440×900 were exercised in both engines. Screenshots are in `browser/screenshots/`; the tablet pending-result capture was visually inspected. `summary.json` records counts, command exits and test source hashes.

No remaining blocker was found for this delivery-architecture requirement. Firefox, physical-device and live-provider acceptance were NOT_RUN; no live integration is enabled. Other module suites were not repeated for this display-only change.

## Simple presenter check

Submit once from a valid Review. The result says **Application submitted**. Read the two destination lines independently: **pending** means the saved application is waiting for delivery; **confirmed by the local simulator** means that destination has a recorded local receipt. If one destination needs retry, the successful destination stays unchanged. No status on this screen is a loan approval.
