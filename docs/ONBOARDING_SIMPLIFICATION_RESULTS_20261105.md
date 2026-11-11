# Lookup-only onboarding — 5 November 2026

Implemented and verified in **D:\DriveMatch**, at **http://localhost:7180**, in `DEMO/LOCAL_SIMULATOR` mode.

## Presenter flow

Refresh the application. Choose **New application**, enter sample mobile **0000000001** (or Aadhaar **000000000001** / PAN **DEMOA0001A**) and press **Enter**. Asha's saved simulated profile appears on Customer Details. Choose **Continue to vehicle**. There is no onboarding permission role-play, code generation/reveal/entry, resend/countdown or identity-simulation button. No request to those old endpoints is needed.

The customer lookup is **simulated profile retrieval**, not consent, verified mobile ownership or KYC. The later Review screen still requires separate dealer/bank sharing for the exact terms and files. Its obsolete Customer Demo Panel badge was removed; the withdrawal action now reads Withdraw sharing permission. Their business rules are unchanged.

## Implementation and scope

- The preceding lookup/display implementation already removed the visible onboarding sequence. This follow-up found and removed an additional hidden dependency: the shared simulation guard required OTP and identity simulators to be enabled even for database lookup and ordinary workflow actions.
- `simulationBoundary` now checks capabilities for the operation. Lookup requires the valid local mode, configured active dataset and matching branch/dataset, without OTP/identity capabilities. Legacy code/verification actions still explicitly require OTP; the legacy identity retrieval action requires OTP and identity. Evaluation/selection and existing downstream simulator boundaries still require finance capabilities.
- The details API derives `customerLookup.status = SIMULATED_PROFILE_RETRIEVED` only when the stored, scoped lookup is currently usable; otherwise it returns `RETRIEVAL_UNAVAILABLE`. It does not create consent, OTP challenges or verified contact/identity events. Existing refusal/withdrawal and submitted evidence restrictions remain enforced.
- The assurance helper now checks the local environment before either lookup or historical simulated-verification handling. Actual API and worker child processes refuse production startup. Live providers, external egress and a production verification system were not added.
- Runtime files changed for this follow-up: `api/src/modules/simulation/service.ts`, `api/src/modules/customer/lookup.ts`, `api/src/shared/purchase-transaction.ts`, `api/src/shared/customer-assurance.ts`, `api/src/modules/application/service.ts`, `web/app/workspace.tsx`.
- No migration, seed, dependency, additional service or environment-setting change. Existing saved work was preserved. Tests created their own synthetic purchases; capability fixtures were fresh rows inside a transaction that was rolled back. No existing master settings or presenter purchases were changed by those checks.

## Candidate

Runtime/source SHA-256: `a6237a531d74ec1c7ab1b7bc56e1e3ec1df1450060718072d23df331800c6ef2`.
Base Git commit: `c6bc07db0caa373184b5fa07d1a1817b67eee15e`; checkout changes remain uncommitted. API, worker and web match this source. Migrations **001–009**, datasets **PHASE1/v1 + CUSTOMER_LOOKUP/v1**. Exact source/image/migration hashes: `test-results/onboarding-simplification-20261105/candidate-manifest.json`.

## Executed checks

The final commands below all exited **0**. Counts are **13 API/database groups**, **22 browser cases**, and **4 structure checks**. BOUND01–04 are nested within ONBOARD04, not additional top-level groups.

| Command | Actual result | Evidence |
|---|---|---|
| `npm run typecheck` | PASS | `test-results/onboarding-simplification-typecheck-20261105.log` |
| `Start-DriveMatch.ps1 -Build -NoBrowser` | PASS; canonical runtime ready | `test-results/onboarding-simplification-build-20261105.log` |
| `npx tsx tests/onboarding-simplification.ts` | ONBOARD01–05 PASS | `test-results/onboarding-simplification-20261105/api.json` |
| `npx tsx tests/customer-lookup.ts` | LOOKUP01–08 PASS | `test-results/onboarding-simplification-20261105/lookup-api.json` |
| Onboarding browser command below | 20 PASS | `test-results/onboarding-simplification-20261105/browser-onboarding.json` |
| Complete journey command below | 2 PASS | `test-results/onboarding-simplification-20261105/browser-journey.json` |
| `npm run test:structure` | ARCH01–04 PASS | `test-results/onboarding-simplification-structure-20261105.log` |
| `node scripts/candidate-manifest.mjs` | Source/runtime match PASS | Candidate manifest above |

