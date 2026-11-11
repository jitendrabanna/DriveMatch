# Customer lookup errors and privacy — 5 November 2026

Implemented in **D:\DriveMatch**, verified at **http://localhost:7180**, in local simulation mode.

## Behavior

| Condition | Result |
|---|---|
| Empty/invalid identifier | Concise field-level message, associated with the input; focus remains on the input. No lookup request is sent. Server validation remains for direct API requests. |
| Valid format, no authorized match | **No customer record found. Check the entered details and try again.** No default profile and no customer/application/profile/lookup/audit insertion from that failed operation. |
| Multiple authorized matches | **This identifier is not unique. Enter another mobile, Aadhaar or PAN number.** Reject before any write; never choose the first record. |
| Backend/dependency failure | **Customer lookup is temporarily unavailable. Press Enter to try again.** Unknown backend details are not displayed. |
| Edited identifier, failed search or unmet profile readiness | Previous profile is hidden; Continue to Vehicle is absent. On saved Customer, later step buttons are also disabled while the lookup is unresolved. |
| Successful authorized lookup | Exact matching and saved source/profile association remain. Customer Profile displays Aadhaar/PAN with only the last four characters visible; raw values are not returned in the application profile response. |

The same pure identifier-format function is used by browser and server. It has no server/configuration dependencies. Leading zeroes, supported numeric separators and PAN normalization remain. Lookup uses the authenticated POST body; no identifier query string, navigation URL, browser storage or analytics call is added. Aadhaar/PAN are masked server-side before profile serialization. Source masters remain synthetic and unchanged.

The server query uses the current tenant context and authorized branch, reads at most two matches, and applies a uniqueness guard before customer/application creation. Existing database uniqueness is retained. HTTP authorization/business exceptions retain their status; unexpected lookup transaction errors become a safe 503. No live identity/KYC/financial connection is introduced.

An already committed successful lookup can be followed by a failed profile-read response or transport loss. That saved draft is retained and recovered with the same operation key, rather than deleted or duplicated. This differs from an invalid/unmatched/failed backend lookup, whose transaction creates no records. The existing recovery test explicitly covers this distinction.

## Candidate and files

Source/runtime SHA-256: `f9b28a4e25c5e48508147234e99a05deed06b17e973714e91270eb41b75bce7e`.
Base Git commit: `c6bc07db0caa373184b5fa07d1a1817b67eee15e`; existing uncommitted changes preserved. API, worker and web match the source. Migrations **001–009**, datasets **PHASE1/v1 + CUSTOMER_LOOKUP/v1**. Exact image/source/migration hashes: `test-results/customer-errors-20261105/candidate-manifest.json`.

Runtime changes are limited to `api/src/modules/customer/{identifier,lookup-match,lookup,service}.ts` and `web/app/{customer-lookup,customer-profile-fields,workspace}.tsx`. `lookup-match.ts` is new. No migration, seed, dependency, deployment service or provider configuration change. Existing saved records were not reset or deleted; edits in tests apply only to their own synthetic copies.

## Current evidence

**5 unit tests, 14 API/database groups and 42 browser cases PASS.** These selected runs have no failures or skipped cases. All commands below exited 0.

| Command | Result / evidence |
|---|---|
| `npm run typecheck` | PASS; `test-results/customer-errors-typecheck-20261105.log` |
| `npx tsx --test tests/customer-identifier.test.ts tests/customer-lookup-match.test.ts` | 5 PASS; `test-results/customer-errors-unit-20261105.log` |
| `Start-DriveMatch.ps1 -Build -NoBrowser` | Ready, saved work retained; `test-results/customer-errors-build-20261105.log` |
| `npx tsx tests/customer-lookup-errors.ts` | ERROR01–06 PASS; `test-results/customer-errors-20261105/api.json` |
| `npx tsx tests/customer-lookup.ts` | LOOKUP01–08 PASS; `test-results/customer-errors-20261105/lookup-api.json` |
| Browser errors/profile command below | 40 PASS; `test-results/customer-errors-20261105/browser-errors.json` |
| Complete browser journey command below | 2 PASS; `test-results/customer-errors-20261105/browser-journey.json` |
| `node scripts/candidate-manifest.mjs` | Source/runtime match PASS; manifest above |
| `git diff --check` | PASS; `test-results/customer-errors-diffcheck-20261105.log` |

```powershell
$env:DM_TEST_EVIDENCE_DIR='test-results/customer-errors-20261105'
npx playwright test tests/browser/customer-errors.spec.ts tests/browser/customer-lookup.spec.ts tests/browser/customer-lookup-race.spec.ts tests/browser/customer-profile.spec.ts --project=chromium --project=webkit --max-failures=1
npx playwright test tests/browser/journey.spec.ts --project=chromium --project=webkit --grep '1440x900' --max-failures=1
```

ERROR01 compares database row counts before/after malformed and unmatched requests. ERROR02 checks masked profile serialization and audit canaries. ERROR03 checks anonymous, CSRF, forged branch and cross-tenant denial. ERROR04 verifies the actual uniqueness constraint rejects a duplicate insert without committing any row or disabling the constraint. ERROR05 uses a separate child process with an unavailable loopback database port to exercise the actual service error; the working application/database settings are unchanged. ERROR06 checks API/web/worker logs from the test interval for the synthetic identifier canaries, without exporting those logs into evidence.

Browser tests assert zero requests for invalid formats, exact no-match wording, cleared stale profiles, disabled continuation/steps, safe errors, masking, no identifier URLs/browser-console output/storage, and recovery. They also preserve profile-edit/history, separate purchases, race/idempotency and complete documents/sharing/dual local deliveries. Customer layouts are exercised across 390×844, 768×1024, 1024×768, 1440×900 and 1920×1080; error-specific cases include narrow/tablet/desktop widths. Narrow no-match and landscape masked-profile screenshots were visually inspected in `test-results/customer-errors-20261105/`; full-journey screenshots are in `journey-screens/`.

## Evidence limits

The ambiguous-match guard is directly unit tested with two candidate rows in both orders. Its UI response is tested with an explicitly intercepted 409 fixture. The working database prevents creating that ambiguous identifier state; its constraint was tested separately, not removed to manufacture a scenario. Browser 503/readiness tests also use explicit response fixtures; the API outage test uses an actual isolated connection refusal. These are local software tests, not provider acceptance.

Firefox, physical devices, load/independent security, dedicated restart/backup-restore and the complete historical T01–T40 suite were not rerun. Previous reports remain historical. No real customer data, messages or provider calls were used.
