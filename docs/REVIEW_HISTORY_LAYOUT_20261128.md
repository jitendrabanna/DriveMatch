# Review and Delivery & history repair

28 November 2026 · Workspace `D:\DriveMatch` · Local application http://localhost:7180

## Implemented flow

Review shows the saved vehicle/configuration and colour photograph, on-road total, saved loan/down payment, selected bank, two-decimal annual rate/rate type, tenure and EMI. These are read-only summaries; rendering does not evaluate finance or change a selection. One optional attachment has its actual filename/type/size/page metadata and an authorized multipage preview. Zero attachments shows “No document attached (optional)”. The shared footer has Documents on the left and the single Submit to Dealer CRM action on the right.

Readiness is bound to the saved application and presentation/profile/attachment revision. The four-second workspace readiness poll is disabled on Review and History. Equivalent checks share an in-flight promise. Unrelated renders do not check again. An expiry timer invalidates readiness once at the evidence deadline; failed checks settle with an explicit Retry check. Final server authorization, revision/scope validation, quote/offer expiry and automatic file-security checks remain authoritative. A conflicting submission reloads saved details instead of submitting changed values.

Accepted submissions open Delivery & history. The left panel reads the hash-checked immutable snapshot; the right shows independently persisted CRM/bank states and a compact subset of actual events. Full history preserves all existing timeline entries, destination attempts and sharing withdrawal. It is a keyboard-operable native dialog, with focus restored on close. The shared footer returns to Dashboard or opens full history. There is no second initial submission action.

Delivery refresh is separate from readiness: at most 60 two-second refresh opportunities per visit while a destination is QUEUED, IN_PROGRESS, RETRY_WAIT or UNKNOWN_RECEIPT. It stops for terminal states, leaving the view, connection loss or the bound. SIMULATED_PENDING is shown honestly without an endless polling loop. Reloading the saved purchase can observe later changes. A delivered destination has no retry action. Existing three-attempt budgets, payload/idempotency keys and two independent local simulator routes remain unchanged.

## Snapshot, API and compatibility

- New JSON snapshot version **phase1-v5** extends the existing snapshot object; no SQL migration or seed change is needed for this task.
- Frozen fields now include actual vehicle identity/configuration, body type, fuel, transmission, colour/swatch, selected rate type and original attachment metadata. Existing quote, customer, finance, fees, tax, terms and exact document identities remain frozen.
- Packaged local vehicle artwork is copied to private object storage at freeze, checked against the reviewed SHA-256, and included in the immutable snapshot binding. A later catalogue/image change cannot replace it.
- New authenticated **GET `/api/v1/applications/:id/snapshot-vehicle`** returns only that archived image after membership, purchase access and snapshot/object hash checks, with private/no-store caching. It does not fetch remote images. Missing historical artwork has a neutral fallback.
- `reviewRevision` in details/preflight binds the displayed customer/vehicle/bank presentation, shared financial-profile version, quote, finance inputs and attachment slot revision. The prepared scope includes this binding; final submit rejects a changed scope.
- Original storage objects and older snapshots remain untouched. Missing historical configuration is “Not recorded”; the UI does not fill it from today's catalogue. Legacy submitted document inventories keep all exact versions, rather than applying the new one-file limit retroactively. Legacy file metadata falls back only to its immutable original-version record.
- No customer-consent record is fabricated. Both CRM and selected bank still receive their existing permitted structured payloads; the optional general file remains CRM-only under allowlist-v3. Vehicle image/private storage keys and new display metadata are not added to recipient payloads.

## Changed files

| Area | Files |
|---|---|
| Screen components/layout | `web/app/review-delivery.tsx`, `review-layout.css`, `layout.tsx` |
| Readiness, navigation and bounded refresh | `web/app/workspace.tsx`, `review-readiness.ts` |
| Reused document viewer | `web/app/documents-step.tsx` exports its existing viewer; upload behavior is unchanged |
| Reviewed display binding and asset freeze | `api/src/modules/outbound/presentation.ts`, `service.ts`, `controller.ts` |
| Frozen read model and receipt timestamps | `api/src/modules/application/service.ts` |
| Frozen optional file metadata | `api/src/modules/document/attachment.ts` |
| API documentation | `api/src/shared/openapi.ts` |
| Targeted tests | `tests/review-history.ts`, `tests/browser/review-history-layout.spec.ts`, `review-history-recovery.spec.ts`, `tests/review-readiness.test.ts` |
| Install/restart/results verification | `tests/review-history-build.mjs`, `review-history-restart.ts`, `review-history-report.mjs` |
| Existing regression compatibility | Documents/dashboard UI selectors; optional-attachment evidence output paths and supported snapshot version assertion |
| Handover documentation | This report, `IMPLEMENTATION_STATUS.md`, `TEST_RESULTS.md`, `DECISIONS.md`, `SCHEMA_DELTAS.md` |

No new dependencies, services, image generation, credentials, database reset, bulk file cleanup or live integration was introduced. Normal startup remains `& D:\DriveMatch\Start-DriveMatch.ps1`.

## Evidence and limitations

Evidence is in `test-results/review-history-20261128/`. Earlier development logs are retained separately; only final accepted runs should be counted. The first runs exposed a stored rate-enum display mismatch, reference viewport spacing and WebKit focus restoration; those were corrected before final acceptance.

Unit, API and UI tests distinguish actual database/file/scanner/receipt assertions from injected browser transport and expiry responses. The immutable-history test creates a separate synthetic scenario customer and an isolated cloned price, changes those test records after submission, and proves snapshot values and archived image bytes stay unchanged. The cloned price is disabled afterward. No presenter purchase or shared catalogue row is modified by that test.

