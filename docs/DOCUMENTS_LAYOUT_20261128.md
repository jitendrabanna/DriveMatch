# Documents screen — optional attachment repair

28 November 2026 · Workspace: `D:\DriveMatch` · Local URL: http://localhost:7180

## Implemented journey

Documents now offers one optional upload/photo, its adjacent automatic preview, and **Review submission →** in the shared bottom action bar. Zero documents is valid. There are no category choices, sample-generation controls, OCR fields, correction reasons or manual version-approval actions in this flow.

The compact context shows the saved customer, permanent reference, branch and status. The existing header animation, sidebar, consultation artwork and other workflow steps are reused. Desktop has two columns; smaller screens stack and scroll. The native camera component releases streams on capture, cancellation and unmount. No image assets, dependencies or remote integrations were added.

Accepted files retain the existing limits: PDF, PNG or JPEG; 1 byte–10 MiB; PDF up to 20 pages; images up to 25 megapixels. Other formats, including DOCX, are not newly supported. PDF page navigation uses the existing bounded local Poppler raster-rendering path; images use the existing image renderer. Neither path reads business fields or performs OCR. Download remains available if an otherwise safe file cannot be previewed.

## Persistence, safety and compatibility

- `purchase_attachment_slots` holds one active version and at most one pending upload reservation per tenant/application. The active slot is separate from all historical objects.
- Reservation uses a revision comparison under the application's database row lock. Concurrent stale requests conflict. Finalize remains idempotent; a lost reply is retried with the same operation key/version.
- The worker scans exact uploaded bytes with the real ClamAV adapter and performs bounded file decoding. Only the latest still-pending reservation may become active. New generic files create **no OCR jobs, extracted fields, matching records or review approvals**.
- A pending/rejected replacement never substitutes for the saved original. Discarding the pending operation restores the prior valid state; Remove clears the association, retaining original bytes/history.
- Pending, failed, corrupt or unsafe attachments block final submission until resolved. Zero safe attachments or one safe current general attachment passes the document-specific checks. Customer assurance, authorization, saved quote, exact current offer, expiry and other submission checks remain in force.
- No existing file is reclassified. A legacy-only purchase begins with an empty general slot. Typed legacy records, their historical APIs and submitted-file downloads remain available; frozen snapshots are unchanged.
- Immutable snapshot **phase1-v4** and recipient policy **allowlist-v3** carry the optional GENERAL attachment to **Dealer CRM only**. The selected bank still receives its existing permitted structured payload and financial summary. Dealer CRM still excludes that summary. The generic file is not fabricated into booking/token/application categories or copied automatically to the bank.
- Both configured local destinations, permanent reference, independent retries and idempotent final submission remain. Historical snapshot/policy versions retain their original document and authorization checks. No customer consent is fabricated.

## Files affected

| Area | Files |
|---|---|
| Documents UI | `web/app/documents-step.tsx`, `documents-layout.css` |
| Necessary shell/handoff | `web/app/workspace.tsx`, `layout.tsx`, `workflow-progress.ts` |
| Slot, uploads, safety and preview | `api/src/modules/document/attachment.ts`, `service.ts`, `controller.ts` |
| Saved read model | `api/src/modules/application/service.ts` |
| Readiness, immutable freeze and worker | `api/src/modules/outbound/service.ts` |
| Versioned recipient configuration | `api/src/recipient-policy.ts`, `api/src/bootstrap.ts` |
| Internal API documentation | `api/src/shared/openapi.ts` |
| Additive schema | `migrations/013_optional_purchase_attachment.sql`, `014_attachment_page_metadata.sql` |
| Verification | `tests/optional-attachment-helper.ts`, `optional-attachments.ts`, `optional-payload-inspect.mjs`, `optional-delivery-recovery.ts`, `tests/browser/documents-layout.spec.ts`; adjusted existing workflow/scenery/vehicle/dashboard assertions for the new Documents layout |

## Setup

Both additive migrations and repeatable configuration have been applied locally. Migration 013 adds the optional slot, reservation revision and bounded page-count metadata with tenant RLS/foreign keys. Migration 014 allows the safety worker to populate page count once while retaining immutable original/hash/filename and previously measured page count.

Normal startup remains:

```powershell
& D:\DriveMatch\Start-DriveMatch.ps1
```

No manual reset, destructive reseed, new credentials, new container service or database recreation is required. Normal startup applies unapplied migrations and safe configuration idempotently. Original seed/policy versions remain intact.

## Verification

