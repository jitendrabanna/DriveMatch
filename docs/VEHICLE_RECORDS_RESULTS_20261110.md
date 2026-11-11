# Vehicle record/state preservation — 10 November 2026

Workspace: `D:\DriveMatch`. URL: `http://localhost:7180`. Mode: local synthetic demonstration. This follow-up addresses Screen 2, section 6 without changing the Customer screen or Finance design.

## Defect and repair

The existing quotation save always appended a `QUOTED` status, including when the purchase already had a permanent DM reference and `LEAD_CREATED` status. A new synthetic purchase reproduced this exact regression before editing: its customer/application/reference were unchanged, but its status fell from `LEAD_CREATED` to `QUOTED`. See `reproduction/status-observation.json`, `reproduction/results.json` and `reproduction.log` (expected regression failure, exit 1).

The only application-source change is in `api/src/modules/catalogue/service.ts`: when a permanent reference already exists, save retains the application's current status and appends a quotation-revision history event. A purchase without a permanent reference still follows its existing `QUOTED` transition. Existing submitted/withdrawn editing guards remain in place. No historical application/status backfill was performed.

The existing quote invalidation still runs: a vehicle change creates the next quotation version, marks the prior one non-current, makes the old comparison stale, supersedes the selected offer/current checklist and invalidates sharing permission. The reference, lead-creation time, customer, application and original evidence are retained. The user must compare/select again and review the current required evidence before submitting. Keeping `LEAD_CREATED` does not mean the changed evidence is ready to send.

No database schema, seed, asset mapping or frontend code changed. Existing quotes are not overwritten with new monetary values. Returning from Finance/reopening uses the saved current quote; browsing another car is read-only and Finance cannot use it until it is saved.

## Files and candidate

- Application change: `api/src/modules/catalogue/service.ts`.
- Added tests: `tests/vehicle-records.ts`, `tests/browser/vehicle-records.spec.ts`.
- Updated this report, main status/test/traceability documents, API contract and presenter guide.

Evidence root: `test-results/vehicle-records-20261110/`. Source SHA-256: `075dd1f6d8d732a0f5cb5ccabc82dbb334ef2c612ec7c69f135c5764d401bbb0`. `candidate-manifest.json` records running image IDs, source/assets and migration identities. `source-changes.json` compares this candidate with the preceding verified candidate: only `api/src/modules/catalogue/service.ts` differs, and migrations match. `customer-unchanged.json` separately verifies seven Customer-specific files.

This is the current uncommitted worktree. Existing user changes, historical reports and presenter records were retained. Tests create their own synthetic purchases; they do not reset or delete the application dataset. The new record-preservation test's direct SQL is read-only inventory/count checking; state changes use the existing authenticated APIs.

## Acceptance checks

| ID | Verified behavior |
|---|---|
| REC01 | Preview a different car on an existing lead: no saved application change and no new customer, application, reference/sequence allocation or outbound event. |
| REC02 | Save the changed vehicle: same customer/profile/application/reference/lead-creation time/status; one next quote version; original quote values and previous history rows intact; a second purchase for the same customer is unchanged. |
| REC03 | Download/hash the original document versions after the quote change: bytes, original reviews and purchase matches remain. Old comparison/checklist/selection/permissions are invalidated. Stale selection and submission are rejected; no outbound event is created. |
| REC04 | Concurrent unchanged quote retries preserve the quote/app version. Recomparison and explicit offer reselection use the new quote but retain the same DM reference and lead-creation time. Old documents are identified as belonging to the earlier quotation and cannot make the new evidence ready. |
| REC05 | Replacement documents create new immutable versions while all three old original hashes remain readable and unchanged. Only explicit later submit creates one frozen snapshot and two independent local deliveries, both accepted once; snapshot uses the new saved vehicle quote. |
| REC06 | Cross-tenant, CSRF, submitted and withdrawn quote edits are denied. Submitted snapshot/documents/delivery state stay identical. The other purchase remains unchanged until its own explicit test withdrawal. |
| REC07 | Sign out/in and reload: same saved purchase/reference/current vehicle/quote, six document versions and two persisted local deliveries. |
| REC_UI | In Chromium/WebKit: previewing another car does not change Finance's saved quote; returning restores the saved choice. Continue saves the new car under the existing lead/status. Refresh and sign-out/in → Leads → Resume restore that exact car/quote. |

`api/before-inventory.json` and `api/after-inventory.json` identify original/new versions and hashes without embedding the PDF bytes. The test verifies original downloads against the stored SHA-256, rather than assuming that metadata alone proves preservation. This is local simulator evidence, not partner acceptance.

## Commands and results

| Check | Actual result | Evidence |
|---|---|---|
| Before-fix status reproduction | FAIL as expected, exit 1 | `reproduction/`, `reproduction.log` |
| TypeScript | PASS, exit 0 | `typecheck.log` |
| Calculation/validity/option units | 10 PASS, exit 0 | `unit.log` |
| Record-preservation API/database cases | REC01–07 PASS, exit 0 | `api/results.json`, `api.log`, before/after inventories |
| Existing quote API/database regression | VEH01–09 PASS, exit 0 | `api-regression/results.json`, `api-regression.log` |
| Vehicle browser suite including new reopening check | 38 PASS, exit 0, Chromium/WebKit | `browser/results.json`, `browser.log` |
| Complete customer-to-delivery presenter journeys | 2 PASS, exit 0, Chromium/WebKit at 1440x900 | `journey/results.json`, `journey.log` |
| Build/start | PASS, exit 0 | `build-start.log` |
| Runtime/source and architecture | Match; ARCH01–04 PASS, exit 0 | `candidate-manifest.json`, `manifest.log`, `structure.log` |

The browser suite retains the five existing target viewport checks and adds the saved-lead/status/resume check at 768x1024 in both engines. [Reopened lead screenshot](../test-results/vehicle-records-20261110/browser/chromium-reopened-lead.png) was visually inspected: the same DM reference, **Lead created** status, checked Tourer card, exact saved component values and validity remain visible after sign-out/in and Leads → Resume.

```powershell
npm run typecheck
npx tsx --test tests/unit.test.ts tests/quotation-values.test.ts tests/vehicle-options.test.ts
.\Start-DriveMatch.ps1 -Build -NoBrowser
npx tsx tests/vehicle-records.ts
npx tsx tests/vehicle-step.ts
npx playwright test tests/browser/vehicle-records.spec.ts tests/browser/vehicle-step.spec.ts tests/browser/vehicle-continue.spec.ts tests/browser/vehicle-preview.spec.ts --project=chromium --project=webkit
npx playwright test tests/browser/journey.spec.ts --grep '1440x900' --project=chromium --project=webkit
node scripts/candidate-manifest.mjs
npm run test:structure
```

The before-fix command was `npx tsx tests/vehicle-records.ts --reproduce-status`. `DM_TEST_EVIDENCE_DIR` and `PLAYWRIGHT_JSON_OUTPUT_NAME` select dated evidence paths. No migration or seed command is needed for this repair.

The final current run contains **40 distinct passing browser cases** (38 Vehicle cases plus two full presenter journeys), **16 passing API/database groups**, **10 passing units** and **four passing architecture checks**. The full journeys exercise lookup, quotation, finance/selection, actual upload/scan/review, separate sharing, independent local deliveries and persisted reopening. These results are tied to the candidate above; previous candidate passes are not added to these counts. `summary.json` consolidates the evidence.

## Limits

Physical devices, Firefox, load/backup/restore and the entire historical T01–T40 register were not rerun. No live customer, lender/CRM integration or production acceptance is claimed. Previously saved historical statuses have not been silently rewritten.
