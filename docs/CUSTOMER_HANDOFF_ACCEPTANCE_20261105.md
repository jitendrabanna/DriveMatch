# Customer-to-Vehicle repair: completion and acceptance

Verified **5 November 2026** in **D:\DriveMatch**, running at **http://localhost:7180**. All eight requested acceptance checks pass in the local DEMO / LOCAL_SIMULATOR scope on Chromium and WebKit. Firefox is blocked by the installed host runtime; physical devices were not tested.

The Customer repair from sections 1–9 is implemented. This acceptance run found no further application defect requiring a runtime change. It strengthened staff-access tests for both Customer endpoints, corrected browser assertions that also matched the accessibility route announcer, and made downstream screenshots use the current evidence directory. It did not redesign or repair Vehicle, Finance, Documents, Review or Dashboard.

## Acceptance decisions

| Check | Result | Actual evidence |
|---|---|---|
| 1. New application opens one customer identifier input directly | PASS | Browser `customer-lookup` / `customer-profile`: exact heading and placeholder; one main input; no customer path, scenario, introductory Save or explanation panel; concise empty state. |
| 2. Mobile, Aadhaar and PAN retrieve the same correct profile | PASS | SEED01/02/04: all **45 identifiers for 15 authorized source profiles**, including case and pasted-number normalization. PROFILE01 and browser race/lookup tests compare the associated profile, not just the displayed name. |
| 3. Values come from the matching database, with zero distinct from missing | PASS | PROFILE01–03, SEED03 and browser profile tests: source rows, stored contact/employment/profile history, different new customers, explicit NULL and decimal zero, preserved declared corrections. |
| 4. No consent-role-play, OTP/demo-code or identity-simulation clicks | PASS | ONBOARD01–05 plus browser request inspection: no removed controls or API sequence, no fabricated consent/verification rows. Simulated retrieval satisfies only demo readiness. Later exact-scope sharing remains separate. |
| 5. Invalid, unknown, duplicate and failed lookup cannot show/continue with a wrong profile | PASS | ERROR01–06, identifier/match units and browser errors: invalid input sends no request; unknown has the requested message; duplicate mapping is rejected; failure clears results; ambiguity refuses selection; minimum readiness blocks Continue. |
| 6. Repeated searches are read-only and old responses cannot win | PASS | STATE01/06 and SEED02 compare business counts/reference sequence; browser race delays a real API response while disabling transport abort support and proves the newer result remains; repeated Enter stays single-flight. |
| 7. Continue saves the association once and opens existing Vehicle | PASS | STATE02–08 and browser state tests: concurrent clicks, response loss, same-key retries, separate purchases, stale/tampered/expired selections, identifier restoration and retained customer/profile/quote. No final DM reference is allocated at lookup or Continue. |
| 8. Authorization, resumed work and downstream screens remain working | PASS | ACCESS01–09 explicitly cover lookup and Continue for disabled/inactive/not-yet-active/expired/revoked staff; LOOKUP04–08 retain refusal/submitted-record protection and RLS; two browser journeys complete documents, sharing and independent local deliveries; STATE11 verifies persistence after restart. |

[Machine-readable acceptance summary](../test-results/customer-acceptance-20261105/acceptance-summary.json).

## Implementation files

These are the cumulative files implementing the requested repair across the preceding sections. Earlier unrelated checkout changes were preserved.

| Area | Files and behavior |
|---|---|
| Customer UI | `web/app/workspace.tsx`, `customer-lookup.tsx`, `customer-profile-fields.tsx`, `globals.css`: direct entry, one-input lookup, loading/error/race protection, summary, existing edit/history and explicit Continue. |
| Input contract | `shared/customer-identifier.mjs`, its `.d.mts`, and `api/src/modules/customer/identifier.ts`: shared normalization, validation, masking and concise errors. |
| Customer backend | `api/src/modules/customer/controller.ts`, `lookup.ts`, `lookup-flow.ts`, `lookup-match.ts`, `service.ts`: authenticated scoped read-only lookup, exact/unique source resolution, saved profile projection, signed/versioned selection and idempotent draft save. |
| Minimum downstream compatibility | `api/src/modules/application/service.ts`, `catalogue/service.ts`, `outbound/service.ts`, `simulation/service.ts`, `api/src/shared/customer-assurance.ts`, `purchase-transaction.ts`: restore associations and recognize demo lookup readiness without declaring genuine KYC/consent; preserve normal transport behavior and later document/submission rules. No Vehicle-specific repair was added in this acceptance run. |
| Database and seeds | `migrations/009_customer_lookup.sql`, `010_customer_draft_commits.sql`; `api/src/bootstrap.ts`, `lookup-seed.ts`, `presenter-seed.ts`; `seeds/customer-lookup-v1.json`, `customer-lookup-v2.json`: tenant-safe identifiers/proofs/save receipts and additive versioned synthetic masters. |
| Contracts and boundaries | `api/src/shared/openapi.ts`, `tests/contracts/phase1-routes.json`, `package.json`, `scripts/candidate-manifest.mjs`: internal routes, shared pure-module import and exact running-source identification. |

