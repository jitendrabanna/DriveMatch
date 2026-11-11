# Finance bank display names — 10 November 2026

The requested labels now come from the database bank master, replacing the previous Finance-only substitution:

| Stable bank code | Previous master name | Current demo display name | Existing sample annual rate |
|---|---|---|---|
| DEMO-A | Demo Bank A | HDFC Bank | 8.20% |
| DEMO-B | Demo Bank B | ICICI Bank | 8.60% |
| DEMO-C | Demo Bank C | State Bank of India | 9.00% |

These remain local synthetic offers. No bank partnership, current commercial rate or live API is represented. Header demo indication and existing concise non-approval wording remain unchanged.

## Implementation

- `seeds/bank-display-names-v1.json`: versioned name-only configuration with the exact approved mapping.
- `api/src/bank-display-seed.ts`: strict validation, source/tenant checks, stable-ID name updates and checksum-bound installation receipt. All source records are checked before writes. Unexpected existing names fail closed.
- `api/src/bootstrap.ts`: imports the new seed in the existing bootstrap transaction, after the base bank records exist. Reapplication is a no-op; installed checksum conflicts fail.
- `web/app/finance-step.tsx` and `finance-inputs.ts`: remove the disconnected frontend alias function and render the backend's `bank_name` directly.

The existing backend joins already supply `banks.name` to catalogue, Finance results, preflight/selected-bank Review and new frozen submission summaries. Those services need no behavioral changes. Previously frozen snapshot and destination payload bytes retain their original names and hashes. Current selections still point to the same bank/result IDs; no customer, lead, reference, result or document is recreated by this change.

No SQL migration or dependency change. Normal `D:\DriveMatch\Start-DriveMatch.ps1 -Build -NoBrowser` builds and applies BANK_DISPLAY_NAMES/v1 once per existing demo tenant. It has already been run for this checkout; no reset/reseed action is required from the presenter.

Test additions: `tests/bank-display-seed.mjs`, `tests/bank-display-preservation.mjs`, `tests/bank-display.ts`. Finance API/browser expectations and the full journey now use the approved master names; browser assertions also verify the selected-bank Review label and newly frozen bank name. Legacy test name assertions were updated without changing their business assertions or denominators.

## Evidence

Evidence root: `test-results/bank-names-20261110/`. Earlier reports remain historical evidence for their earlier mappings. Environment: Windows, `D:\DriveMatch`, `http://localhost:7180`, DEMO/LOCAL_SIMULATOR. Candidate source fingerprint: `19d73248a025adf32db18fb357c3f54e213de1feeaa7e3588d7ad4ee03c8be34`. `candidate-manifest.json` confirms that running API/worker/web sources match, with image IDs and migration checksums. Git HEAD alone does not describe this populated worktree.

| Executed command/check | Actual result | Evidence |
|---|---|---|
| `npm run typecheck` | PASS, exit 0 | `typecheck.log`, `static-exits.json` |
| `npx tsx --test tests/unit.test.ts tests/finance-inputs.test.ts tests/quotation-values.test.ts tests/vehicle-options.test.ts` | 15 PASS, exit 0 | `unit.log` |
| `.\Start-DriveMatch.ps1 -Build -NoBrowser` | PASS, exit 0; five existing services ready | `build.log`, `build-exits.json` |
| `node tests/bank-display-preservation.mjs before` / `after` in local API container | PASS, exit 0; stable bank identities plus 21 table inventories and all 7,020 private objects unchanged | `banks-before.json`, `banks-after.json`, `seed-preservation-before.json`, `seed-preservation-after.json`, `preservation.log` |
| `node tests/bank-display-seed.mjs` in local API container | 5 PASS, exit 0; only a new synthetic tenant inside a rolled-back transaction | `bank-seed-results.json`, `seed-contract.log` |
| `npx tsx tests/bank-display.ts` | 4 API/database groups PASS, exit 0 | `api-bank-display/results.json` |
| `npx tsx tests/finance-step.ts` | 7 API/database groups PASS, exit 0, including permission denial and seed reapplication | `api-finance-step/results.json` |
| Browser command below | 26 PASS, 0 failed/skipped/flaky, exit 0 | `browser/results.json`, `browser.log` |
| `node scripts/candidate-manifest.mjs` | PASS, exit 0 | `candidate-manifest.json`, `manifest.log` |
| `npm run test:structure` | ARCH01–04 PASS, exit 0 | `structure-results.json`, `structure.log` |

Browser command:

```powershell
npx playwright test tests/browser/finance-step.spec.ts tests/browser/journey.spec.ts --grep 'FIN_UI|AUTO_UI|1440x900' --project=chromium --project=webkit --output=test-results/bank-names-20261110/browser/artifacts
```

API commands use `DM_TEST_EVIDENCE_DIR` set to their respective evidence subdirectory. Browser uses `DM_TEST_EVIDENCE_DIR=test-results/bank-names-20261110/browser` and `PLAYWRIGHT_JSON_OUTPUT_NAME=test-results/bank-names-20261110/browser/results.json`. Container checks use the existing API service with `.local/bootstrap.json` mounted read-only at `/run/bootstrap.json` and this evidence directory mounted at `/evidence`; no secret is printed or committed.

The preservation comparison ran immediately around bootstrap, before tests created new synthetic work. The five seed tests verify strict input, source-name conflict before any update, exact names with stable IDs, repeat/checksum behavior and non-demo rejection. The four API groups verify both tenants' separate IDs and all three selections/Review names/reopening, plus cross-tenant denial. Browser Finance checks cover 390×844, 768×1024, 1024×768, 1440×900 and 1920×1080. Full journeys verify new HDFC snapshots and both local destination receipts. Screenshots in `browser/` show actual current behavior.

`scope-comparison.json` confirms Customer, Vehicle, workspace/Review/header, calculations, application/outbound services, existing migrations and original seeds are unchanged. Only the new name seed/importer, bootstrap registration and Finance name rendering changed production source. Summary: `summary.json`.

Firefox and physical devices were NOT_RUN for this name change. No live financial provider or commercial-bank acceptance was tested. No remaining issue was observed for this mapping in the tested local demonstration.

## Presenter check

1. Refresh DriveMatch at `http://localhost:7180` and open Finance.
2. Confirm the three headings: HDFC Bank, ICICI Bank, State Bank of India.
3. Select an offer explicitly, then open Review. **Selected lender** must match the selected Finance card.
4. Reopen the saved lead: the selection and permanent reference remain unchanged.
5. For a new completed submission, its frozen summary contains the same name. Older frozen submissions preserve their original recorded label.
