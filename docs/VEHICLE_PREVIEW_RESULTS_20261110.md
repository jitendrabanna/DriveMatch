# Automatic Vehicle quotation — 10 November 2026

Implemented in the existing `D:\DriveMatch` checkout, running at `http://localhost:7180` in local synthetic mode. This report covers the requested selection-to-preview-to-save repair. Earlier card and Customer reports remain historical evidence.

## Behavior

- Selecting a car immediately requests its quotation from the authenticated backend. There is no Calculate, Fetch, Preview or separate Save button.
- The existing right panel is titled **Vehicle quotation**. It shows ex-showroom, registration, insurance, accessories, other charges, discount, on-road total and **Valid until**, with the existing currency rules and IST display.
- During retrieval the panel clears previous amounts and shows a loading message. Continue is disabled until the current selected price has a valid result. Aborted, late or mismatched responses cannot replace the latest selection.
- A failed request clears the quotation and explains how to retry by clicking the selected card. An expired result disables Continue and requires refreshing the selection.
- Selection performs no quotation, application-history, reference or delivery writes. **Continue to Finance** validates and saves the exact reviewed price components and expiry, then opens the existing Finance screen.
- The server checks a signed preview proof bound to the current session, tenant, branch, purchase and source-price fingerprint. A changed source, altered proof or proof from another purchase is rejected. The browser cannot override price components or extend validity.
- Preview and persistence share the original decimal calculation. Validity is the earlier of the source-price expiry and 24 hours. Reopening an unchanged saved quotation preserves its existing validity; it is not extended by a read. An unchanged save/retry returns the existing quote version.
- New purchases still begin without a selected car. Saved authorized choices remain selected, including historical unavailable choices; these cannot be continued as new quotations. Only an actual matching persisted quote is labelled saved.

No schema migration or seed command is needed. The existing three vehicle/price options are used. No Customer source, downstream finance rule, live provider, dependency version or deployment architecture was changed.

## Changed source and tests

| Area | Files |
|---|---|
| Vehicle UI | `web/app/vehicle-step.tsx`, Vehicle callback in `web/app/workspace.tsx`, validity wrapping in `web/app/globals.css` |
| Catalogue API | `api/src/modules/catalogue/controller.ts`, `service.ts`, new `quotation-values.ts`, new `preview-proof.ts` |
| Contract | `api/src/shared/openapi.ts`, `tests/contracts/phase1-routes.json`, `docs/API_CONTRACT.md` |
| Verification | `tests/quotation-values.test.ts`, `tests/vehicle-preview.ts`, `tests/browser/vehicle-preview.spec.ts`, preview-ready waits in `tests/browser/vehicle-step.spec.ts` |

The existing quote API accepts an optional `previewToken` for backward compatibility with existing internal API callers. The updated Vehicle screen always supplies it. Legacy callers without this token continue to use the existing authenticated current-price save and validation; they do not gain price-override capability.

## Evidence and commands

Evidence root: `test-results/vehicle-preview-20261110/`. Candidate source SHA-256: `7082c6b0b2d5d2b92eefc30d3fd8e2c8fd2adc03b825e92f848ed5133d4ddcb0`. `candidate-manifest.json` records migration identities, image IDs, source/assets and the running web/API/worker match. The worktree has existing uncommitted changes; this is a worktree candidate, not a newly created commit.

| Check | Actual result | Evidence |
|---|---|---|
| TypeScript | PASS, exit 0 | `typecheck.log` |
| Decimal/validity/vehicle-option units | 10 PASS, exit 0 | `unit.log` |
| PRE01–PRE08 API/database groups | 8 PASS, exit 0 | `api/results.json`, `api.log` |
| Existing VEH01–VEH09 groups | 9 PASS, exit 0 | `api-regression/results.json`, `api-regression.log` |
| Vehicle browser suite | 28 PASS, exit 0, Chromium/WebKit | `browser/results.json`, `browser.log` |
| Customer / complete journey regression | 14 PASS, exit 0, Chromium/WebKit | `regression/results.json`, `regression.log` |
| Architecture contract checks | ARCH01–04 PASS, exit 0 | `structure.log` |
| Build/start and running source | PASS, exit 0 | `build-start.log`, `manifest.log`, `candidate-manifest.json` |
| Customer source preservation | All seven checked files unchanged | `customer-unchanged.json` |