Reference screenshots use **1672 × 941**, normal zoom (visual viewport scale 1). Additional browser layouts are 1366 × 768, 1920 × 1080, 1024 × 768, 768 × 1024 and 390 × 844. Physical tablets/cameras, Firefox and native browser-toolbar zoom are not claimed tested in this task. Historical T01–T40 is not a full rerun claim.

The supplied attachment folder contains the written prompt only, without separate Review/History mockup images. The implementation follows its layout description and the established shared shell; an exact pixel comparison against those two mockups was therefore not performed.

Final installed web build: `b3Agcxi_-FXohZJN-ezDJ`. `installed-source.json` verifies all 12 affected runtime source files, matching API/worker compiled outbound code, 10 unchanged earlier-screen/artwork files and 14 unchanged migration checksums. The final delivery-refresh refinement keeps a bounded interval alive across a temporary failed read or hidden-tab period, without overlapping requests; it still stops for terminal states or when leaving History.

Screenshots:
- `test-results/review-history-20261128/screenshots/chromium-review-1672-941.png`
- `test-results/review-history-20261128/screenshots/chromium-history-1672-941.png`
- Equivalent WebKit, tablet, narrow and partial-delivery views are in the same directory.

## Executed commands

```powershell
npm.cmd run typecheck
docker compose build api web
docker compose up -d --no-deps api worker web
npx.cmd tsx --test tests/unit.test.ts tests/review-readiness.test.ts tests/review-authorization.test.ts tests/workflow-progress.test.ts tests/finance-inputs.test.ts
npx.cmd tsx tests/review-history.ts
$env:DM_TEST_EVIDENCE_DIR='test-results/review-history-20261128/documents-api'
npx.cmd tsx tests/optional-attachments.ts
$env:PLAYWRIGHT_BROWSERS_PATH='D:\Caches\drivematch-playwright'
node node_modules/@playwright/test/cli.js test tests/browser/review-history-layout.spec.ts tests/browser/review-history-recovery.spec.ts --project=chromium --project=webkit
```

Browser JSON reports record exact projects, tests, errors and execution configuration. Full earlier-screen regression and recovery commands are recorded with the final results below.

## Final accepted results

| Executed group | PASS | FAIL | Evidence |
|---|---:|---:|---|
| Calculation, readiness, authorization, workflow and finance-input units | 17 | 0 | `unit.log` |
| New Review/History API checks | 5 | 0 | `api/results.json` |
| Existing optional-document API regressions | 15 | 0 | `documents-api/results.json` |
| Review/History browser cases, Chromium and WebKit | 32 | 0 | `final-acceptance.json`, superseded where applicable by `recovery-final.json` |
| Earlier-screen browser regressions, Chromium | 26 | 0 | `regression.json`, corrected selector retest in `dashboard-accepted.json` |
| Restart preservation of a new and a legacy submission | 1 | 0 | `restart.json` |
| **Distinct accepted total** | **96** | **0** | **`completion.json`** |

No case in this accepted set was skipped. Type checking, API/web production builds, final web build, installed source matching and `git diff --check` also completed successfully; they are not added to the test count. No lint script is configured. The final bounded-refresh change was checked with ten targeted Chromium/WebKit cases: eight repeat cases plus two new temporary-503 recovery cases. Repeats are counted once. Earlier development failures remain visible in their original logs; the accepted report does not erase them or infer success from source presence.

Actual PostgreSQL, uploaded bytes, ClamAV, private object hashes, committed snapshots, simulator receipts and destination attempt counts were asserted. Browser route injection was used specifically for transient transport errors, delayed/lost responses and a short expiry deadline; those injected states are not claims of actual provider or clock expiry. SC05 and SC05B exercised real local worker retries: only the failed destination was retried, while the successful destination retained one attempt.

The restart check restarted only `api`, `worker` and `web`. A new v5 submission and a legacy v3 submission retained identical references, snapshots, timelines, attempts/receipts, document-byte hashes and archived vehicle-image bytes. No restore or reseed was performed.

At the reference **1672 × 941 / scale 1**, the final Review footer ends at approximately 901px in Chromium and 906px in WebKit; History ends at 909px and 914px respectively. Both fit within the viewport. Smaller layouts use normal scrolling; the portrait tablet screenshot was also visually inspected. No CSS/browser zoom workaround is used.

Additional commands actually executed:

```powershell
node node_modules/@playwright/test/cli.js test tests/browser/customer-layout.spec.ts tests/browser/vehicle-layout.spec.ts tests/browser/finance-layout.spec.ts tests/browser/scenery.spec.ts tests/browser/dashboard-controls.spec.ts tests/browser/documents-layout.spec.ts --project=chromium --grep 'CUSLAY|VEHLAY07|FINLAY02|FINLAY07|persisted customer-to-review|DASHCTL02|DASHCTL04|DOC_UI'
node node_modules/@playwright/test/cli.js test tests/browser/dashboard-controls.spec.ts --project=chromium --grep 'DASHCTL04'
node node_modules/@playwright/test/cli.js test tests/browser/review-history-layout.spec.ts tests/browser/review-history-recovery.spec.ts --project=chromium --project=webkit --grep 'RH_UI01.*1672|RH_UI02|RH_UI08|RH_UI10'
npx.cmd tsx tests/review-history-restart.ts
node tests/review-history-build.mjs
node tests/review-history-report.mjs
git diff --check
```

No remaining functional blocker was found in the tested scope. Firefox, physical-device/camera acceptance, native browser-toolbar zoom and the full historical T01–T40 register were not rerun. The supplied Review/History reference images were absent, so the written composition and existing shared shell were used. The local application remains at http://localhost:7180; normal start/stop procedures are unchanged.
