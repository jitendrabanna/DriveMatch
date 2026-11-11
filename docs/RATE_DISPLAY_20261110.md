# Annual rate display — 10 November 2026

Annual rates now use the same display formatter in Finance cards, the selected-lender Review summary and the frozen submission summary. Examples: `8.2000` → `8.20% fixed per year`, `8.6000` → `8.60% fixed per year`, `8.2500` → `8.25% fixed per year`, `9.0000` → `9.00% fixed per year`.

## Units and scope

The current database stores annual rates in `numeric(7,4)` percentage units; PostgreSQL/API responses serialize them as strings. `8.2000` is 8.20 percent, not the decimal fraction 0.082. The backend calculator divides the percentage by 1200 to derive its monthly decimal rate. That calculation and all API values remain unchanged.

The existing string/BigInt formatter rounds half-up to two display places without multiplying/dividing percentage units or using binary floating-point arithmetic. A shared label helper adds `% fixed per year`. Missing/invalid display input remains `Not supplied`, never a fabricated zero or `Not supplied%`.

Changed production files:

- `web/app/finance-inputs.ts`: document percentage units and expose the shared annual-rate label.
- `web/app/finance-step.tsx`: use that label for existing offer cards, including the selected card.
- `web/app/workspace.tsx`: add the formatted rate to the existing selected-lender and frozen-summary rows. Read Review rate from its exact selected result ID and frozen rate from the immutable snapshot.

No backend, API, schema, seed, quote, principal, fee, EMI, tax, final-instalment or cash-outflow changes. Existing INR formatters and workflow actions remain unchanged. Frozen evidence is formatted when displayed; stored snapshot values/hashes are not rewritten.

## Verification

Evidence root: `test-results/rate-display-20261110/`. Existing unit and browser checks were extended to cover the requested examples, missing rates, half-up boundaries, unchanged four-decimal API results, the selected summary and frozen rate.

Environment: Windows `D:\DriveMatch`, `http://localhost:7180`, LOCAL_SIMULATOR. `candidate-manifest.json` records the exact source fingerprint, image IDs, migration checksums and verified API/worker/web runtime match. `summary.json` records results and exit codes.

| Executed check | Actual result | Evidence |
|---|---|---|
| `npm run typecheck` | PASS, exit 0 | `typecheck.log`, `static-exits.json` |
| `npx tsx --test tests/unit.test.ts tests/finance-inputs.test.ts` | 9 PASS, exit 0; includes independent golden financial calculation and all four requested display examples | `unit.log` |
| `.\Start-DriveMatch.ps1 -Build -NoBrowser` | PASS, exit 0; ready on canonical URL | `build.log`, `test-exits.json` |
| Browser command below | 12 PASS, 0 failed/skipped/flaky, exit 0 | `browser.log`, `browser/results.json` |
| `node scripts/candidate-manifest.mjs` | PASS, exit 0; runtime/source match | `manifest.log`, `candidate-manifest.json` |

```powershell
npx playwright test tests/browser/finance-step.spec.ts tests/browser/journey.spec.ts --grep '3 full offers|1440x900' --project=chromium --project=webkit --output=test-results/rate-display-20261110/browser/artifacts
```

Browser evidence uses `DM_TEST_EVIDENCE_DIR=test-results/rate-display-20261110/browser` and `PLAYWRIGHT_JSON_OUTPUT_NAME=test-results/rate-display-20261110/browser/results.json`. Ten Finance cases cover 390×844, 768×1024, 1024×768, 1440×900 and 1920×1080 in Chromium/WebKit. They verify `9.00% fixed per year` in selected summaries while the same saved API results still contain `8.2000`, `8.6000`, `9.0000` and unchanged monetary fields. Two complete journeys verify frozen `8.2000` displays as `8.20% fixed per year`, with persisted documents and local deliveries still working. Current Finance/summary screenshots are in `browser/`; the narrow selected-summary screenshot was also visually checked.

`scope-comparison.json` confirms only three frontend production files changed; backend, migrations, seeds, Customer, Vehicle and INR currency formatting are unchanged. No migration or seed command is required. Firefox, physical devices and a separate full API regression suite were NOT_RUN for this formatting-only change. No live-provider acceptance is claimed.
