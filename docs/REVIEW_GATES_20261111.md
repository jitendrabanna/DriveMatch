# Screen 5 — automatic Review checks, 11 November 2026

Review in the local demo requires no separate dealer/bank sharing choices. Valid saved evidence enables **Submit to Dealer CRM** automatically. This one staff action retains both independent local destinations: Dealer CRM / DMS and the selected bank. It does not record customer consent or grant live-sharing access.

## Changes and preserved checks

- The earlier sharing-panel repair was already present. This follow-up closes two gaps: a failed background read could leave an old green readiness state visible, and a withdrawn purchase could be mislabeled `SHARING_REQUIRED`.
- Preflight now returns the saved application ID/revision and the earliest quotation/result/comparison/offer/participation expiry. The UI only enables submission for matching, unexpired evidence, and checks again at click time.
- Checks run on application load, Review entry, after saved actions and on the existing four-second visible-page refresh. Expiry triggers a fresh check. Failed reads disable submission; successful later reads recover automatically. **Recheck current evidence** remains optional.
- The server still recomputes the evidence under its existing submission transaction. Missing or expired quotation/offer, unsafe or unreviewed replacements, wrong purchase/reference, stale document bindings, earlier-quotation originals, changed scope/revision, withdrawal and access failures remain blockers. Links lead back to the applicable step.
- Withdrawn purchases use `PURCHASE_WITHDRAWN`. Generic evidence failures use `EVIDENCE_INCOMPLETE`, not the legacy sharing code. The historical sharing endpoint still validates explicit legacy requests; the current Review flow does not call it.
- Final submit and worker logic are unchanged from the accepted local-demo repair: immutable `phase1-v3` snapshot, server-recorded staff actor/action and exact scope, NULL legacy sharing consent IDs, one outbox event and two independent destination records. Successful destinations are not resent to repair the other destination. No customer approval events are fabricated.

## Files

Runtime source:

- `web/app/workspace.tsx`: Review freshness, automatic refresh/failure handling, accurate notices and final-action guard. No Customer/Vehicle/Finance/Document layout changes.
- `web/app/review-readiness.ts`: testable readiness calculation for exact application revision and evidence expiry.
- `api/src/modules/outbound/service.ts`: preflight metadata and correct blocker codes; evidence validation, final submission and worker rules preserved.
- `api/src/shared/openapi.ts`: documents the additive preflight fields.

Tests: `tests/review-readiness.test.ts`, `tests/review-gates-helper.ts`, `tests/review-gates.ts`, `tests/review-boundary.mjs`, `tests/browser/review-gates.spec.ts`; the existing `tests/browser/review-step.spec.ts` now verifies automatic recovery without a Recheck click.

Documentation: this report, API contract, presenter guide, implementation status, test results and traceability notes.

No migration, seed, dependency, image-base, credential or external-provider change. No database reset. Tests create new synthetic purchases and retain their evidence. Expiry fault injections target only test-created rows. Existing presenter records are not edited.

## Simple retest

1. Refresh **http://localhost:7180**, sign in and open a saved purchase's **Review** step.
2. If a document check is listed, click it. Upload the correct current file, wait for safety processing, then review and confirm its exact version in Documents.
3. Return to Review. The checks update automatically. There are no dealer/bank Accept buttons and no mandatory Recheck click.
4. When **All current submission checks pass** appears, click **Submit to Dealer CRM** once. Observe the two separate local delivery outcomes.

An **earlier quotation** warning is a real blocker: generate current sample documents for this same purchase, replace the affected files and review their exact versions. The repair does not make old files valid. If a dependency cannot be checked, submission stays paused until checks recover.

## Verification

Evidence is recorded in `test-results/review-gates-20261111/`. Browser checks are desktop engines/emulated viewports, not physical-device acceptance. No live partner acceptance is claimed.