Files changed specifically during this final acceptance run:

- `tests/staff-access.mjs`: checks both `/customer-lookups` and `/customer-lookups/continue` under current staff/assignment/session restrictions. Only a fresh synthetic boundary identity is changed and disabled afterward; presenter accounts are compared before/after.
- `tests/browser/customer-state.spec.ts` and `presenter-customers.spec.ts`: assert the customer name inside the Customer Profile region, avoiding unrelated accessibility announcements without weakening the identity assertion.
- `tests/browser/journey.spec.ts`: writes its screenshots under `DM_TEST_EVIDENCE_DIR`, preserving earlier report images.
- This report, `docs/IMPLEMENTATION_STATUS.md`, `TEST_RESULTS.md`, `TRACEABILITY.md`, `SCHEMA_DELTAS.md` and the test-sheet link record the current acceptance boundary.

## Database / startup command

Migrations **001–010** are already applied on this PC. The repair's additive migrations are 009 (identifier mappings/provenance) and 010 (idempotent Continue receipts). Seeds **PHASE1/v1**, **CUSTOMER_LOOKUP/v1 + v2** and the existing document-recipient policy v2 are installed. No new migration or reset was needed for this final check.

For this checkout, use the existing safe startup command:

```powershell
Set-Location D:\DriveMatch
.\Start-DriveMatch.ps1 -Build -NoBrowser
```

It builds the existing images, verifies/applies missing reviewed migrations and checksum-versioned seeds, and waits for readiness. Normal future starts can use `Start-DriveMatch.ps1` without `-Build`. No separate manual seed command is required. Repeated startup preserves saved applications, keys, original files, references, snapshots and successful deliveries. Do not reset the database to use these examples.

## Test values

Sign in using the existing `riya` account, click **New application**, enter any one value and press **Enter**. Keep leading zeros. These are synthetic test strings, not real identity numbers.

| Customer | Mobile | Aadhaar | PAN |
|---|---|---|---|
| Asha | `0000000001` | `000000000001` | `DEMOA0001A` |
| Neha | `0000000012` | `000000000012` | `DEMOA0012A` |
| Omar | `0000000013` | `000000000013` | `DEMOA0013A` |
| Ravi | `0000000015` | `000000000015` | `DEMOA0015A` |

All three identifiers in a row retrieve the same customer/profile. Neha and Omar have different income/commitments. Ravi has unknown other income and score but a genuine zero existing EMI. [All 15 customers, financial figures and simple testing steps](DEMO_CUSTOMER_LOOKUP.md).

Searching saves nothing. **Continue to Vehicle** saves one internal draft and opens the existing Vehicle screen. A new intentional purchase uses New application; a resumed draft keeps its customer. Final DM allocation remains at bank selection.

## Executed checks

Evidence root: `D:\DriveMatch\test-results\customer-acceptance-20261105`. Every command below completed with exit 0 except the explicitly recorded first browser run and unavailable Firefox launch. API suites ran sequentially with their own evidence subdirectory; no test results are inferred from code presence or screenshots.

| Suite / command | Final result | Evidence under root |
|---|---|---|
| `npm run typecheck` | PASS | `typecheck.log` |
| `npx tsx --test tests/unit.test.ts tests/customer-identifier.test.ts tests/customer-lookup-match.test.ts tests/presenter-seed.test.ts tests/seed-validation.test.ts` | **18 PASS** | `unit.log` |
| `Start-DriveMatch.ps1 -Build -NoBrowser` | PASS, canonical URL ready; Docker build cache eligible | `build-start.log` |
| `npx tsx tests/presenter-customers.ts` | SEED01–05: **5 PASS** | `presenter-customers/presenter-customers.json` |
| `npx tsx tests/customer-state.ts` | STATE01–10: **10 PASS** | `customer-state/state-api.json` |
| `npx tsx tests/customer-lookup-errors.ts` | ERROR01–06: **6 PASS** | `customer-lookup-errors/api.json` |
| `npx tsx tests/customer-lookup.ts` | LOOKUP01–08: **8 PASS** | `customer-lookup/lookup-api.json` |
| `npx tsx tests/customer-profile.ts` | PROFILE01–04: **4 PASS** | `customer-profile/api.json` |
| `npx tsx tests/onboarding-simplification.ts` | ONBOARD01–05: **5 PASS** | `onboarding-simplification/api.json` |
| `Test-DriveMatch-StaffAccess.ps1` | ACCESS01–09: **9 PASS** | `staff-access/results.json`, `staff-access/run.json` |
| Seven Customer browser files, Chromium/WebKit | **64 PASS**, 0 failed/skipped | `browser-final/results.json`, `browser-final/command.log` |
| Existing full browser journey, 1440×900, Chromium/WebKit | **2 PASS** | `journey/results.json`, `journey/journey-screens`, `journey/screenshots` |
| Capture STATE09 evidence; normal stop/start through startup helper; verify | STATE11: **PASS** | `customer-state/before-restart.json`, `customer-state/restart.json`, `restart*.log` |
| Capture masters/ledgers; normal seed reapplication; verify | SEED-REPEAT: **PASS** | `seed-repeat-before.json`, `seed-repeat.json` |
| `npm run test:structure` | ARCH01–04: **4 PASS** | `structure.log` |
| `node scripts/candidate-manifest.mjs`, before and after tests/restart | PASS, running API/worker/web source matches checkout | `candidate-manifest.json`, `candidate-final.json` |
| `node tests/firefox-probe.mjs` | **BLOCKED**: `browserType.launch: spawn UNKNOWN` | `firefox-probe.json` |

