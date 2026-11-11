# Finance card text cleanup — 10 November 2026

The current application already implements the requested cleanup. This run verified the running version; no production code or stored metadata was changed.

- Rate lines end with `% fixed per year`. No SIMULATED suffix is rendered.
- The `Source: versioned local simulation` fragment is not rendered. This is omission of the whole presentation fragment, not a case-sensitive replacement, so capitalization variants are also absent.
- The card still renders the backend's `quoted_at` and `valid_until` using `en-IN` / `Asia/Kolkata`, with a single line break and the existing terms version (including `demo-terms-v1`). No stray separator or source-only empty line remains.
- Saved quotation reference/total, money fields, fee explanation and concise lender-assessment wording remain.
- Explicit **Confirm selection & create lead** and **Continue with selected offer** remain. Automatic comparison does not select, allocate a lead reference or dispatch.
- Backend `data_source`, fixture/provenance references, audit/history, quotation dates and expiry checks remain unchanged.

## Actual verification

Workspace `D:\DriveMatch`, URL `http://localhost:7180`, local simulator. Runtime/source fingerprint `bd9b7d5edf339c2c9b617681e61cad73f7975d0cb2b211d72e80110c5ca71347` matches the prior built candidate.

`node scripts/candidate-manifest.mjs` passed (exit 0). The following existing browser regression passed **4/4**, with no failed/skipped/flaky cases, exit 0:

```powershell
npx playwright test tests/browser/finance-step.spec.ts --grep '3 full offers.*(390x844|1440x900)' --project=chromium --project=webkit --output=test-results/finance-text-20261110/browser/artifacts
```

The cases cover Chromium/WebKit at 390×844 and 1440×900. They check clean Finance wording, preserved Quoted/Valid until content, all financial fields, no automatic lead reference, explicit selection, selected-bank Review, enabled continuation and reopening without another comparison. Actual screenshots are in `test-results/finance-text-20261110/browser/`.

Evidence: `test-results/finance-text-20261110/summary.json`, `browser/results.json`, `browser.log`, `candidate-manifest.json`, `manifest.log`. Browser output used `DM_TEST_EVIDENCE_DIR=test-results/finance-text-20261110/browser` and the corresponding `PLAYWRIGHT_JSON_OUTPUT_NAME=.../browser/results.json`.

No migration, seed update or rebuild was needed because the production source already matches the request. No new tests were added. Firefox and physical devices were NOT_RUN; no live-provider acceptance is claimed.
