# Document date calendar — 5 November 2026

The S10 exact-version document review now uses a required native calendar/date input labelled **Document date**. Choose the date printed on the original; the browser submits the existing ISO day format automatically. Unknown extraction stays blank. Reviewed/extracted dates prefill without altering original OCR output. Server date validation is unchanged; its error now asks the user to choose a valid document date using the calendar.

## Use

Refresh http://localhost:7180, reopen the saved purchase, choose **Documents → Review exact version**, and use the calendar icon beside **Document date**. On a narrow screen choose **Review fields** first. Select the date shown on the document and confirm the review. Unsaved form entries need to be entered again after refreshing.

## Changes and evidence

- `web/app/workspace.tsx`: shared Field receives `type="date"`, an explicit label and calendar help.
- `api/src/modules/document/service.ts`: clearer invalid-date message; same exact calendar-day validation.
- `tests/browser/document-date.spec.ts`: two persisted document journeys, run in Chromium and WebKit.
- Dataset: PHASE1/v1, SC01; four newly created synthetic purchases. The user's DM-2026-000617 was not edited. Registered sample PDFs and a generated, unregistered manual-transcription PDF passed the real local scanner before review.
- Candidate source/runtime SHA-256: `919865c5d738270bee1433889e07d3a06ccfe38c872030aa1ea915f9fbe1e319`; API, worker and web source hashes match the checkout. Migrations 001–008; no migration changes. Full identifiers: `test-results/document-date-20261105/candidate-manifest.json`.

| Check | Expected and observed result | Status |
|---|---|---|
| DATE01, Chromium + WebKit, 1440×900 | Fixture date prefilled; clearing it prevents submission; selected date persists after review/reload | PASS |
| DATE02, Chromium + WebKit, 390×844 | Unknown date starts blank; manual date selection saves and reopens through Review fields | PASS |
| Included in each journey | Impossible date 2026-02-30 rejected by API with HTTP 400; machine extraction and original SHA-256 unchanged after review | PASS |
| Type checking | API and web TypeScript checks exit 0 | PASS |
| Runtime checks | All eight diagnostics pass; canonical URL ready; scanner definitions fresh | PASS |

Commands executed:

```powershell
npm run typecheck
powershell -NoProfile -ExecutionPolicy Bypass -File Start-DriveMatch.ps1 -Build -NoBrowser
$env:PLAYWRIGHT_JSON_OUTPUT_FILE='test-results/document-date-20261105/browser-results.json'
npx playwright test tests/browser/document-date.spec.ts --project=chromium --project=webkit --output=test-results/document-date-20261105/browser-artifacts
node scripts/candidate-manifest.mjs
powershell -NoProfile -ExecutionPolicy Bypass -File Diagnostics-DriveMatch.ps1
```

Browser result: **4 passed, 0 failed, 0 skipped; exit 0**, 35.7 seconds. Typecheck, candidate verification and diagnostics exited 0. The build/start command's final console exit was not retained; subsequent runtime/source identity and readiness checks confirmed the updated images running.

Browser JSON and four actual screenshots: `test-results/document-date-20261105/`. Chromium desktop/narrow screenshots were visually inspected; the date field, calendar icon and help fit both layouts. These checks fill the native date input and verify persistence; they do not certify a physical device's native calendar popup. Firefox, physical devices and the full T01–T40 suite were not rerun for this bounded fix. Earlier evidence remains historical.
