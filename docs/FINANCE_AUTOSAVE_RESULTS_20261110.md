# Finance automatic save and comparison — 10 November 2026

## Behavior

The three existing Finance fields remain: Requested loan, Down payment and Tenure. Valid changes use one 500 ms debounce and one request at a time. Tenure changes replace a pending amount combination. No Enter, blur, Save button, bank selection or navigation is triggered implicitly.

A current unexpired persisted comparison for the same purchase, profile, quotation and inputs is reused. New valid inputs call the existing transactional evaluation service. That service saves the inputs and results together; there is no separate frontend-only comparison.

Each request captures the application, customer, financial-profile ID, saved quote ID/version/total, optimistic application version and normalized decimal inputs. The backend checks the supplied context under its existing purchase/customer locks before reusing or saving. Its authoritative result must match the captured context before the UI accepts it. A previous request may finish its own valid save, but its cards cannot be displayed or selected for newer inputs.

The Finance screen displays **Updating offers…** while connected and awaiting a valid comparison. Saved/CURRENT and bank cards are shown only for a successfully persisted, matching, unexpired result, with no unresolved request error. Failed requests retain the existing explicit retry behavior. Dates and costs come from server results.

Amount inputs retain raw text with a decimal keyboard hint. This matters because both installed Chromium and WebKit expose a partially typed `650000.` as the numeric value `650000`; native number fields would lose the unfinished decimal. The raw-text field and exact paise checks reject partial decimals, empty input, exponent notation, non-numbers, non-finite values, negatives and excess precision. Zero down payment remains valid input; lender LTV/eligibility can still make its offers ineligible. Amounts are never silently adjusted.

## Files changed

| File | Change |
|---|---|
| `web/app/finance-step.tsx` | 500 ms coordinated debounce, exact request context, raw amount entry, loading/saved/result visibility |
| `web/app/finance-inputs.ts` | Typed context/snapshot, exact result/input matching and invalid quotation-total guard |
| `web/app/workspace.tsx` | Send captured context and confirm the returned comparison/profile/quote/inputs/expiry |
| `api/src/modules/eligibility/service.ts` | Validate optional expected context before result reuse or new writes under existing locks |
| `api/src/shared/openapi.ts` | Document the optional context on the existing Finance request; the UI always supplies it |
| `tests/finance-inputs.test.ts` | Exact context, incomplete/non-finite values and existing money/rate checks |
| `tests/finance-snapshot.ts` | Exact context reuse, mismatches without writes, changed quote and zero-down API checks |
| `tests/browser/finance-step.spec.ts` | Coordinated debounce, new quote handoff, mid-request quote change, raw partial inputs and no false Saved state |

No new migration, seed, dependency or provider is required. Existing authentication/tenant/branch checks, EMI/fee/tax/rounding/LTV rules, quote validity and explicit bank selection remain. The Customer, Vehicle and downstream screen regions are unchanged; `scope-comparison.json` records this comparison with the previous candidate. Existing API consumers remain compatible without the optional context, and still use all existing authorization/version/quotation rules.

## Manual check

1. Open Finance for an Aurora City quotation of ₹8,20,000. Use requested loan `650000`, down payment `170000`, tenure `60`.
2. Wait briefly. Offers appear without clicking Save or pressing Enter.
3. Set requested loan to `600000`. An inline total error appears. Set down payment to `220000`, then choose `48` months. Only that final valid combination should be compared.
4. Enter `600000.`. The unfinished amount must show an error and hide the old cards. Complete it as `600000.00`; the matching current result can be reused.
5. Return to Vehicle and save a different car. Finance must show its new saved total and require amounts that add up to it. Old vehicle offers must not remain usable.
6. Choose a bank explicitly when ready. Comparison alone must keep you on Finance and must not allocate a permanent lead reference or queue a delivery.

## Evidence