| Check | Command | Actual result / evidence |
|---|---|---|
| TypeScript | `npm run typecheck` | PASS, exit 0; `typecheck.log` |
| Build, safe startup, readiness | `./Start-DriveMatch.ps1 -Build -NoBrowser` | PASS, exit 0; `build-final.log` |
| Unit calculations, exact staff authorization, readiness | `npx tsx --test tests/unit.test.ts tests/review-authorization.test.ts tests/review-readiness.test.ts` | 10 PASS, exit 0; `unit.log` |
| Required evidence gates | `npx tsx tests/review-gates.ts` | RG-API-01–07: 7 PASS, exit 0; `api-final/results.json`, `api-final.log` |
| Existing submission/security/independent recovery | `npx tsx tests/review-step.ts` | 10 groups PASS, exit 0; `api-regression/results.json`, `api-regression.log` |
| Production/live/remote boundary rejection | `Get-Content -LiteralPath tests/review-boundary.mjs -Raw \| docker compose exec -T api node --input-type=module` | 3 PASS, exit 0; `boundary.json`; test-process settings only, no egress |
| Focused Review browsers | `npx playwright test tests/browser/review-gates.spec.ts tests/browser/review-step.spec.ts --project=chromium --project=webkit` | 26 PASS, exit 0; `browser/results.json`, `browser.log` |
| Complete earlier-screen and submission journeys | `npx playwright test tests/browser/journey.spec.ts --grep '768x1024\|1440x900' --project=chromium --project=webkit` | 4 PASS, exit 0; `journey/results.json`, `journey.log` |
| Architecture, routes and live OpenAPI | `npm run test:structure` | ARCH01–04 PASS, exit 0; `structure-results.json`, `structure.log` |
| Additive OpenAPI readiness fields | Read-only GET `/api/docs-json`, assert required `applicationId`, `applicationVersion`, nullable `validUntil` | RG-CONTRACT-01 PASS, exit 0; `openapi-results.json` |
| Exact source/images/migrations | `node scripts/candidate-manifest.mjs` | PASS, exit 0; `candidate-manifest.json`, `manifest.log` |
| Scoped preservation | Compare pre-edit and installed source hashes and submission/worker functions | PASS; `preservation.json`, source diffs and pre-edit copies |

Commands use evidence-specific `DM_TEST_EVIDENCE_DIR` and `PLAYWRIGHT_JSON_OUTPUT_NAME` paths where supported. Initial API results are retained under `api/`; the final expanded seven-group run is under `api-final/` and includes incomplete-offer rejection. Repeated runs are not counted as additional distinct tests.

Focused browser sizes: 390×844, 768×1024, 1024×768, 1440×900 and 1920×1080. Tests exercise automatically changing document readiness, dependency failure/recovery, real saved-offer expiry, earlier-quotation warnings, mismatched revision responses, linked document fixes, no sharing requests, duplicate click protection, retry after failure and two persisted receipts. Narrow ready and desktop blocked screenshots were visually inspected; all screenshots are under `browser/screenshots/`.

The four full journeys cover Customer lookup, Vehicle quotation save, automatic Finance comparison/explicit selection, actual document upload/scan/review, automatic Review readiness, offline blocking, final submission, both local receipts, reopen/refresh and logout. They passed in Chromium/WebKit at 768×1024 and 1440×900. Total distinct browser cases in this run: **30 PASS, 0 FAIL**. Full journey screenshots are under `journey/screenshots/`.

Final runtime source SHA-256: `eeb3b6dd1f39ad1df77c38488aea69fd39189fafa90a03276146e10b276f895f`. API/worker regression ran on `413ff4594a1dd575f063802be7904f501cba409154e3456ebdc8f5697b7d4886`; only the additive OpenAPI schema description changed afterward. This exact difference is recorded in `preservation.json`. Targeted API, browser, boundary, architecture and installed-schema checks ran on the final candidate. Build/image IDs, source hashes and installed migration checksums are in the manifest; Git HEAD alone does not identify this previously dirty checkout.

Firefox and physical devices were NOT_RUN in this repair. External providers were NOT_RUN and remain disabled. All tests here are local synthetic tests, not bank/CRM business acceptance. No remaining code blocker was found in the targeted Review checks.
