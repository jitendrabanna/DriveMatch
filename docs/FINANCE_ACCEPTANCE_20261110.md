# Finance repair — A–L acceptance results

Executed **10 November 2026** in `D:\DriveMatch`, at **http://localhost:7180**, using the existing local synthetic database, backend, file storage, scanner and worker. **A–L PASS in Chromium and WebKit.** These results are local-demo acceptance, not real bank or production acceptance.

No application defect was found in this acceptance run. Production source, screens, financial rules, bank IDs, seed configuration and migrations are unchanged from the preceding Finance state repair. Tests and evidence were strengthened. Existing saved work was not reset or deleted; the suites created separate synthetic purchases.

## Acceptance matrix in basic English

| Check | Result | What was actually checked | Executed evidence |
|---|---|---|---|
| A — Automatic save and comparison | PASS | The old Save inputs & compare button is absent. Valid amounts/tenure display saved offers without another click, Enter or blur. A test fills the final amount and waits for the request without leaving that field. | FIN_UI normal journey and invalid/debounce case; AUTO_UI coalesced amount/tenure case. |
| B — Prefilled values, reuse, edits and invalid inputs | PASS | Valid initial values compare once. A current matching comparison is reused on refresh/reopening. Changed inputs refresh; empty, partially typed, non-numeric and non-finite values do not save. | FIN02/03; AUTO_API01; FINSTATE02/06; normal FIN_UI, raw-input and saved-state browser cases. |
| C — Zero down payment and total validation | PASS | Zero remains a valid input value. Requested loan plus down payment must still equal the saved on-road total. LTV/eligibility rules may reject a bank offer even though the zero-down input itself is valid. | Finance input units; AUTO_API04; FIN03/08; AUTO_UI zero-down case. |
| D — Races, navigation and duplicate requests | PASS | Rapid edits use the latest values. A delayed old request cannot overwrite a newer server revision. Delayed replies cannot replace another purchase opened through Leads. Matching retries reuse one comparison; repeated rendering/expiry observation does not produce repeated requests. | RACE_API01–05; RACE_UI delayed dispatch/navigation/expiry cases; FIN_UI late-response and failure/retry cases; FINSTATE01/02. |
| E — Latest Vehicle quotation | PASS | The exact current quote ID/version, price and profile are used. Wrong quote context is rejected. An offer from the previous vehicle quote cannot be selected, both before and after the new comparison is saved. Vehicle waits for successful persistence before opening Finance. | AUTO_API02/03; AUTO_UI changed/new vehicle quote cases; CONT01–04. |
| F — Bank names and stable identities | PASS | HDFC Bank, ICICI Bank and State Bank of India appear correctly. The configured A/B/C IDs remain stable and tenant-scoped. Selecting each bank preserves its exact association on reopen and Review. | BANK_API01 and BANK_API_A/B/C; ten normal FIN_UI viewport cases. |
| G — Two-decimal rate display | PASS | Formatter checks cover 8.20%, 8.60%, 8.25% and 9.00%, including precision boundaries. Actual cards, selected summaries and frozen summaries retain original API rates while displaying two decimals. EMI/fees/totals remain unchanged. 8.25% is a formatter fixture, not an added bank offer. | Rate-format unit; independent golden/third-bank calculations; normal FIN_UI cases; full S01–S13 journeys. |
| H — Three complete offers | PASS | SC01 has three selectable offers at the same principal and tenure. The third bank's own 9.0000% source terms and costs match an independent integer/rational amortization calculation. Missing-fee, unavailable and ineligible cases remain visible and unselectable. | FIN01/06/08; FIN_ACCEPT_H unit; normal and negative FIN_UI cases. |
| I — Text cleanup with dates preserved | PASS | The specified Finance SIMULATED/source phrases are absent. Actual Quoted/Valid until timestamps from the API, terms version and header demo badge remain. | All ten normal FIN_UI viewport cases now compare displayed date/time/terms against authoritative API values. |
| J — Honest loading, error and expiry states | PASS | Invalid, saving, failed, stale and expired results cannot be selected. CURRENT disappears when it is not true. Failures keep entered values and offer a bounded retry action. Expired offers refresh; an expired Vehicle quote requires returning to Vehicle. | Finance current-state unit; RACE_API04–07; FIN_UI/AUTO_UI failure/quote-change/invalid-input cases; RACE_UI expiry cases. |
| K — Explicit lead creation and reference integrity | PASS | Auto-comparison does not create a lead/reference/documents/outbound event. Concurrent/repeated selection creates one reference. Continue with selected offer reuses the selection. Reconfirmation keeps the same reference and historical selection dates; submitted purchases stay read-only. | FINSTATE01–07; FIN02/04; FINSTATE_UI restore and submitted-state cases; full journeys. |
| L — Other screens and downstream flow | PASS | Customer lookup/profile and Vehicle save/retry still work. Four complete journeys reach Documents, review all three exact files, grant separate sharing permissions, submit once, observe both local deliveries and reopen the frozen history. Layout, focus/touch targets and overflow checks execute on tablet/desktop; Finance also executes at the narrow size. | Eight Customer cases, eight CONT cases, four S01–S13 journeys, ten normal Finance viewport cases. |