Execution root: `test-results/finance-autosave-20261110/`. `partial-number-probe.json` records the observed native-number-field behavior. `baseline/` and `scope-comparison.json` retain the pre-edit source identity and unchanged-screen evidence. Final source SHA-256: 2a000824eb94dd7979077fa801e0733e78302c2490c90a946f56a1234778551e. Running web/API/worker sources match the checkout. Mode is LOCAL_SIMULATOR at http://localhost:7180, using PHASE1/v1 and the existing installed versioned seeds. No database migration or seed change was added.

| Area | Final result | Evidence under this execution root |
|---|---|---|
| Typecheck, build/startup | PASS, exit 0 | final/static-exits.json, final/typecheck.log, final/build-exit.json, final/build.log |
| Exact input/context, money/rate, quote/option units | 14 PASS | final/unit.log |
| Snapshot API AUTO_API01–04 | 4 PASS | final/api-snapshot/results.json |
| Existing Finance API FIN01–07 | 7 PASS | final/api-finance/results.json |
| Finance browser cases | 24 PASS across Chromium/WebKit | final/browser/results.json |
| Complete customer-to-two-delivery journey | 2 PASS across Chromium/WebKit | final/browser/results.json and journey screenshots |
| Existing Vehicle saved-record regression | 2 PASS across Chromium/WebKit | final/browser/results.json |
| Architecture/OpenAPI | ARCH01–04 PASS | final/structure-results.json |
| Runtime/source identity | PASS | final/candidate-manifest.json, final/manifest.log |

There are **28 distinct browser cases** in the final run, zero unexpected failures/skips/flakes. They include 390×844, 768×1024, 1024×768, 1440×900 and 1920×1080 emulated viewports. A current actual desktop screenshot was visually inspected. Firefox and physical devices were not rerun; earlier browser-launch/device limitations are not closed by these passes. No new load, live-provider or complete release acceptance is claimed.

### Requirement mapping

| Requested behavior | Executed proof |
|---|---|
| A: Automatically persist and compare valid fields | FIN_UI five viewport cases; FIN01 |
| B/C: 500 ms debounce; amount/tenure coordination | AUTO_UI amount/tenure coalescing and late-response cases |
| D: Reuse a genuine matching current result | FIN02; AUTO_API01; browser reopen/refresh and partial-input restoration |
| E: Use new quotation context after Vehicle | AUTO_API03; AUTO_UI new Vehicle and queued-request quote-change cases |
| Invalid/partial/non-finite input does not save | Input units; FIN03; AUTO_UI raw partial amounts |
| Zero down payment is not empty; LTV still applies | AUTO_API04; AUTO_UI zero-down case |
| Exact profile/purchase/quote snapshot | AUTO_API02; input-context unit; mid-request quote-change test |
| No false Saved/CURRENT or old usable cards | Failed-response, incomplete-amount, expired-quote and changed-quote browser cases |
| Same calculations and explicit bank selection | FIN01 golden fixture, FIN04, source comparison, complete browser journeys |

### Commands

Commands ran from D:\DriveMatch. DM_TEST_EVIDENCE_DIR and PLAYWRIGHT_JSON_OUTPUT_NAME direct each suite to final/ subfolders. The final stdout logs and exit codes are retained. Test accounts were read privately from the existing local configuration, not printed or stored in this report.

```powershell
npm run typecheck
npx tsx --test tests/unit.test.ts tests/finance-inputs.test.ts tests/quotation-values.test.ts tests/vehicle-options.test.ts
.\Start-DriveMatch.ps1 -Build -NoBrowser
npx tsx tests/finance-snapshot.ts
npx tsx tests/finance-step.ts
npx playwright test tests/browser/finance-step.spec.ts tests/browser/vehicle-records.spec.ts tests/browser/journey.spec.ts --grep 'FIN_UI|AUTO_UI|REC_UI|1440x900' --project=chromium --project=webkit
node scripts/candidate-manifest.mjs
npm run test:structure
```

No known blocker remains for these tested automatic-comparison requirements. The application is left running at the canonical URL. The earlier 22-case run is retained under the root browser/ directory; the final 28-case run additionally includes raw partial-input regression, the full journey and Vehicle record-preservation tests. No prior passes were counted again in the final total.
