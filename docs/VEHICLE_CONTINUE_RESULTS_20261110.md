# Vehicle save-and-continue — 10 November 2026

Workspace: `D:\DriveMatch`. Verified local URL: `http://localhost:7180`. Mode: local synthetic demonstration. This is a targeted repair to the existing Vehicle screen and its handoff, with the existing quotation-save API and database lifecycle retained.

## Changes

**Continue to Finance** remains the only primary finishing action. The separate Save vehicle quotation button is absent. The flow is:

1. Check the selected authorized card and its current, unexpired preview.
2. Lock that selection and disable Continue and the purchase-stage buttons while saving.
3. Call the existing quote-save action with the selected price, signed preview and application row version. Server authorization, branch scope, exact decimal prices, expiry and concurrency checks remain unchanged.
4. Await the save receipt, then fetch authoritative application data and current preflight. Check that the saved quotation ID matches the receipt, the price/customer/purchase match, the version and total are present, the quote is unexpired and the purchase remains editable.
5. Set application state from that saved response and then open the existing Finance step. Finance receives the saved ID/version, selected vehicle and total; there is no second confirmation.

A transient save or confirmation-read failure now keeps the exact selected car, component values and validity visible. A focused error explains the failure and Continue can be retried. Passive polling does not replace this retained preview. Previously, the component cleared the preview and requested it again after every save attempt.

Conflicts, invalid prices and expiry require revalidation/reselection; they are not bypassed to enable retry. Repeated clicks and Enter while saving are guarded. If the server saved successfully but the response/read failed, an unchanged retry uses the existing quotation ID/version. A changed quotation still creates its normal new version and invalidates old comparisons through the existing server logic.

The handoff ignores results after the user leaves the purchase or changes session context. Old background reads cannot overwrite its new confirmed state. No new provider, database table, migration, seed or key is required.

## Files

| File | Change |
|---|---|
| `web/app/vehicle-step.tsx` | Keep preview on failure, separate/focus save errors, require refresh after a validation conflict, preserve duplicate-request lock. |
| `web/app/workspace.tsx` | Vehicle-specific save/read/verify/state-update/navigation sequence; disable stage buttons only while Vehicle is busy. Other action handlers and screen business logic remain unchanged. |
| `tests/browser/vehicle-continue.spec.ts` | Four failure/order/retry cases, run in both Chromium and WebKit. |
| This report, `DEMO_GUIDE.md`, `API_CONTRACT.md`, `IMPLEMENTATION_STATUS.md`, `TEST_RESULTS.md`, `TRACEABILITY.md` | Current behavior and verification links. |

All seven previously tracked Customer-specific source files match their pre-change hashes (`customer-unchanged.json`). Shared workspace changes are limited to Vehicle handling and its busy-stage guard. Existing user changes were preserved; no commit or reset was performed.

## Test coverage

| Test | Assertion |
|---|---|
| CONT01 | Hold the save and then the confirmation read separately. Stay on Vehicle; disable cards, Continue and stage navigation; double clicks/Enter cannot send a second request. Once released, Finance displays the newly saved Tourer total/version instead of the previously saved City quote. No lead reference or delivery is created. |
| CONT02 | A 503 save failure retains the selected vehicle, all components and validity. Block any new preview fetch to prove retry uses the retained preview; retry succeeds. The error receives keyboard focus. |
| CONT03 | Save commits, but reading the saved state fails. Stay on Vehicle with the same preview. Retry returns the same saved quote ID and version 1. |
| CONT04 | A test-injected mismatched saved price cannot open Finance. Preserve preview, require a fresh selection and then reuse the actual current quote. |
| PRE01–08 | Read-only previews; exact values and validity; tampered/wrong-price/cross-purchase proofs; current permissions/CSRF; changed and expired source rejection. |
| VEH01–09 | Current branch options, simultaneous unchanged saves, comparison preservation/invalidation, stale-tab denial, tenant/CSRF checks, expired/inactive prices and repeatable seeds. |

