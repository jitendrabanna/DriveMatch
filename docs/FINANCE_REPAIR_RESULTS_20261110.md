# Finance repair — 10 November 2026

Historical initial repair report. Later Screen 3 changes supersede the 600 ms debounce and Finance-only aliases described below. Use the [final Finance completion report](FINANCE_COMPLETION_REPORT_20261110.md) for the current 500 ms behaviour, bank-master names, configuration and acceptance evidence. The original results below are preserved.

## Implemented scope

The existing Finance step automatically saves and compares after a 600 ms pause when Requested loan, Down payment and Tenure are valid for the saved vehicle quotation. The separate **Save inputs & compare** button is removed. An invalid total or incomplete amount produces a field error without a comparison request. A bank still requires explicit selection to allocate the permanent reference and generate the checklist.

Finance displays **State Bank of India**, **HDFC Bank** and **ICICI Bank**, as requested. These are presentation aliases for the existing three local simulator identities; they are not actual offers from those institutions. Rates, fees, source records and historical snapshots remain synthetic. The application-wide demo badge is retained. Annual rates display two decimals; the exact server calculation and stored precision are unchanged.

The SC01 success scenario now has a complete third offer using its existing 9.00% rate, fee and validity. Missing-fee, unavailable and ineligible scenarios remain separate. An already saved, current comparison is not silently rewritten by startup or by reopening: it is reused until inputs change or normal expiry requires another comparison.

## Implementation

| Files | Purpose |
|---|---|
| `web/app/finance-step.tsx` | Controlled fields, debounced single-flight save/comparison, current-input checks, retry and explicit selection; original offer/disclosure layout |
| `web/app/finance-inputs.ts` | Exact paise input checks, normalized input identity, two-decimal rate display and Finance-only bank aliases |
| `web/app/workspace.tsx` | Finance handoff to the existing evaluate endpoint; confirm persisted check/quote/inputs before rendering it |
| `web/app/globals.css` | Finance-only input columns at desktop/tablet/narrow widths |
| `api/src/modules/eligibility/service.ts` | Prefer an exact scenario-specific fixture over its generic fixture; refuse ambiguous configuration |
| `api/src/finance-seed.ts`, `api/src/bootstrap.ts`, `seeds/finance-offers-v1.json` | Checksum-validated, additive, idempotent SC01 offer scope and simulator fixture |
| `migrations/011_finance_scenario_offer.sql` | Nullable scenario profile relationship with tenant-safe foreign key on the existing simulation offer table |
| `tests/finance-inputs.test.ts`, `tests/finance-step.ts`, `tests/browser/finance-step.spec.ts` | Input/calculation, database/authorization and actual browser coverage |

Existing Customer/Vehicle and journey browser tests use the Finance heading instead of the removed save button to identify navigation. Their Customer/Vehicle assertions remain. The full journey checks inline Finance validation rather than submitting an intentionally invalid form.

## Persistence and recovery

- Existing application/customer locks and input-hash comparison reuse protect concurrent or repeated evaluation. New comparisons invalidate old selection/checklist/sharing through the existing lifecycle; they do not create a customer, purchase, lead reference or delivery.
- While values change, obsolete offer cards are hidden. An earlier request can finish persisting its own snapshot, but its results cannot be selected for newer inputs; the latest valid values are then compared in order.
- A failed comparison shows an explicit retry action and does not loop. Reopening reads server state. No comparison is sent while disconnected. Reconnection can save current valid Finance edits; it never submits a bank/CRM application.
- The server rechecks membership, branch, current profile/quote, expiry and exact money rules. Final bank selection continues using the existing server validation.
- No catalogue prices, historical comparisons, submitted snapshots, original document bytes or old seed receipts are rewritten. No live connector, dependency, credential or container role is added.

## Installation

From `D:\DriveMatch`, run `./Start-DriveMatch.ps1 -Build -NoBrowser`. The existing startup applies migration 011 and the additive FINANCE_OFFERS/v1 seed. No reset, manual SQL or destructive reseeding is required. Canonical address: `http://localhost:7180`.

## Simple manual check

1. Sign in and start an application using Asha's synthetic mobile `0000000001`.
2. Continue to Vehicle, select Aurora City, and continue to Finance.
3. Keep loan `650000`, down payment `170000` and tenure `60`. The saved on-road total is `820000`; three offers should appear automatically.
4. Change tenure to `48`. Wait for the comparison to finish. All three cards must use 48 months.
5. Change the loan to `600000`. Until down payment is changed to `220000`, an inline total error blocks comparison. After both values are valid, updated offers appear automatically.
6. Select a bank explicitly. The existing Documents step opens with one permanent reference. Return to Finance or reopen the purchase to see its saved inputs and comparison.

## Validation evidence

Workspace: D:\DriveMatch. Environment: Windows, Docker Desktop, PostgreSQL-backed LOCAL_SIMULATOR at http://localhost:7180. Dataset: PHASE1/v1, installed CUSTOMER_LOOKUP seeds, VEHICLE_CARDS/v1 and additive FINANCE_OFFERS/v1. Migration 011 is applied. No production provider was used.

| Check | Executed result |
|---|---|
| Type checking and image/startup build | PASS, exit 0 |
| Calculation, exact input, quote and option units | 13 PASS |
| Finance API/database groups FIN01–FIN07 | 7 PASS |
| Existing Vehicle/preview/record API groups | 24 PASS |
| Finance browser cases, Chromium + WebKit | 16 PASS |
| Existing Customer/Vehicle browser cases | 50 PASS |
| Complete lookup → quote → comparison → documents/review → two deliveries → reopen/logout | 2 PASS, Chromium + WebKit |
| Architecture/OpenAPI checks ARCH01–ARCH04 | 4 PASS |
| Firefox | NOT_RUN for this repair; prior launch failure remains unresolved |
| Physical tablets/phones | NOT_RUN |

