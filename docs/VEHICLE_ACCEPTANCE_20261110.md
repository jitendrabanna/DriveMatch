# Vehicle acceptance A–H — 10 November 2026

Workspace: `D:\DriveMatch`. Application: `http://localhost:7180`. Scope: the existing Vehicle step and its Customer/Finance handoffs. Mode: local synthetic demonstration.

## Current execution

**A–H PASS in Chromium and WebKit at the specified viewport sizes. Firefox acceptance is BLOCKED by browser startup.** The application was rebuilt and started with `Start-DriveMatch.ps1 -Build -NoBrowser`. No new application defect was found in the executed checks, and no implementation change was needed.

| Executed check | Actual result |
|---|---|
| Vehicle browser checks | 38 PASS across Chromium/WebKit |
| Customer state/handoff regression | 12 PASS across Chromium/WebKit |
| Full customer-to-document/delivery journey | 2 PASS across Chromium/WebKit at 1440×900 |
| Vehicle/preview/record-preservation API groups | 24 PASS |
| Calculation/quotation/option units | 10 PASS |
| Architecture/API contract | ARCH01–04 PASS after startup |
| Type check, build/start, source/runtime comparison | PASS; exit 0 |
| Firefox attempts | 26 runner failures; browser never launched; acceptance BLOCKED |

There were **78 attempted browser cases: 52 passed and 26 failed at Firefox launch**. None of the 26 reached application assertions. This is not 78 passing tests. Both Firefox commands exited 1 with `browserType.launch: spawn UNKNOWN`; their unmodified logs/results are retained. The executable exists and has a Windows executable header, but that does not prove it can launch. Browser installation/host startup troubleshooting and a Firefox rerun remain outstanding.

The initial API-contract check could not reach localhost (`fetch failed`, exit 1). Its original log and result remain in `structure-initial.log` and `structure-initial-results.json`. After startup, ARCH01–04 passed with exit 0. The initial run is not counted as a pass.

## What each acceptance check tests

| Check | Simple-English test | Evidence exercised |
|---|---|---|
| A | Open Vehicle. See three compact cards with local car images, brand/model, variant, colour and swatch. There is no vehicle dropdown. | Vehicle card browser cases at five viewport sizes; VEH01; screenshot inspection. |
| B | Choose City, Tourer and Cross in turn. Only the selected radio is active. The quotation loads automatically, showing respectively ₹8,20,000, ₹10,20,000 and ₹12,50,000. Selection alone writes no quotation. | Vehicle card browser cases; PRE01/02 check all price components against database-backed catalogue values. |
| C | Delay one quote, then select another car. The latest selection wins. During loading, failure, expiry or a mismatched response, old values cannot enable Continue. | Four `vehicle-preview.spec.ts` cases in each engine; PRE03/06/07/08. |
| D | There is no Save vehicle quotation button. Continue waits for save and an authoritative application read before opening Finance. Selection and stage navigation are locked during saving. | Card cases and CONT01; VEH03. |
| E | Simulate a failed save or lost response. Stay on Vehicle with the selected car, retained quote and retryable error. Repeated clicks/Enter and retries cannot create another quote version. | CONT02/03, save-failure and lost-response cases; VEH03/04 and REC04. |
| F | Finance uses the saved quote ID/version and new total. Returning, refreshing and signing out/in restore that saved vehicle. An unsaved preview never replaces Finance's saved quote. | CONT01/04; REC_UI; REC02/04/07. |
| G | The fictional-catalogue paragraph and Simulated catalogue suffix are absent. Valid until still displays its date/time. Expired quotes cannot continue or overwrite a saved quote. | Card and preview browser cases; VEH08 and PRE08. |
| H | Customer lookup still works in the same branch. Customer/application/reference/history/document associations are retained. Desktop/tablet cards, keyboard selection and missing-image fallback work. Other steps still complete their existing demo journey. | Customer-state browser cases; REC01–07; VEH07/PRE05; fallback/card cases; full journey regression; source comparison. |

The backend tests use actual PostgreSQL persistence, authorization and local worker processing. Browser recovery tests deliberately delay, reject or alter responses to exercise errors; those injected failures do not represent a live provider. Full journeys exercise actual uploaded bytes, scanner processing, document review and two independent **local simulated** deliveries.

## Candidate and unchanged scope

Source SHA-256: `075dd1f6d8d732a0f5cb5ccabc82dbb334ef2c612ec7c69f135c5764d401bbb0`.

`candidate-manifest.json` records running image IDs, migrations, dataset and source hashes. `source-comparison.json` compares this run with the previous record-preservation candidate: no application files changed, no files removed, migrations unchanged, and web/API/worker sources match the checkout. The checkout contains existing uncommitted work, so the source manifest, rather than Git HEAD alone, identifies the tested candidate.

