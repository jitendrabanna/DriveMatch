# Compact Vehicle cards — 10 November 2026

This follows the earlier Vehicle save repair and implements the detailed card requirements in the existing `D:\DriveMatch` checkout. URL: `http://localhost:7180`. Local synthetic mode remains enabled.

## What changed

- Three current database options: Demo Aurora City Comfort Blue, Demo Meridian Tourer Comfort Silver, and Demo Summit Cross Comfort Red. Names, price IDs and variant IDs come from the authorized catalogue. No invented real-manufacturer association or frontend price list was added.
- Compact two-column cards where space permits, one column below 600px. Each includes one native radio input, local coloured thumbnail, brand/model, variant, colour/swatch and current on-road price. The entire card is clickable with a visible selected state and keyboard focus.
- Three SVG thumbnails live in `web/public/vehicles/`. These are original generic illustrations, not manufacturer photographs. There is no hotlink or external image request. Failed/missing assets and unmapped models use an inline local SVG fallback.
- The display has at most four cards. The exact saved authorized price has a reserved slot even if it is outside the first four catalogue entries. Reopening preselects that price; no first-option default replaces it.
- An inactive or expired saved vehicle remains a checked, disabled historical choice while its existing quotation stays unchanged. It cannot be saved as a new quotation. A price outside the currently authorized branch is not disclosed by the saved-vehicle response. Revoked brand mapping is not treated as ongoing catalogue authority.
- Customer-specific source files are unchanged. Continue to Finance still uses the previously implemented save behavior. No new migration, seed version or database reset is needed: the existing three options are sufficient.

## Files

`web/app/vehicle-step.tsx`, `vehicle-options.ts`, `globals.css` and the existing Vehicle invocation in `workspace.tsx`; three `web/public/vehicles/*.svg` files; `api/src/modules/catalogue/vehicle-view.ts` and the existing application-details response; `tests/vehicle-options.test.ts` and `tests/browser/vehicle-step.spec.ts`. `scripts/candidate-manifest.mjs` now fingerprints local public assets as well as application source. Existing Vehicle tests and documentation are retained.

The saved-vehicle read uses the existing authenticated application/branch checks, tenant transaction/RLS and active dealer-brand mapping. It does not mutate the saved quotation or its evidence scope. Unavailable prices remain rejected by the existing save service.

## Verification

Evidence: `test-results/vehicle-cards-20261110/`. Candidate source hash: `5b1cd0355742c62d458121558f38379796d43db92d82d76e5dff67f3f331d20a`; the candidate manifest identifies image IDs, migrations, local thumbnails and exact running source. Current Customer hash comparison is `customer-unchanged.json`.

Completed checks: TypeScript; six vehicle-option/seed units; VEH01–VEH09 API/database checks including authentication, CSRF, foreign price and cross-tenant denial; ARCH01–04; local image build/start; web/API/worker source and asset matching. All returned exit 0. Browser results are recorded separately in the final summary below.

The complete corrected Vehicle browser run passed **20/20** cases in Chromium/WebKit (exit 0), including five viewports, current catalogue IDs/totals, local thumbnail loads, colour swatches, two-column geometry, whole-card clicks, arrow-key selection, refresh, four-card retention, retired saved choice, missing/unmapped thumbnail fallback, save failure and lost-response retry. Actual screenshots are in `browser/`; `browser/results.json` has the final run. `browser/initial-results.json` and `browser-initial.log` preserve the first run's test failures; `browser/focused-results.json` records the three passing focused checks after correcting those assertions/timing. These reruns are not counted as additional unique tests.

Preview: [desktop](../test-results/vehicle-cards-20261110/browser/chromium-vehicle-1440.png) · [portrait tablet](../test-results/vehicle-cards-20261110/browser/chromium-vehicle-768.png) · [narrow screen](../test-results/vehicle-cards-20261110/browser/chromium-vehicle-390.png).

Final compatibility run: **14/14 PASS**, exit 0 (`regression/results.json`, `regression.log`): 12 existing Customer saved-state/idempotency cases and two complete S01–S13 journeys, including actual safe uploads/review and two independent local deliveries. Command: `npx playwright test tests/browser/customer-state.spec.ts tests/browser/journey.spec.ts --grep 'Read-only|Lost Continue|1440x900' --project=chromium --project=webkit`. All seven Customer-specific source files match the pre-change hashes. [Machine summary](../test-results/vehicle-cards-20261110/summary.json).

Commands (from `D:\DriveMatch`):

```powershell
npm run typecheck
npx tsx --test tests/vehicle-options.test.ts tests/vehicle-seed.test.ts
.\Start-DriveMatch.ps1 -Build -NoBrowser
npx tsx tests/vehicle-step.ts
npx playwright test tests/browser/vehicle-step.spec.ts --project=chromium --project=webkit
npm run test:structure
node scripts/candidate-manifest.mjs
```

`DM_TEST_EVIDENCE_DIR` and `PLAYWRIGHT_JSON_OUTPUT_NAME` direct results into the dated folder. Browser cases use separate synthetic purchases. Additional catalogue rows for the >4/retired-choice checks are test-owned copies and are deactivated in `finally`; existing vehicle records, prices and user applications are not altered. Initial browser output is retained: its CSS-string column-count assertion was replaced with actual card-position checks, and test navigation now waits before reload.

Firefox and physical devices were not exercised in this follow-up. No live-provider, full historical T01–T40, load or recovery certification is claimed.