## Actual totals

| Category | Passed | Failed / blocked / not run |
|---|---:|---|
| Unit tests | 16 | 0 failed |
| API/database test groups | 30 | 0 failed |
| Chromium/WebKit browser cases | 58 | 0 failed, 0 skipped, 0 flaky |
| Architecture checks | 4 | 0 failed |
| API/web typecheck | PASS | Exit 0 |
| Build/start/readiness | PASS | Exit 0 |
| Runtime/source/migration identification | PASS | Exit 0 |
| Firefox attempt | 0 | **BLOCKED:** one Playwright case failed at browser launch with `browserType.launch: spawn UNKNOWN`; no application assertions executed. |
| Named physical Android/iPad/tablet tests | 0 | **NOT_RUN:** responsive viewport checks are not physical-device acceptance. T31 remains not run. |

The 58 browser cases comprise **54 focused cases + 4 complete journeys**. The focused run contains 38 Finance cases, 8 Customer cases and 8 Vehicle save/continue cases. Counts are individual executed tests or API groups, not assertion totals or an application completion percentage. No earlier run's pass is substituted for this run.

Finance ran in both engines at **390×844, 768×1024, 1024×768, 1440×900 and 1920×1080**. Complete journeys ran at **768×1024 and 1440×900**, once per engine. Full journeys also inspect all five Finance viewport widths and their actual line-item visibility. No live-provider business acceptance is claimed.

## Third bank calculation evidence

The test-only oracle uses BigInt rational arithmetic and half-up rounding. It imports neither Decimal nor the production calculator. The API result is checked against the oracle using the third bank's persisted source terms; it is not compared with copied totals from another bank.

| SC01 State Bank of India sample | Actual result |
|---|---:|
| Requested principal / tenure | INR 650,000.00 / 60 months |
| Annual sample rate | 9.0000% in API; 9.00% in UI |
| Regular EMI | INR 13,492.93 |
| Final instalment | INR 13,493.02 |
| Total scheduled payments | INR 809,575.89 |
| Upfront processing fee | INR 2,000.00 |
| Illustrative fee tax | INR 360.00 |
| Loan cash outflow, excluding down payment | INR 811,935.89 |

Source and actual figures: `test-results/finance-acceptance-20261110/api-finance-step/third-offer.json`. These are the configured demonstration terms, not an advertised commercial offer.

## Reproducible commands and exits

All commands ran from `D:\DriveMatch`. Local API/container/browser commands had local execution access. Suites that write test purchases ran sequentially, with one Playwright worker. Each API command set `DM_TEST_EVIDENCE_DIR` to its own `api-<suite>` directory below the evidence root.

| Command | Exit | Current output |
|---|---:|---|
| `npm run typecheck` | 0 | `typecheck.log` |
| `./Start-DriveMatch.ps1 -Build -NoBrowser` | 0 | `build.log` |
| `npx tsx --test tests/unit.test.ts tests/finance-inputs.test.ts tests/quotation-values.test.ts tests/vehicle-options.test.ts` | 0 | `unit.log` — 16 PASS |
| `node scripts/candidate-manifest.mjs` | 0 | `manifest.log`, `candidate-manifest.json` |
| `npm run test:structure` | 0 | `structure.log`, `structure-results.json` — ARCH01–04 |
| `npx tsx tests/finance-step.ts` | 0 | `finance-step.log`, `api-finance-step/results.json` — FIN01–08 |
| `npx tsx tests/finance-snapshot.ts` | 0 | `finance-snapshot.log`, `api-finance-snapshot/results.json` — AUTO_API01–04 |
| `npx tsx tests/finance-races.ts` | 0 | `finance-races.log`, `api-finance-races/results.json` — RACE_API01–07 |
| `npx tsx tests/finance-state.ts` | 0 | `finance-state.log`, `api-finance-state/results.json` — FINSTATE01–07 |
| `npx tsx tests/bank-display.ts` | 0 | `bank-display.log`, `api-bank-display/results.json` — four bank/selection groups |
| Focused browser command below | 0 | `browser.log`, `browser/results.json` — 54 PASS |
| Complete-journey command below | 0 | `journey.log`, `journey/results.json` — 4 PASS |
| Firefox command below | 1 | `firefox.log`, `firefox/results.json` — launch failure only |