No implementation repair, new migration, price seed change or Customer-screen change was needed during this acceptance run. Normal startup applied existing idempotent seeds. Tests created their own synthetic purchases and temporary catalogue records; temporary prices were deactivated in their cleanup. No existing presenter application was deleted or reset. The application was left running.

## Reproducible commands

Commands run from `D:\DriveMatch`. `DM_TEST_EVIDENCE_DIR` directs each suite to the subfolder listed below, and `PLAYWRIGHT_JSON_OUTPUT_NAME` sets the corresponding browser JSON report. The tests obtain local demo credentials privately; credentials are not included in this report.

```powershell
npm run typecheck
npx tsx --test tests/unit.test.ts tests/quotation-values.test.ts tests/vehicle-options.test.ts
.\Start-DriveMatch.ps1 -Build -NoBrowser
node scripts/candidate-manifest.mjs
npm run test:structure
npx tsx tests/vehicle-step.ts
npx tsx tests/vehicle-preview.ts
npx tsx tests/vehicle-records.ts
npx playwright test tests/browser/vehicle-step.spec.ts tests/browser/vehicle-preview.spec.ts tests/browser/vehicle-continue.spec.ts tests/browser/vehicle-records.spec.ts tests/browser/customer-state.spec.ts --project=chromium --project=webkit --output=test-results/vehicle-acceptance-20261110/browser/artifacts
npx playwright test tests/browser/journey.spec.ts --grep '1440x900' --project=chromium --project=webkit --output=test-results/vehicle-acceptance-20261110/journey/artifacts
```

Evidence root: `test-results/vehicle-acceptance-20261110/`.

| Area | Evidence |
|---|---|
| Type checking / units | `typecheck.log`, `unit.log`, `check-exits.json` |
| Build / runtime identity / architecture | `build-start.log`, `manifest.log`, `candidate-manifest.json`, `runtime-exits.json`, `structure.log`, `structure-results.json` |
| Vehicle API, nine groups | `api-vehicle/results.json`, `api-vehicle.log` |
| Preview API, eight groups | `api-preview/results.json`, `api-preview.log` |
| Record preservation, seven groups | `api-records/results.json`, `api-records.log`, `api-records/before-inventory.json`, `api-records/after-inventory.json` |
| Vehicle and Customer browser checks | `browser/results.json`, `browser.log`, `browser/*.png` |
| Complete Customer-to-delivery journeys | `journey/results.json`, `journey.log`, `journey/journey-screens/` |
| Exit codes and unchanged source | `test-exits.json`, `source-comparison.json` |

Firefox used the same two Playwright commands with `--project=firefox`; its output/evidence directories are `firefox/` and `firefox-journey/`, with logs `firefox.log` and `firefox-journey.log`. `firefox-exits.json` records both exit-1 results. `firefox-diagnostic.json` records the read-only executable check. No browser installation or dependency change was performed. `summary.json` consolidates counts, exact candidate, preservation evidence, exit codes and limits.

The actual [768px portrait tablet layout](../test-results/vehicle-acceptance-20261110/browser/chromium-vehicle-768.png) and [1440px desktop layout](../test-results/vehicle-acceptance-20261110/browser/chromium-vehicle-1440.png) were visually inspected. Each shows three colour-matched local thumbnails, usable labels, one selected card, all quote components, Valid until and the single Continue action. The tablet stacks the panels; desktop places them side by side.

## Short manual check

1. Sign in, click **New application**, enter the synthetic mobile `0000000001`, and press Enter.
2. Click **Continue to Vehicle**. Select each car and check that the quotation changes immediately.
3. Select the car you want. Click **Continue to Finance** once. Confirm the saved on-road total in Finance.
4. Click **Vehicle** in the step bar. The saved car should still be selected. Refresh and check it again.
5. Sign out, sign in, find the saved purchase in **Leads**, and reopen it. The saved car and quotation should be retained.

The automated tests additionally cover deliberately failed requests, late responses, concurrent retries, expired prices and unauthorized access; these do not require the presenter to alter the database.

## Limits

Passing Chromium/WebKit viewport tests cover 390×844, 768×1024, 1024×768, 1440×900 and 1920×1080. They are not physical tablet/device acceptance. An initial browser-availability probe in the restricted shell could not see the installed executables; the same check in the actual test environment confirms all three executable files exist (`browser-availability.json`). Firefox still fails to launch and remains BLOCKED. Physical devices, live providers, load and backup/restore were not exercised in this targeted acceptance run. No whole-application completion or production-readiness claim follows from these checks.
