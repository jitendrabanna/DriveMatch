# Customer lookup state preservation - 5 November 2026

Implemented and running locally at **http://localhost:7180**, in **D:\DriveMatch**. This report covers the owner's section 8 and the affected Customer-flow regression, not full production acceptance.

## Result

- Opening New Application and pressing Enter perform read-only business lookup. Successful, repeated, cancelled and failed searches do not allocate a customer, draft, lead reference or delivery. Normal authenticated session activity remains.
- **Continue to Vehicle** is the explicit save. Customer/profile and internal draft are persisted together with a save receipt. A stable request key and transaction lock make repeated/concurrent clicks and response-loss retry return the same draft.
- A new intentional purchase has its own draft while reusing the authorized customer/profile. Resumed purchases keep their application/customer and quote; changing to another customer is refused. Submitted/withdrawn work stays read-only.
- Refresh and return from Vehicle restore the saved identifier, customer and associated financial profile. Unsaved searches are deliberately cleared on refresh. Declared corrections are retained; masters are not overwritten.
- Final DM reference allocation remains **Select Bank & Create Lead**. Document versions, separate sharing choices, submission snapshot and two independent local deliveries retain their existing workflow.

## Implementation

`api/src/modules/customer/lookup-flow.ts` separates profile projection from `continueCustomer`. The read-only result includes a ten-minute HMAC-signed selection containing record references, source/version, displayed-data fingerprint, staff/session/tenant/branch binding, optional purchase/version and expiry. No raw identifier is inside that token. Continue rechecks current authorization and data, rejects stale/tampered selection, and commits atomically. A previously saved identical operation returns its existing application after response loss; it does not append another save/history or create another purchase.

Migration **010_customer_draft_commits.sql** is additive. Save receipts have tenant-safe references, tenant RLS, a unique actor/operation key, and runtime UPDATE/DELETE denial. The original application lookup proof is preserved. Saved details restore the latest chosen identifier from a receipt, with fallback to original proofs for older drafts. Synthetic identifiers appear only in the authorized input; summary Aadhaar/PAN stay masked.

`web/app/customer-lookup.tsx` owns read-only loading, stale-response protection and guarded asynchronous Continue. Existing applications reuse saved state on ordinary navigation; searching again does not mutate them until Continue. Existing profile editing remains available. The pure input/masking contract now lives in `shared/customer-identifier.mjs`, used by both browser and API via `#customer-identifier`; no new dependencies or server domain code in the browser.

New API contracts:
- `POST /api/v1/customer-lookups/continue`
- `POST /api/v1/applications/{id}/customer-lookup/continue`

Existing lookup routes now return a read-only preview, not a created application ID. OpenAPI and test contracts were updated accordingly.

## Candidate and environment

- Source SHA-256: `a273cc2def086bbba9e8e209dd8ff725daab20a92180afbfb10fe50ed00f3eec`.
- Git base: `c6bc07db0caa373184b5fa07d1a1817b67eee15e`; existing uncommitted work preserved. Source hashes identify this candidate, not Git HEAD alone.
- API/worker image: `sha256:1d75fb2e9c5fe689106887f57822779c3f20b711076e01adeb236fbc9a10f132`.
- Web image: `sha256:2d9c14ec4a36f31c2b92746b1b240592e794705462efc550b2dbb8d9ba7fdc5d`.
- Migrations: **001-010**, existing checksums retained.
- Datasets: **PHASE1/v1 + CUSTOMER_LOOKUP/v1**.
- Five existing DriveMatch Compose services; DEMO/LOCAL_SIMULATOR; no real-provider activation.
- Exact host/runtime sources verified by `scripts/candidate-manifest.mjs`, including the shared validator.

## Executed checks

| Check | Result | Evidence |
|---|---|---|
| Identifier/masking/matching units | 5 PASS | `unit-final.log` |
| New state API/database groups STATE01-10 | 10 PASS | `final/state-api.json` |
| Existing lookup/error/profile/demo-boundary API groups | 23 PASS | `final/customer-lookup*/`, `final/customer-profile/`, `final/onboarding-simplification/` |
| Application-service restart and seed reapplication STATE11 | 1 PASS | `final/before-restart.json`, `final/restart.json`, `final/restart.log` |
| Chromium/WebKit Customer regression | 58 PASS | `final/browser.json`, `final/browser.log` |
| Full Chromium/WebKit lookup-to-document-to-delivery journey | 2 PASS | `final/journey.json`, `final/journey.log`, `final/journey-screens/` |
| Architecture and live OpenAPI contracts | 4 PASS | `structure-final.log` |
| Typecheck, final build, source/runtime match, diff check | PASS (exit 0) | `typecheck-final.log`, `build-final.log`, `candidate-manifest.json`, `diff-check.log` |