```powershell
$env:DM_TEST_EVIDENCE_DIR='test-results/onboarding-simplification-20261105'
npx playwright test tests/browser/onboarding-simplification.spec.ts tests/browser/customer-lookup.spec.ts tests/browser/customer-lookup-race.spec.ts --project=chromium --project=webkit --max-failures=1
npx playwright test tests/browser/journey.spec.ts --project=chromium --project=webkit --grep '1440x900' --max-failures=1
```

| IDs | Expected and observed |
|---|---|
| ONBOARD01 | Scoped lookup produces retrieval status/PROFILE_READY; no challenge, consent, verification or KYC event; forged consent/identity payload rejected. |
| ONBOARD02 | Quote, evaluation and bank selection succeed without removed prerequisites. Remaining preflight blockers belong to documents and recipient sharing. |
| ONBOARD03 | Actual uploads, scanning and exact reviews succeed. Submit without sharing is denied; explicit sharing then gives two local deliveries. No profile-consent/OTP/verification records appear; cross-tenant read denied. |
| ONBOARD04 / BOUND01–04 | Disabled legacy simulators do not block the database-retrieval boundary; explicit legacy operations still reject disabled capabilities. Finance settings/dataset checks remain. Production/live/non-loopback configurations are refused. |
| ONBOARD05 | API and worker child processes with production mode both exit 1 at their environment guard; this expected denial makes the test PASS. Running demo settings are unchanged. |
| LOOKUP01–08 | All three identifiers map consistently; purchases remain separate; concurrency/idempotency, normalization/errors, session/CSRF/tenant checks, stale versions, existing refusal, documents/sharing and RLS remain enforced. |
| Browser onboarding | Chromium/WebKit at 390×844, 768×1024 and 1440×900: removed controls absent; no calls to legacy onboarding endpoints; refresh/resume, race/error/correction behavior and Vehicle continuation work. |
| Browser full journey | Both engines at 1440×900: lookup through actual documents/review, separate sharing, offline-submit refusal, two persisted local deliveries, reload and logout. |

Screenshots of actual behavior are in `test-results/onboarding-simplification-20261105/*-customer-*.png` and `journey-screens/`. Narrow Customer and desktop Review screenshots were visually inspected. API/browser logs are `test-results/onboarding-simplification-{api,lookup,browser,journey}-20261105.log`.

## Failed attempts retained

The first boundary fixture attempted to update an immutable simulator master; the existing trigger correctly refused it. The fixture now inserts distinct temporary versions/branches in one rollback-only transaction. No trigger or guard was bypassed. See `attempt1-api.log` and `attempt1-api.json` in the evidence directory.

The first browser run had 17 passes, one failure and two unrun cases: WebKit reloaded before the Customer navigation completed. The test now waits for the Customer URL and visible profile before reload; the complete 20-case rerun passed. See `attempt1-browser.log` and `attempt1-browser.json`. No product workaround was added for this test synchronization issue.

## Acceptance limits

Only local simulation is accepted by these checks. No external Aadhaar/PAN/bureau/SMS/bank or SEBI-approved service is connected or claimed. Legacy demo verification APIs remain available for historical records/tests, but are absent from this salesperson onboarding flow. These checks do not certify any production identity system.

Firefox, physical devices, load/security acceptance, dedicated restart/isolated restore and the entire historical T01–T40 suite were not rerun for this bounded change. Earlier evidence remains historical, not a current all-tests claim.