Evidence root: `D:\DriveMatch\test-results\finance-acceptance-20261110`.

```powershell
$env:DM_TEST_EVIDENCE_DIR='test-results/finance-acceptance-20261110/browser'
$env:PLAYWRIGHT_JSON_OUTPUT_NAME='test-results/finance-acceptance-20261110/browser/results.json'
npx playwright test tests/browser/finance-step.spec.ts tests/browser/finance-races.spec.ts tests/browser/finance-state.spec.ts tests/browser/customer-lookup.spec.ts tests/browser/vehicle-continue.spec.ts --project=chromium --project=webkit --output=test-results/finance-acceptance-20261110/browser/artifacts

$env:DM_TEST_EVIDENCE_DIR='test-results/finance-acceptance-20261110/journey'
$env:PLAYWRIGHT_JSON_OUTPUT_NAME='test-results/finance-acceptance-20261110/journey/results.json'
npx playwright test tests/browser/journey.spec.ts --grep '768x1024|1440x900' --project=chromium --project=webkit --output=test-results/finance-acceptance-20261110/journey/artifacts

$env:DM_TEST_EVIDENCE_DIR='test-results/finance-acceptance-20261110/firefox'
$env:PLAYWRIGHT_JSON_OUTPUT_NAME='test-results/finance-acceptance-20261110/firefox/results.json'
npx playwright test tests/browser/finance-step.spec.ts --grep '1440x900' --project=firefox --output=test-results/finance-acceptance-20261110/firefox/artifacts
```

## Candidate, files and evidence

- Tested production fingerprint: `0222d623e1a142df8d13e43a499c1094f80b6e5258634b7237bbe567375019f9`. `candidate-manifest.json` includes actual image identities, per-file hashes and migrations 001–011. `source-comparison.json` confirms no production-source change from the preceding accepted Finance state candidate. Git HEAD alone does not identify this checkout because it contains prior uncommitted/untracked work.
- Windows / Node v24.18.0; local synthetic mode. Existing PHASE1/v1, CUSTOMER_LOOKUP/v2, FINANCE_OFFERS/v1 and bank-name masters were used. Seed reapplication was tested as idempotent; no new migration or seed entry was added.
- Changed test files only: `tests/independent-finance.ts` (new rational oracle), `tests/unit.test.ts` (third-bank oracle check), `tests/finance-step.ts` (compare actual API costs against the oracle), `tests/finance-snapshot.ts` (reject old-quote offer selection), `tests/browser/finance-races.spec.ts` (navigation with delayed reply), `tests/browser/finance-step.spec.ts` (actual dates/terms/header assertions).
- Report updates: this file, `IMPLEMENTATION_STATUS.md`, `TEST_RESULTS.md`, `TRACEABILITY.md`. `summary.json` records consolidated outcomes and current test-source hashes.
- Real current screenshots: `browser/chromium-finance-1440.png`, `browser/webkit-finance-768.png`, other Finance/selected-offer viewport files, `journey/journey-screens/` and `journey/screenshots/`. These come from the running app, not design illustrations.
- Exact submitted evidence: `api-finance-state/originals-before.json`, `api-finance-state/originals-after.json`, and `api-finance-state/saved-purchase.json` record unchanged document hashes/reviews, snapshot and completed local delivery attempts after denied edits/reopening.

No additional application repair or migration is needed based on A–L in the tested Chromium/WebKit environment. Firefox remains an environment blocker. Physical capture/device acceptance, live integration, a complete historical test-suite rerun, and a new backup/restore experiment were outside this focused acceptance run and are not claimed as passed.
