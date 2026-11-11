# Stored customer profile — 5 November 2026

Implemented in **D:\DriveMatch**, running at **http://localhost:7180** in local simulation mode. Scope is New Application/Customer and the authenticated profile read model.

Refresh, choose New application, enter **0000000001**, **000000000001** or **DEMOA0001A**, and press Enter. Asha's profile appears on the same screen with a compact **Simulated profile** label. Stored figures are net income **₹80,000.00**, other income **₹0.00**, obligations **₹2,000.00**, existing EMI **₹10,000.00**, score **760**. Continue to Vehicle is available once loading succeeds.

## Source mapping

| Display | Persisted source |
|---|---|
| Name/reference | Authorized `customers` row |
| Mobile | Active MOBILE mapping in `simulation_customer_identifiers`, matching customer source profile and authorized branch |
| Email | Decrypted `customers.email_cipher`, when populated |
| Birth date | Customer date first; associated `simulation_customer_profiles.date_of_birth` if absent; date-only serialization |
| Address, city/state, postal code, country | Current `customer_addresses` row |
| Employment type, employer, occupation, city/start date | Current `customer_employment` row |
| Income, EMI, obligations, score, available turnover | Current `customer_financial_profiles` version |

The frontend contains no customer/financial values. Three identifiers resolve to the same saved customer and financial-profile IDs. Different people resolve to distinct records. Several source profiles happen to contain identical financial amounts; those supplied values are retained rather than invented anew. Tests compare returned fields to PostgreSQL rows and verify eleven distinct customers/profiles.

Absent information shows **Not supplied**; actual zero money shows **₹0.00**. New profile creation no longer generates generic addresses, employer names or occupations absent from the source master. Existing saved records, including earlier generated placeholder values and declared corrections, are preserved. No historical snapshot is rewritten. Customer scenario codes are hidden on the Customer step; internal relationships remain intact. The same reusable fields serve both New Application and saved Customer. Later Vehicle/Finance/Documents/Review business rules and recipient permissions are unchanged.

## Files and candidate

Runtime changes: `api/src/modules/customer/service.ts`, `api/src/modules/application/service.ts`, `web/app/customer-profile-fields.tsx`, `web/app/customer-lookup.tsx`, `web/app/workspace.tsx`. New tests: `tests/customer-profile.ts`, `tests/browser/customer-profile.spec.ts`; existing correction assertions/evidence paths updated. No new migration, seed revision, dependency or service. Migrations 001–009 and PHASE1/v1 + CUSTOMER_LOOKUP/v1 remain unchanged.

Worktree SHA-256: `3314fe183637599e2dcfa8e07b8719d9565fdaa43dfd1e8aa53ef2dd1f6e8e78`. Base Git commit: `c6bc07db0caa373184b5fa07d1a1817b67eee15e`; changes are uncommitted. API, worker and web match the worktree. Exact image/migration hashes: `test-results/customer-profile-20261105/candidate-manifest.json`.

## Executed evidence

All commands below exited **0**.

| Command | Result | Evidence |
|---|---|---|
| `npm run typecheck` | PASS | `test-results/customer-profile-typecheck-20261105.log` |
| `Start-DriveMatch.ps1 -Build -NoBrowser` | PASS; ready, saved work preserved | `test-results/customer-profile-build-20261105.log` |
| `npx tsx tests/customer-profile.ts` | PROFILE01–04 PASS | `test-results/customer-profile-20261105/api.json` |
| `npx tsx tests/customer-lookup.ts` | LOOKUP01–08 PASS | `test-results/customer-profile-20261105/lookup-api.json` |
| Profile/lookup browser command below | 22 PASS | `test-results/customer-profile-20261105/browser-profile.json` |
| Journey browser command below | 2 PASS | `test-results/customer-profile-20261105/browser-journey.json` |
| `npm run test:structure` | ARCH01–04 PASS | `test-results/customer-profile-structure-20261105.log` |
| `node scripts/candidate-manifest.mjs` | Runtime/source match PASS | Manifest above |

```powershell
$env:DM_TEST_EVIDENCE_DIR='test-results/customer-profile-20261105'
npx playwright test tests/browser/customer-profile.spec.ts tests/browser/customer-lookup.spec.ts tests/browser/customer-lookup-race.spec.ts --project=chromium --project=webkit --max-failures=1
npx playwright test tests/browser/journey.spec.ts --project=chromium --project=webkit --grep '1440x900' --max-failures=1
```

PROFILE01 verifies **33 identifiers / 11 distinct customers / 11 current profiles** against the database. PROFILE02 verifies Asha's figures and missing fields on a fresh isolated customer copy. PROFILE03 sets a fictional email/date only on that test copy, saves declared financial/address/employment corrections through the API, retrieves again and proves persistence without source-master mutation. PROFILE04 denies anonymous/cross-tenant reads and checks encrypted columns are not exposed.

The **24 browser cases** cover Chromium/WebKit at 390×844, 768×1024 and 1440×900, exact figures/contact fields, scenario hiding, unknown versus zero, corrections, Enter/race behavior and two complete document-review/sharing/submission journeys. Actual desktop/narrow screenshots were visually inspected: `test-results/customer-profile-20261105/*-profile-*.png`; full-journey screenshots are in `journey-screens/`. Logs: `test-results/customer-profile-api-20261105.log`, `customer-profile-lookup-api-20261105.log`, `customer-profile-browser-20261105.log`, `customer-profile-journey-20261105.log`.

## Limits

No live identity/financial integration is enabled. Firefox, physical devices, load, independent security, dedicated restart/restore and the complete historical T01–T40 suite were not rerun for this bounded change. Earlier reports remain historical. Tests created synthetic purchases and modified only their own fresh customer copy; no existing presenter purchase was approved/submitted or reset.
