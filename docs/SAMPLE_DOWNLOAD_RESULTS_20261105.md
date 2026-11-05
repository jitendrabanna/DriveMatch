# Named sample downloads and upload recovery — 5 November 2026

## Problem and correction

The sample links already displayed purchase-specific filenames, but the API set the same `Content-Disposition` filename, `drivematch-demo-sample.pdf`, for every download. The response now derives its filename from the authorized fixture's stored document type and immutable purchase reference. Existing sample links work without regenerating or modifying the original bytes.

Files download as `booking-DM-<year>-<sequence>.pdf`, `token-DM-<year>-<sequence>.pdf` and `application-DM-<year>-<sequence>.pdf`. Filename metadata is validated. Authentication, branch/tenant access, no-store responses and hash verification are preserved; filenames are not used as proof of document identity.

Read-only inspection of DM-2026-000622 found a correct booking form and swapped token/application samples. All three were safe but unreviewed. Its comparison expired during this work. No purchase, file, review, selection or permission on this lead was changed. The authenticated existing-link check returned HTTP 200 and the exact requested filenames for all three links; evidence is `test-results/sample-downloads-20261105/existing-lead-readonly.json`.

The checklist and review now show a specific wrong-purchase/type/quotation message for recognized fixture bytes. A known mismatch cannot be confirmed in the UI; server-side critical mismatch checks remain. Preflight distinguishes missing upload, pending/failed safety, wrong source, and safe-but-unreviewed files. Preflight also chooses the greatest document version, consistently with review/list behavior, instead of using transaction creation time.

## Scope and changed files

- `api/src/shared/document-samples.ts`: shared validated filename and exact-hash sample-source feedback.
- `api/src/modules/document/controller.ts` and `service.ts`: correct attachment response.
- `api/src/modules/application/service.ts`: safe source-issue metadata on document details.
- `api/src/modules/outbound/service.ts`: actionable preflight blockers and current-version selection.
- `web/app/workspace.tsx`: replacement/review-required guidance and disabled confirmation for known sample mismatches.
- `tests/browser/sample-downloads.spec.ts`: actual download filenames, wrong-type rejection, correct replacement, independent submission and reload.

No migrations, dependencies, provider configuration, consent bypasses or data resets were added. Unknown originals still require honest manual transcription; the change does not introduce general OCR.

## Verification

Environment: D:\DriveMatch, http://localhost:7180, DEMO/LOCAL_SIMULATOR, PHASE1/v1, eight unchanged migrations. Candidate source SHA-256 `bd72c6936bbf8c15280c734fda47a08dceec839a427489975a7a54b92b5fd069` matches the running API/worker/web. Full manifest and image/migration identities are in `test-results/sample-downloads-20261105/candidate-manifest.json`.

| Check | Actual result |
|---|---|
| `npm run typecheck` | PASS, exit 0 after the compiler required explicit undefined guards in preflight |
| `Start-DriveMatch.ps1 -Build -NoBrowser` | PASS, exit 0; updated five-service local application ready |
| `npm run test:structure` | ARCH01–ARCH04 PASS, exit 0 |
| Date regression in Chromium/WebKit | 4 PASS: fixture/manual date, blank/impossible-date rejection, persistence and original integrity |
| Download/recovery journey in Chromium/WebKit | 2 PASS, exit 0: desktop 1440×900 and narrow 390×844; browser-suggested names, original response-byte hashes, private/no-store access, anonymous 401, cross-tenant 404, wrong-type API/UI rejection, replacement, all reviews, separate sharing, three exact snapshot documents, two successful single-attempt deliveries and reopen |
| Existing user-provided sample URLs | 3 HTTP 200 responses, exact type/reference filenames; read-only verification |
| Diagnostics | 8 PASS, READY; actual scanner available/fresh |

The first browser run had four date passes and two test failures because the header assertion required quotation marks around a valid unquoted filename. Both valid forms are now accepted by the assertion; browser `suggestedFilename()` remains independently checked. No product code was changed to accommodate that assertion. The corrected two journeys passed in 59.0 seconds; no failures or skips remain in these six affected cases.

Commands:

```powershell
npm run typecheck
powershell -NoProfile -ExecutionPolicy Bypass -File Start-DriveMatch.ps1 -Build -NoBrowser
npm run test:structure
$env:PLAYWRIGHT_JSON_OUTPUT_FILE='test-results/sample-downloads-20261105/browser-results.json'
npx playwright test tests/browser/sample-downloads.spec.ts tests/browser/document-date.spec.ts --project=chromium --project=webkit --output=test-results/sample-downloads-20261105/browser-artifacts
# After correcting the header assertion:
npx playwright test tests/browser/sample-downloads.spec.ts --project=chromium --project=webkit --output=test-results/sample-downloads-20261105/browser-artifacts-rerun
node scripts/candidate-manifest.mjs
node scripts/local-operations.mjs diagnostics
```

Evidence folder: `test-results/sample-downloads-20261105/`. The initial JSON is preserved as `browser-results-header-assertion.json`; final recovery results are `browser-results.json`. Actual wrong-type/completed screenshots, diagnostics, manifest and structure checks are included. Desktop wrong-type and narrow completed screenshots were visually inspected. Tests used new synthetic leads; they did not approve or submit the user's lead. Full T01–T40, Firefox, physical devices and restore/load tests were not rerun for this fix.

## Resume DM-2026-000622

Refresh the app. Finance: save the same INR 850000 loan, INR 170000 down payment and 60 months; select Demo Bank B again. Documents: replace only the swapped token/application files using their correctly named downloads; review and confirm all three current files, including the existing booking form. Review: accept dealer and bank sharing separately, then explicitly submit. Correct filenames alone do not approve or submit a document.