Browser command (each run uses its own evidence directory):

```powershell
$env:DM_TEST_EVIDENCE_DIR='test-results/customer-acceptance-20261105/browser-final'
$env:PLAYWRIGHT_JSON_OUTPUT_NAME="$env:DM_TEST_EVIDENCE_DIR/results.json"
npx playwright test tests/browser/customer-state.spec.ts tests/browser/customer-errors.spec.ts tests/browser/customer-lookup-race.spec.ts tests/browser/customer-lookup.spec.ts tests/browser/customer-profile.spec.ts tests/browser/onboarding-simplification.spec.ts tests/browser/presenter-customers.spec.ts --project=chromium --project=webkit --max-failures=1
# Separate evidence directory for the unchanged downstream regression:
$env:DM_TEST_EVIDENCE_DIR='test-results/customer-acceptance-20261105/journey'
$env:PLAYWRIGHT_JSON_OUTPUT_NAME="$env:DM_TEST_EVIDENCE_DIR/results.json"
npx playwright test tests/browser/journey.spec.ts --grep '1440x900' --project=chromium --project=webkit --max-failures=1
```

Customer layouts cover **390×844, 768×1024, 1024×768, 1440×900 and 1920×1080**, with keyboard/focus, error, masking and no-overflow assertions. The saved-customer 390px WebKit screenshot was visually inspected. Viewport checks are not physical-device acceptance.

The first browser pass stopped at 52 passes / 1 failure / 11 unrun when a broad Asha text selector matched both the profile and Next.js's accessibility route announcer. It is retained in `browser/initial-route-announcer-results.json` and `.log`. Scoping the assertion to Customer Profile resolved it; all 64 cases were rerun and passed. No product check was removed or denominator reduced.

Ambiguous-match UI and selected backend-error UI cases use explicit 409/503 response fixtures. The ambiguity guard is independently unit tested; the actual database uniqueness constraint is tested without removing it. Actual isolated database connection refusal verifies the safe retryable API failure. Delayed-response tests still obtain real authenticated database results. Simulator delivery receipts remain simulator evidence only.

## Candidate and remaining limits

- Runtime source SHA-256: `bf53bd88a3932a35e55443bde5be6e97ddc6b3ea78d7e3ad513825dead72d02d`.
- Git base: `c6bc07db0caa373184b5fa07d1a1817b67eee15e`; modified/untracked work preserved, no commit created. Runtime/source and separate test-source hashes identify this candidate.
- API/worker image: `sha256:abd87f154720a811889a4426bee86f03328f85ebcd612efda937ca3721d50a2b`.
- Web image: `sha256:81cc8099c1784eda0169155a733635ade00129e0f16727e6ba75fa09a266c98a`.
- Windows / Node v24.18.0, existing five-service `drivematch` project. [Manifest](../test-results/customer-acceptance-20261105/candidate-final.json) includes exact image and migration hashes; [test hashes](../test-results/customer-acceptance-20261105/test-source-hashes.json) identify the exercised harness.
- Some older test JSON schemas retain baseline-only dataset/migration text. The current verified manifest and acceptance summary record the actual **001–010 / CUSTOMER_LOOKUP v1+v2** installation used here.
- Firefox journey acceptance is **BLOCKED** by host launch failure; no browser/OS runtime replacement was attempted.
- Physical Android tablet, iPad and mobile-device tests are **NOT_RUN**; no device was supplied/exercised. Full historical T01–T40, new load/security certification and backup/restore were not claimed as rerun by this bounded acceptance pass.
- No live Aadhaar, PAN, RBI, bureau, SMS or bank integrations, real consent/KYC or partner certification are claimed. All checks used synthetic data; no existing presenter purchase was approved/submitted on the user's behalf.

**Stopping point: Customer-to-Vehicle handoff accepted for this local demonstration. Vehicle-specific repair remains outside this change.**