Faults in CONT01–04 are injected only into local browser test traffic. Their successful requests use the actual API/PostgreSQL save path. They do not represent partner acceptance. API negative-price tests modify only their isolated test-owned price copies, which are deactivated afterward.

Evidence root: `test-results/vehicle-continue-20261110/`. Candidate source SHA-256: `f2b1efffbe9981f5a59bad1202f13cad0f450bdf787f1b36297d739079d783ba`. `candidate-manifest.json` ties source/assets, migration identities and running web/API/worker image IDs together. This is a worktree candidate, not a new commit.

| Executed check | Result | Evidence |
|---|---|---|
| TypeScript | PASS, exit 0 | `typecheck.log` |
| Decimal/validity/option units | 10 PASS, exit 0 | `unit.log` |
| Focused CONT01–04 in two browsers | 8 PASS, exit 0 | `focused/results.json`, `focused.log` |
| Combined Vehicle save/preview/cards suite | 36 PASS, exit 0, Chromium/WebKit | `browser/results.json`, `browser.log` |
| Customer and complete journey compatibility | 14 PASS, exit 0, Chromium/WebKit | `regression/results.json`, `regression.log` |
| PRE01–08 API groups | 8 PASS, exit 0 | `api-preview/results.json`, `api-preview.log` |
| VEH01–09 API groups | 9 PASS, exit 0 | `api-vehicle/results.json`, `api-vehicle.log` |
| Build/start | PASS, exit 0 | `build-start.log` |
| Source/runtime and architecture | Match; ARCH01–04 PASS, exit 0 | `candidate-manifest.json`, `manifest.log`, `structure.log` |

The eight focused cases are included in the final 36 Vehicle cases; they are not added again when counting unique tests. The combined suite covers 390x844, 768x1024, 1024x768, 1440x900 and 1920x1080 layouts, saved choice retention, thumbnail fallback, automatic preview, stale responses, expiry, read-only browsing and save retry. [Retained-preview screenshot](../test-results/vehicle-continue-20261110/browser/chromium-retained-preview.png) and [retry detail](../test-results/vehicle-continue-20261110/browser/chromium-retry-detail.png) show the actual running application after a test-injected transient save failure; the detail was visually inspected.

The final compatibility run passed 12 existing Customer saved-state/idempotency cases and two complete S01–S13 journeys, including real upload bytes, safety/review, separate sharing choices, both independent local deliveries and persisted reopening. Total: **50 distinct browser cases passed**, zero failed/skipped in these selected suites. [Machine-readable summary](../test-results/vehicle-continue-20261110/summary.json). This total excludes the eight repeated focused cases and does not expand the original acceptance denominator.

Commands from `D:\DriveMatch`:

```powershell
npm run typecheck
npx tsx --test tests/unit.test.ts tests/quotation-values.test.ts tests/vehicle-options.test.ts
.\Start-DriveMatch.ps1 -Build -NoBrowser
npx playwright test tests/browser/vehicle-continue.spec.ts --project=chromium --project=webkit
npx playwright test tests/browser/vehicle-continue.spec.ts tests/browser/vehicle-preview.spec.ts tests/browser/vehicle-step.spec.ts --project=chromium --project=webkit
npx playwright test tests/browser/customer-state.spec.ts tests/browser/journey.spec.ts --grep 'Read-only|Lost Continue|1440x900' --project=chromium --project=webkit
npx tsx tests/vehicle-preview.ts
npx tsx tests/vehicle-step.ts
node scripts/candidate-manifest.mjs
npm run test:structure
```

`DM_TEST_EVIDENCE_DIR` and `PLAYWRIGHT_JSON_OUTPUT_NAME` redirect each run to its dated path. Only local synthetic purchases are created by the tests. Existing presenter records and successful submissions are retained.

## Limits

Firefox, physical devices, load/recovery and the full historical T01–T40 register were not rerun for this targeted repair. No production or live-provider acceptance is claimed. No further Finance, Documents, Review, Customer, dashboard or authentication redesign was started.
