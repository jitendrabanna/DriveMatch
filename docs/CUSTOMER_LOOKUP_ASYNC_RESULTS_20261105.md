# Same-screen customer lookup — 5 November 2026

Implemented in **D:\DriveMatch**, running at **http://localhost:7180**, in **DEMO / LOCAL_SIMULATOR** mode. This report supersedes the earlier lookup report for current interaction behavior; earlier results remain historical evidence.

## Try it

1. Refresh the app and select **New application**.
2. Enter **0000000001** and press **Enter**. Customer Details stays open while Asha's customer, address/employment and financial profile load below the input.
3. Select **Continue to vehicle** when enabled. This opens the existing Vehicle step for the saved purchase.

Any of these fictional identifiers retrieves the **same saved customer and financial-profile IDs**:

| Mobile | Aadhaar | PAN |
|---|---|---|
| 0000000001 | 000000000001 | DEMOA0001A |

Whitespace is trimmed and PAN becomes uppercase. Numeric spaces, non-breaking spaces, parentheses and common hyphens/dashes are accepted. An explicit +91 prefix is supported for a ten-digit mobile. Bare twelve-digit input remains Aadhaar; leading zeroes are preserved. Malformed, partial/fuzzy and unknown identifiers cannot continue. Only the authorized branch's seeded simulated data is queried.

## Behavior and boundaries

- One Enter action retrieves and displays the saved profile. No type/scenario dropdown, separate profile retrieval, verification or simulation-button sequence is needed.
- Loading is visible. A synchronous guard prevents repeated Enter events from starting duplicate simultaneous requests.
- Editing clears the displayed result and disables continuation immediately. It cancels the old request and invalidates its generation; even a response that ignores cancellation cannot overwrite a newer result.
- Profile-read failure leaves continuation disabled. Retrying the unchanged input during the same screen visit reuses its operation key and saved draft.
- Editing the existing Customer step hides the old profile and disables later stage navigation until a valid lookup completes. An existing purchase can retrieve only its own customer; another person requires New application.
- No identifiers or profiles are added to browser storage. Membership/tenant/branch authorization, CSRF, version checks and no-store responses remain intact.

**Draft timing:** the existing successful lookup endpoint saves a durable draft. Cancelling a browser request does not undo a server transaction already committed. Looking up another customer creates a separate purchase; it does not reassign or delete the first one. Reopening New application starts a new operation. Later document checks and separate dealer/bank sharing remain unchanged.

## Changes and candidate

Runtime: `api/src/modules/customer/identifier.ts`, `api/src/modules/customer/lookup.ts`, `web/app/customer-lookup.tsx`, `web/app/workspace.tsx`, `web/app/globals.css`.

Tests: `tests/customer-identifier.test.ts`, `tests/customer-lookup.ts`, `tests/browser/customer-lookup-race.spec.ts`, `tests/browser/customer-lookup.spec.ts`, `tests/browser/journey.spec.ts`, `tests/browser/dashboard.spec.ts`.

No new migration/seed revision was added in this follow-up. Migration 009 and CUSTOMER_LOOKUP/v1 are from the preceding repair. No reset/deletion was performed; tests created their own synthetic purchases and did not approve/submit the user's existing leads.

- Source/worktree SHA-256: `2c4534aeda56f2c9eabcb1ddb31c1fb6124e958f348ef8bfac2e0b78b4a68773`.
- Base Git commit: `c6bc07db0caa373184b5fa07d1a1817b67eee15e`; changes remain uncommitted.
- API, worker and web sources match this worktree. Exact image/migration hashes: `test-results/customer-lookup-race-20261105/candidate-manifest.json`.
- PostgreSQL migrations 001–009; datasets PHASE1/v1 and CUSTOMER_LOOKUP/v1.

## Executed checks

| Command / checks | Result | Evidence |
|---|---|---|
| `npm run typecheck` | PASS, exit 0 | API/web TypeScript checked in this run |
| `npx tsx --test tests/customer-identifier.test.ts` | PASS, 2 tests, exit 0 | Normalization and malformed-input assertions |
| `Start-DriveMatch.ps1 -Build -NoBrowser` | PASS, exit 0; canonical URL ready | `test-results/customer-lookup-race-build-20261105.log` |
| `npx tsx tests/customer-lookup.ts` | PASS, LOOKUP01–08, exit 0 | `test-results/customer-lookup-race-20261105/api.json`; `test-results/customer-lookup-race-api-20261105.log` |
| Lookup browser command below | PASS, 14 cases, exit 0 | `test-results/customer-lookup-race-20261105/browser-lookup.json`; `test-results/customer-lookup-race-browser-20261105.log` |
| Journey browser command below | PASS, 6 cases; zero unexpected/flaky/skipped results | `test-results/customer-lookup-race-20261105/browser-journey.json`; `test-results/customer-lookup-race-journey-20261105.log` |
| `npm run test:structure` | PASS, ARCH01–04 | `test-results/customer-lookup-race-structure-20261105.log` |
| `node scripts/candidate-manifest.mjs` | PASS, runtime/source match | Candidate manifest above |

```powershell
npx playwright test tests/browser/customer-lookup.spec.ts tests/browser/customer-lookup-race.spec.ts --project=chromium --project=webkit --max-failures=1
npx playwright test tests/browser/journey.spec.ts tests/browser/dashboard.spec.ts --project=chromium --project=webkit --grep '1440x900|Saved purchase reopens' --max-failures=1
```

The **20 browser cases** cover lookup at 390×844, 768×1024 and 1440×900; repeated Enter; changes during loading; same saved customer/profile across identifiers; profile failure/retry; versioned corrections; dashboard links; reopen after sign-out; and two complete S01–S13 journeys through actual upload, safety processing, review, separate sharing and independent local deliveries.

The race test delays a real Asha response while a real Esha lookup completes. Its test fetch wrapper deliberately ignores abort to prove the generation guard separately. The profile-error test injects one test-only HTTP 503, then retries against the actual local API. These are controlled browser faults, not provider acceptance. API/database checks cover concurrent idempotency, malformed string/numeric input, session/CSRF/cross-tenant denial, stale versions, preserved corrections/refusals and unchanged downstream safeguards.

Actual screenshots: `test-results/customer-lookup-race-20261105/*-lookup-*.png`, `*-profile-*.png`, `journey-screens/`. Desktop and narrow profile images were visually inspected.

## Remaining limits

No live identity/financial provider is connected. Firefox, physical devices, the complete historical T01–T40 suite, isolated restore and a dedicated post-change restart-integrity test were not rerun for this follow-up. Prior restart evidence is retained in the earlier report and is not counted as a fresh pass. Only the affected checks above establish the current result.
