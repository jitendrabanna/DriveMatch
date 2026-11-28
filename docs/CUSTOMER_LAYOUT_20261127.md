# Customer screen layout repair

27 November 2026 · Workspace `D:\DriveMatch` · URL http://localhost:7180

Implemented and installed build `V5oKOBzcPXMGhbCVXn9cB`. No migration, seed, reset or additional setup is required. Refresh an existing browser tab to load the updated frontend.

## Implemented layout

New Application immediately shows the existing shared shell, Leads navigation, consultation background, compact Customer Details/branch context, all five workflow stages, the empty identifier input, 13 customer fields and five financial metrics. Empty values are dashes. Both white panels persist during loading, success and failure. Genuine zero amounts, missing information, identifier masking and optional additional source fields are preserved.

Continue to Vehicle stays visible at the bottom-right, disabled until a valid lookup is ready. The ordinary desktop panels reserve their height; the action bar occupies a reserved row in normal document flow. It does not overlay fields or hide overflow. The existing Edit profile details / view history disclosure is a compact control at the left of this bar on an applicable saved customer. Its original edit form, version-save handler and history remain available when expanded.

Vehicle's Continue to Finance, Finance's existing Continue with selected offer, Documents' Review submission and Review's Submit to Dealer CRM use the shared right-aligned action area. Per-bank Confirm selection actions remain with their respective offers. Their handlers and validation conditions are preserved. No dashboard content, shared artwork, backend, calculations or delivery payloads were redesigned.

## Navigation and persistence

- The new stepper needs no application ID. Customer is current; the other four stages are genuinely disabled and show locks. A read-only lookup cannot unlock them.
- Continue uses the existing idempotent save endpoint and waits before navigating. Failed or uncertain saves retain the selection and reuse the same operation key on retry.
- Saved customer readiness enables Vehicle; a saved quotation enables Finance; a permanent lead enables Documents; the saved lead/checklist enables Review. These are navigation milestones, not substitutes for current-quote/offer/document checks at submission. Existing expired evidence remains subject to its original validation.
- Unsaved identifier changes disable later navigation. A successful saved lookup refreshes application context before continuation. Returning to Customer restores the saved identifier, profile and reached milestones. Query-string navigation cannot unlock an unavailable stage.
- Submitted/withdrawn purchases retain their existing read-only navigation and history. No lookup or save is enabled on that read-only Customer screen.
- Final DM reference allocation remains in explicit bank selection. Opening New Application and performing lookup do not call draft/lead creation or submission endpoints.

## Files

| File | Change |
|---|---|
| `web/app/customer-lookup.tsx` | Persistent panels, status-message area, disabled initial Continue, shared action row, read-only guard |
| `web/app/customer-profile-fields.tsx` | Compact field grids, neutral placeholders, local decorative SVG icons, preserved source formatting/optional fields |
| `web/app/customer-layout.css` | Scoped desktop/tablet/narrow layout, panel heights, compact context, action rows and shallow stepper |
| `web/app/workflow-layout.tsx` | Shared stepper and action-row components |
| `web/app/workflow-progress.ts` | Navigation derived from saved milestones |
| `web/app/workspace.tsx` | Empty/resumed screen composition, saved route guard, compact editor, Documents/Review action placement |
| `web/app/vehicle-step.tsx` | Existing save-and-continue button moved into the action row |
| `web/app/finance-step.tsx` | Existing selected-offer continuation moved into the action row |
| `web/app/layout.tsx` | Loads scoped stylesheet |
| `tests/workflow-progress.test.ts` and `tests/browser/customer-layout.spec.ts` | Targeted navigation/layout checks |
| Existing customer state/profile/error/race browser specs | Empty-state assertions now require persistent placeholders and disabled continuation rather than absent elements |

The existing upload, Vehicle save, Finance save, bank-choice and final-submit handlers compare unchanged against the pre-task source snapshot. Customer lookup/continue add only the read-only guard within their existing handlers. [Handler comparison](../test-results/customer-layout-20261127/handler-comparison.json).

## Actual verification

**54 distinct browser cases passed in Chromium/WebKit**, with zero outstanding failures. The final 16-case layout/dashboard run repeats cases already included in that count. **17 targeted unit tests passed.**