The ten viewport handoff cases were repeated after adding an explicit wait for the quotation and validity before screenshots: 10/10 PASS, exit 0 (`browser/layout-results.json`, `layout.log`), not ten additional unique tests. Screenshots of the running application: [desktop](../test-results/vehicle-preview-20261110/browser/chromium-vehicle-1440.png), [portrait tablet](../test-results/vehicle-preview-20261110/browser/chromium-vehicle-768.png), [narrow layout](../test-results/vehicle-preview-20261110/browser/chromium-vehicle-390.png), [narrow quotation detail](../test-results/vehicle-preview-20261110/browser/chromium-vehicle-390-panel.png). The desktop and narrow quotation layouts were visually inspected, including the full validity and Continue area.

The final compatibility run passed 12 existing Customer saved-state/idempotency cases and two complete S01–S13 journeys, including real uploads, safety processing, review, both independent simulator deliveries and persisted reopening. These 14 cases plus the 28 Vehicle cases give **42 distinct passing browser cases** in the declared scope. [Machine summary](../test-results/vehicle-preview-20261110/summary.json).

PRE01 proves browsing has no business writes; PRE02 covers total and expiry; PRE03/06 cover tampered/wrong-price/wrong-purchase proofs; PRE04 proves the saved values/expiry match the preview, unchanged retries preserve the quote and client override fields are ignored; PRE05 exercises anonymous/cross-tenant/foreign-price/invalid-ID/CSRF denial; PRE07/08 reject changed and expired price sources. Price changes in these tests apply only to test-owned copies, deactivated afterward. Existing prices and user purchases are not edited by those cases.

The 28 Vehicle browser cases comprise eight preview checks and 20 existing card/save checks, across Chromium and WebKit. They cover late-response races, loading, error/retry, expiry, mismatched results, five sizes (390x844, 768x1024, 1024x768, 1440x900, 1920x1080), saved choice retention, local image fallback, single-request double-click behavior and lost-response recovery.

```powershell
npm run typecheck
npx tsx --test tests/unit.test.ts tests/quotation-values.test.ts tests/vehicle-options.test.ts
.\Start-DriveMatch.ps1 -Build -NoBrowser
npx tsx tests/vehicle-preview.ts
npx tsx tests/vehicle-step.ts
npx playwright test tests/browser/vehicle-preview.spec.ts tests/browser/vehicle-step.spec.ts --project=chromium --project=webkit
npx playwright test tests/browser/vehicle-step.spec.ts --grep 'Vehicle cards and saved Finance handoff' --project=chromium --project=webkit
npx playwright test tests/browser/customer-state.spec.ts tests/browser/journey.spec.ts --grep 'Read-only|Lost Continue|1440x900' --project=chromium --project=webkit
npm run test:structure
node scripts/candidate-manifest.mjs
```

`DM_TEST_EVIDENCE_DIR` and `PLAYWRIGHT_JSON_OUTPUT_NAME` select the dated result paths. Local integration tests use new synthetic purchases and the current private test credentials without printing them.

The initial browser run had 26 passes and two failures: its synchronous double-click helper clicked Continue while the new asynchronous preview was still loading. The test now explicitly waits for an enabled button before exercising double-click deduplication; the application loading guard was preserved. `browser/initial-results.json` and `browser-initial.log` retain this result. Screenshot tests also wait for the full quotation/expiry before capture so a loading panel's old page height cannot clip the image. Reruns are not additional unique tests. Initial type errors were corrected before the build; a unit fixture was corrected from 700,000 to its intended 720,000 ex-showroom input, rather than altering the calculation to fit its expected total.

## Remaining verification limits

Firefox and physical devices were not exercised in this follow-up. The full historical T01–T40, load, restore and live-partner acceptance suites were not rerun. Browser fault injection is labelled test-only; the backend price/authentication/persistence checks use the actual local API and PostgreSQL. Simulator delivery is not real bank or CRM acceptance.