Final installed web build: `3UCpX4T0f5hixQKB6D-6i`. All 15 inspected runtime source files matched the installed images at verification; all 14 migration hashes are recorded. A subsequent trailing-whitespace cleanup in `workspace.tsx` does not change runtime behavior and was not rebuilt. After restarting only web/API/worker, all five DriveMatch services were running and http://localhost:7180 returned HTTP 200.

| Accepted run | PASS | FAIL | SKIPPED |
|---|---:|---:|---:|
| Unit/calculation/readiness rules | 16 | 0 | 0 |
| API/database/files/scanner/payloads | 15 | 0 | 0 |
| Documents browser acceptance, Chromium and WebKit | 25 | 0 | 1 |
| Earlier-screen browser regression, Chromium | 13 | 0 | 0 |
| Independent delivery recovery and restart | 3 | 0 | 0 |
| **Total** | **72** | **0** | **1** |

The skipped case is WebKit's canvas-stream camera simulation. Physical-device tests and Firefox were not run. Type checking, API/web production builds and `git diff --check` passed separately. No remaining functional blocker was observed in the verified scope; this is not a full rerun of the historical T01–T40 register.

Commands executed from `D:\DriveMatch`:

```powershell
npx.cmd tsx --test tests/unit.test.ts tests/finance-inputs.test.ts tests/workflow-progress.test.ts tests/review-readiness.test.ts tests/review-authorization.test.ts
npx.cmd tsx tests/optional-attachments.ts
$env:PLAYWRIGHT_BROWSERS_PATH='D:\Caches\drivematch-playwright'
node node_modules/@playwright/test/cli.js test tests/browser/documents-layout.spec.ts --project=chromium --project=webkit --output=test-results/documents-layout-20261128/acceptance
node node_modules/@playwright/test/cli.js test tests/browser/customer-layout.spec.ts tests/browser/vehicle-layout.spec.ts tests/browser/finance-layout.spec.ts tests/browser/scenery.spec.ts tests/browser/dashboard-controls.spec.ts --project=chromium --grep 'CUSLAY|VEHLAY07|FINLAY02|FINLAY07|persisted customer-to-review|DASHCTL02|DASHCTL04'
npx.cmd tsx tests/optional-delivery-recovery.ts
npm.cmd run typecheck
docker compose build api web
git diff --check
```

Recovery scenarios SC05 and SC05B each reached three attempts only for their failed destination; the already-successful destination remained at one attempt. Restart preserved references, files, immutable snapshots, deliveries, customers, profiles and quotes for both new purchases and an existing phase1-v3 submitted purchase. These are local simulator deliveries, not live CRM/bank transfers.

Authoritative result files are under `test-results/documents-layout-20261128/`. Development-run failures are retained separately; they are not counted as accepted results. They revealed and led to fixes for the OpenAPI startup contract, immutable rendering metadata, cached WebKit preview timing and offline Reconnect locking.

- `api/results.json`: actual PostgreSQL, file/hash, scanner, concurrency, authorization, zero/one attachment, legacy retention, quote invalidation and payload allowlist checks.
- `acceptance.json`: final Chromium/WebKit Documents checks, screenshots and geometry at 1672×941, 1920×1080, 1366×768, 1024×768, 768×1024 and 390×844; replacement, errors, PDF pages, preview fallback, lost-response recovery and keyboard/enlarged-text reflow.
- `regression-accepted.json`: existing Customer, Vehicle, Finance, dashboard and complete customer-to-Review tests. No final outbound submit is performed by those browser regressions.
- `recovery/results.json`: independent destination failure/retry and restart persistence checks.
- `unit.log`, `typecheck-final.log`, `build-final.log`, `web-build-accepted.log`, `diff-check.log`: unit/calculation/readiness rules, type checks, production builds and whitespace checks. There is no repository lint script.
- `preserved-source.json`: unchanged Customer/Vehicle/Finance/shared-artwork source hashes and unchanged vehicle-save, finance-auto-save, explicit selection and final-submit handlers.
- `installed-source.json`: installed code hashes, web build ID and database migration hashes identify the verified runtime.

The camera lifecycle test uses a Chromium canvas-backed stream. Preview-renderer failure and lost HTTP response are intentionally injected in browser tests; file persistence, real safety scans, database assertions and local destination receipts are exercised directly. Physical camera/tablet hardware, native browser-toolbar zoom and Firefox are not claimed tested. The WebKit canvas-stream camera test is explicitly skipped.

## Screenshots

- Empty: `test-results/documents-layout-20261128/screenshots/chromium-empty-1672-941.png`
- Uploaded PDF: `test-results/documents-layout-20261128/screenshots/chromium-uploaded-1672-941.png`
- Tablet: `test-results/documents-layout-20261128/screenshots/chromium-empty-768-1024.png`
- Equivalent WebKit and other viewport files are in the same directory.