All paths above are under `test-results/customer-state-20261105/`. Aggregate results: `summary.json`. There are **no failures in the final executed subset**. Counts are test cases/groups, not a product completion percentage.

STATE01 compares customer/profile/application/lookup/save/audit/outbound counts and the DM sequence before/after repeated searches. STATE02 proves concurrent save/retry returns one draft/proof with no reference or outbound work. STATE03/04 cover separate purchases and preserved existing quote/profile. STATE05/07/08 cover invalid, expired, cross-scope and stale selections. STATE09 retains exact document review and two successful destination receipts; STATE10 verifies RLS/receipt immutability. STATE11 compares the saved customer, selected identifier, financial profile, DM reference, three file hashes, snapshot and destination IDs/receipts/attempt counts after restarting **api/worker/web** and safely reapplying startup seeds. PostgreSQL and scanner were not restarted or reset.

Browser coverage uses 390x844, 768x1024, 1024x768, 1440x900 and 1920x1080 viewports. It checks restored input, keyboard/focus/error handling, financial summaries, no horizontal overflow, no private browser storage, and lost-response retry. Full journeys run at 1440x900 with additional financing layout checks at all five sizes. Browser ambiguity/error/response-loss interception is explicitly a transport fixture; actual database writes, authorization, server-side errors and full local deliveries are separately asserted through the real API.

## Commands

From `D:\DriveMatch`:

```powershell
npm run typecheck
npm exec -- tsx --test tests/customer-identifier.test.ts tests/customer-lookup-match.test.ts
.\Start-DriveMatch.ps1 -Build -NoBrowser
npm run test:structure
node scripts/candidate-manifest.mjs
$env:DM_TEST_EVIDENCE_DIR='test-results/customer-state-20261105/final'
npx tsx tests/customer-state.ts
# Each following suite used its own evidence subfolder to preserve results.
npx tsx tests/customer-lookup-errors.ts
npx tsx tests/customer-lookup.ts
npx tsx tests/customer-profile.ts
npx tsx tests/onboarding-simplification.ts
npx playwright test tests/browser/customer-state.spec.ts tests/browser/customer-errors.spec.ts tests/browser/customer-lookup-race.spec.ts tests/browser/customer-lookup.spec.ts tests/browser/customer-profile.spec.ts tests/browser/onboarding-simplification.spec.ts --project=chromium --project=webkit
npx playwright test tests/browser/journey.spec.ts --grep '1440x900' --project=chromium --project=webkit
npx tsx tests/customer-lookup-restart.ts capture
docker compose restart api worker web
.\Start-DriveMatch.ps1 -NoBrowser
npx tsx tests/customer-lookup-restart.ts verify
git diff --check
```

## Resolved intermediate findings and limits

The first build reached startup before the new route contracts were added; startup failed closed. Request contracts were completed and readiness passed. The architecture check detected the pre-existing browser import of the pure validator from the server folder; the utility was moved to a shared contract and all four checks now pass. One non-elevated live-contract probe could not reach localhost; rerunning the unchanged check with authorized local access passed. Earlier logs remain evidence of those attempts, not current passes. Final tests were rerun after the shared-contract build.

Firefox was not rerun in this repair. Physical Android/iPad/mobile-device testing is **NOT_RUN**; browser viewport tests are not device acceptance. Full historical T01-T40, destructive reset/restore, performance/load and external provider acceptance were not rerun or claimed. No existing presenter purchase was submitted by these checks; they used fresh synthetic test purchases. No volumes were reset, no MSOL services changed, and no real messages or financial integrations used.

## Quick verification

1. Refresh http://localhost:7180 and sign in with your existing account.
2. New application: enter `0000000001` and press Enter. Asha's profile appears; no draft is saved yet.
3. Click **Continue to Vehicle**. One internal draft is saved and Vehicle opens.
4. Return to Customer and refresh: the same identifier/customer/financial profile remains. Continue reuses that purchase.
5. Select a current bank offer later to allocate its permanent DM reference; complete the existing Documents and Review steps as before.