The 68 distinct browser cases cover five viewport sizes: 390×844, 768×1024, 1024×768, 1440×900 and 1920×1080. This is browser emulation, not physical-device acceptance. Final reruns are not added again to this total.

### Finance acceptance mapping

| Requirement | Evidence |
|---|---|
| Valid inputs automatically persist and compare once | FIN_UI five viewport cases; FIN01/02; input units |
| Invalid/incomplete input does not save; late results cannot replace newer values | FIN_UI invalid/debounce/late-response; FIN03 |
| Failed acknowledgment retries without duplicate comparison; no offline send | FIN_UI failed comparison/offline; FIN02 |
| Three named, complete success offers; two-decimal rate display | FIN_UI five viewport cases; FIN01; rate unit |
| Missing-fee/unavailable outcomes and expiry still block selection | FIN06; FIN_UI exception/expiry |
| Explicit selection, same reference on later input change, preserved old result | FIN04; FIN_UI selection/reopen |
| Server authentication/branch/CSRF controls | FIN05; existing VEH/PRE/REC negatives |
| Non-destructive seed reapplication | FIN07; unchanged generic-fixture hash and purchase record |
| Customer/Vehicle and later workflow preserved | Source comparison, 50 Customer/Vehicle cases, 24 API groups, 2 full journeys |

The golden calculation was independently asserted in FIN01: 650000 principal, 60 months, 8.20%; EMI 13241.96, final instalment 13241.97, total payments 794517.61 and loan cash outflow 796877.61. Existing Decimal calculation source was unchanged.

### Evidence and commands

Evidence root: test-results/finance-repair-20261110/. Key files:

- static-exits.json, typecheck-final.log, unit-final.log: static checks and 13 units.
- final/api/results.json and final/api.log: FIN01–FIN07.
- final/browser/results.json and screenshots: initial corrected 16 Finance browser passes.
- regression/api-vehicle-step, regression/api-vehicle-preview, regression/api-vehicle-records: 24 API results; before/after record inventories in the last folder.
- regression/browser/results.json, regression/journey/results.json and regression/exits.json: 50 compatibility cases and 2 complete presenter journeys, all exit 0.
- final/structure-results.json and final/runtime-exits.json: four architecture checks and source/runtime match.
- delivery/candidate-manifest.json: final image identities, migration hashes, source hashes and verified runtime match.
- scope-comparison.json: unchanged Customer, Vehicle and downstream screen regions; no baseline source deleted.

Commands were run sequentially for shared-state suites. DM_TEST_EVIDENCE_DIR and PLAYWRIGHT_JSON_OUTPUT_NAME select each evidence directory. Credentials are read privately from the existing local handover configuration.

```powershell
npm run typecheck
npx tsx --test tests/unit.test.ts tests/finance-inputs.test.ts tests/quotation-values.test.ts tests/vehicle-options.test.ts
.\Start-DriveMatch.ps1 -Build -NoBrowser
npx tsx tests/finance-step.ts
npx tsx tests/vehicle-step.ts
npx tsx tests/vehicle-preview.ts
npx tsx tests/vehicle-records.ts
npx playwright test tests/browser/finance-step.spec.ts --project=chromium --project=webkit
npx playwright test tests/browser/vehicle-step.spec.ts tests/browser/vehicle-preview.spec.ts tests/browser/vehicle-continue.spec.ts tests/browser/vehicle-records.spec.ts tests/browser/customer-state.spec.ts --project=chromium --project=webkit
npx playwright test tests/browser/journey.spec.ts --grep '1440x900' --project=chromium --project=webkit
npm run test:structure
node scripts/candidate-manifest.mjs
```

### Candidate and earlier failures

Final source SHA-256: 46f4ee20776524fa756225ffc7413527fed3a0ca80f71b933183bb87717eade5. The complete 68-case regression candidate was 3e80f5d0b726bd454fbbe485fc3ac94e7bd1a443b752ea8995fce6adb0bf958b. The only subsequent runtime-source edit removed trailing whitespace from the Finance component invocation. delivery/format-only.json proves that difference; no behavior changed. Git HEAD alone does not identify this checkout because earlier user work is uncommitted/untracked.

Initial root api.log and browser.log/results are preserved. The first API test stopped on numeric JSON versus decimal-string comparison in its history assertion; the test now requests exact decimal text. The first browser run exposed unstable Finance input labels; explicit accessible labels fixed it. Its exception setup also needed an explicit SC10 application, because repaired normal customer onboarding intentionally starts SC01. Exception controls were not weakened. The first architecture fetch from the restricted shell failed; the authorized local runtime rerun passed all four checks.

The actual desktop and portrait-tablet screenshots were inspected. Costs and dates remain visible and the offer cards stack without horizontal overflow. Synthetic test purchases and their evidence remain available; no presenter purchase was reset or deleted.

The final image was rebuilt and all 16 Finance cases plus both full presenter journeys were rerun: **18 PASS**, exit 0. The exact command was `npx playwright test tests/browser/finance-step.spec.ts tests/browser/journey.spec.ts --grep 'FIN_UI|1440x900' --project=chromium --project=webkit`. See delivery/browser/results.json, delivery/browser.log and delivery/exits.json. Running web/API/worker source fingerprints match the final checkout; the build and manifest checks also exit 0. summary.json consolidates results without counting reruns twice.

### Remaining limits

No known blocker remains in the tested Finance save/compare/select flow. The bank names are Finance display aliases only; downstream stored simulator names and historical snapshots are preserved. Current saved comparisons retain their original results until a valid input change or expiry. No live bank offer/eligibility service, physical-device test, Firefox rerun, load test or new whole-application release acceptance is claimed.

