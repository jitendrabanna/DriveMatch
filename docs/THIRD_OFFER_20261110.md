# Third bank offer — 10 November 2026

## Current outcome

The normal successful customer journey returns three complete, selectable indicative matches. The third bank, **State Bank of India** (stable internal code DEMO-C), uses its own local sample terms. Availability is not approval; income, obligations, LTV, amount, tenure, current quotations and permissions still apply.

The required source repair was already installed in an earlier Finance increment. This run inspected the database and proved the behavior on the current application rather than relabelling an unavailable card or reapplying a destructive change. No production-source, seed or migration change was necessary. The Finance regression was strengthened to check exact third-bank provenance/costs and rejection of an available but ineligible offer.

## Source configuration

- `seeds/finance-offers-v1.json` and `api/src/finance-seed.ts` install checksum-bound FINANCE_OFFERS/v1 once per demo tenant.
- The existing migration 011 supports exact scenario binding. SC01 has an available scope/fixture for C using its existing offer and participation IDs.
- `api/src/modules/eligibility/service.ts` selects that exact scenario fixture in preference to the generic fixture, and calculates from the selected bank's own rate/fee/tax.
- The generic C fixture intentionally remains unavailable for negative scenarios. SC10 still shows C unavailable and B's required fee unknown; neither is selectable there.
- Current source terms: 9.0000% annual, processing fee INR 2,000.00, illustrative fee-tax rate 18.0000%, `demo-terms-v1`. Existing source validity and participation dates were not extended.
- Normal customer lookup creates SC01 purchases internally. No scenario picker, extra provider call or manual badge replacement is introduced.

Database configuration evidence: `test-results/third-offer-20261110/configuration.txt`. Both demo tenants have the existing FINANCE_OFFERS/v1 installation receipt. All live-provider boundaries remain unchanged.

## Test example and calculated result

Use Asha's synthetic mobile `0000000001`, choose Aurora City with an on-road quotation of INR 820,000.00, then enter principal INR 650,000.00, down payment INR 170,000.00 and 60 months. All three offers use that same principal/tenure.

| Third bank field | Observed current result |
|---|---|
| Status | INDICATIVE_MATCH / Indicative match |
| Annual rate | 9.00% fixed per year (API retains `9.0000`) |
| Requested principal | INR 650,000.00 |
| Tenure | 60 months |
| Monthly EMI | INR 13,492.93 |
| Processing fee | INR 2,000.00 |
| Illustrative fee tax | INR 360.00 |
| Final instalment | INR 13,493.02 |
| Total scheduled payments | INR 809,575.89 |
| Loan cash outflow | INR 811,935.89, excluding down payment |
| Terms version | demo-terms-v1 |

Actual quoted/valid-until times are supplied by the backend and were verified, not hardcoded. See `api/third-offer.json` for this run's exact timestamps and source binding. The backend calculator derives the values; they are not copied from another bank. The existing independent golden calculation tests also passed.

The third card's **Confirm selection & create lead** button was exercised in both browsers. It selects the exact result, allocates one permanent reference and does not dispatch anything. Reopening shows **Continue with selected offer** and Review identifies State Bank of India at 9.00%.

## Executed verification

Workspace `D:\DriveMatch`; URL `http://localhost:7180`; DEMO/LOCAL_SIMULATOR. Candidate `bd9b7d5edf339c2c9b617681e61cad73f7975d0cb2b211d72e80110c5ca71347`, unchanged from the previous built candidate. `candidate-manifest.json` verifies running web/API/worker source equality and records image/migration IDs. No new build was necessary.

| Command/check | Actual result | Evidence under `test-results/third-offer-20261110/` |
|---|---|---|
| `npm run typecheck` | PASS, exit 0 | `typecheck.log`, `static-exits.json` |
| `npx tsx --test tests/unit.test.ts tests/finance-inputs.test.ts` | 9 PASS, exit 0 | `unit.log` |
| `node scripts/candidate-manifest.mjs` | PASS, exit 0; current source/runtime match | `manifest.log`, `candidate-manifest.json` |
| `npx tsx tests/finance-step.ts` | FIN01–08 PASS, exit 0 | `api.log`, `api/results.json`, `api/third-offer.json` |
| Browser command below | 6 PASS, no failed/skipped/flaky cases, exit 0 | `browser.log`, `browser/results.json` |

```powershell
npx playwright test tests/browser/finance-step.spec.ts --grep '3 full offers.*(390x844|1440x900)|unknown fees' --project=chromium --project=webkit --output=test-results/third-offer-20261110/browser/artifacts
```

The API command uses `DM_TEST_EVIDENCE_DIR=test-results/third-offer-20261110/api`. Browser uses the `browser` subdirectory and `PLAYWRIGHT_JSON_OUTPUT_NAME=test-results/third-offer-20261110/browser/results.json`. Actual Finance/selected-summary screenshots are in that browser directory.

FIN01 now checks the exact SC01 C fixture, own source terms, all calculator outputs, same principal/tenure and current timestamps. FIN04 proves explicit selection and preserved prior results. FIN05 proves authentication/tenant/CSRF denial. FIN06 retains missing-fee/provider-unavailable tests. FIN07 proves startup seed reapplication does not rewrite generic failure fixtures or saved work. New FIN08 proves a valid 100% LTV request can produce an INELIGIBLE C outcome and its selection is rejected without mutation. It does not modify any shared customer profile or source prices.

Only `tests/finance-step.ts` and reporting documents changed in this run. Tests created their own synthetic purchases; existing presenter records were not rewritten. No new migration or seed command is required. Firefox/physical devices and live-provider acceptance were NOT_RUN; this is demonstration evidence, not a bank approval.