| Execution | Result | Evidence |
|---|---|---|
| API/web TypeScript checks | PASS, exit 0 | [Log](../test-results/customer-layout-20261127/typecheck.log) |
| Production web build and scoped web replacement | PASS, exit 0 | [Build](../test-results/customer-layout-20261127/build.log), [installation](../test-results/customer-layout-20261127/start-web.log) |
| Navigation, identifier matching, vehicle options, finance-input and review-readiness units | 17 PASS | [Log](../test-results/customer-layout-20261127/unit.log) |
| Focused Customer layout, invalid/unknown/duplicate/unavailable lookup, stale response and lost-save recovery | 30 PASS, 53.4s | [Results](../test-results/customer-layout-20261127/final-customer-results.json) |
| Existing saved-customer, versioned editing, Vehicle save/retry, selected Finance offer, Dashboard and document-to-submission regressions | 24 PASS, 124.2s | [Results](../test-results/customer-layout-20261127/regression-results.json) |
| Final panel-height/tablet-context adjustments plus Dashboard regression | 16 PASS, 30.3s | [Results](../test-results/customer-layout-20261127/accepted-results.json) |
| Nine installed source hashes and whitespace diff check | PASS | [Source verification](../test-results/customer-layout-20261127/source-verification.json) |

The successful browser submission tests used synthetic test purchases and confirmed two independent local simulator receipts. The end-to-end document smoke tests uploaded, safety-scanned and reviewed three files, reached ready-to-submit Review, and deliberately made no submission. No live provider was used and no existing data was reset. Other tests created synthetic drafts as required to verify persistence and retry behavior.

Normal initial/populated screens were measured at 1366×768 and 1920×1080 with browser viewport scale and CSS zoom both 1. There was no page overflow at those desktop sizes. At 1366×768, both initial/populated panels are 304px high and the action bar starts at y=674.25px in both states. Tablet checks covered 1024×768 and 768×1024; narrow checks covered 390×844. Necessary scrolling remains available for smaller viewports, long values and expanded editing. A separate rendering fixture checked unknown income versus a genuine zero and long address/employer values with profile text enlarged to 200%; it was never saved.

Initial runs found desktop overflow of 5–13px. These failures were retained, the spacing corrected without clipping/scaling, and the affected checks passed afterward: [first run](../test-results/customer-layout-20261127/first-results.json), [intermediate run](../test-results/customer-layout-20261127/customer-results.json). No assertion was relaxed to hide overflow.

No configured lint script is available. Firefox, physical devices, native browser-menu zoom, the full security/fault matrix and backup/restore were not exercised in this repair. The 200% test is enlarged profile text, not a claim of native browser zoom testing. No remaining blocker was found in the repaired flow.

## Screenshots of the running application

- [Initial Customer screen, 1366×768](../test-results/customer-layout-20261127/accepted-screenshots/chromium-initial-1366.png)
- [Populated Customer screen, 1366×768](../test-results/customer-layout-20261127/accepted-screenshots/chromium-populated-1366.png)
- [Returned-to-Customer screen and compact editor action](../test-results/customer-layout-20261127/accepted-screenshots/chromium-returned-1366.png)
- [Populated desktop, 1920×1080](../test-results/customer-layout-20261127/accepted-screenshots/chromium-populated-1920.png)
- [Tablet, 768×1024](../test-results/customer-layout-20261127/accepted-screenshots/webkit-populated-768.png)
- [Narrow layout](../test-results/customer-layout-20261127/accepted-screenshots/chromium-populated-390.png)

## Reproduction commands

```powershell
npm run typecheck
npx tsx --test tests/workflow-progress.test.ts tests/customer-identifier.test.ts tests/customer-lookup-match.test.ts tests/vehicle-options.test.ts tests/finance-inputs.test.ts tests/review-readiness.test.ts
docker compose build web
docker compose up -d --no-deps web
$env:PLAYWRIGHT_BROWSERS_PATH='D:\Caches\drivematch-playwright'
# Set DM_TEST_EVIDENCE_DIR / DASHBOARD_EVIDENCE_DIR / SCENERY_EVIDENCE_DIR
# and PLAYWRIGHT_JSON_OUTPUT_NAME to a fresh evidence folder when rerunning.
npx playwright test tests/browser/customer-layout.spec.ts tests/browser/customer-errors.spec.ts tests/browser/customer-lookup-race.spec.ts tests/browser/customer-state.spec.ts --grep 'CUSLAY|Invalid input|Ambiguous|Dependency error|Saved Customer|Repeated Enter|Lost Continue' --project=chromium --project=webkit
npx playwright test tests/browser/customer-state.spec.ts tests/browser/customer-profile.spec.ts tests/browser/customer-lookup.spec.ts tests/browser/vehicle-continue.spec.ts tests/browser/finance-state.spec.ts tests/browser/review-step.spec.ts tests/browser/scenery.spec.ts tests/browser/dashboard-controls.spec.ts --grep 'Read-only search.*1440|Customer screen empty state.*1440|Unknown stored fields|Saved draft without|Customer lookup Enter.*1440|profile correction|CONT01|CONT02|FINSTATE_UI saved changed values.*1440|REVIEW-UI-01.*1440|SCENERY persisted|DASHCTL01.*1366' --project=chromium --project=webkit
npx playwright test tests/browser/customer-layout.spec.ts tests/browser/dashboard-controls.spec.ts --grep 'CUSLAY|DASHCTL01.*1366' --project=chromium --project=webkit
```
