# Compact results table — section 6

27 November 2026 · `D:\DriveMatch` · http://localhost:7180/dashboard

The requested five-column table is already implemented in the current dashboard. This run inspected and verified it without changing application code, styles, test sources, data, migrations, seeds or dependencies. Only this report, status/test entries and dated verification artifacts were added.

## Verified presentation and behavior

| Column | Current behavior |
|---|---|
| Reference | Actual saved DM or draft reference; semibold navy link to that application's ID. No reference generation or rewriting. |
| Customer | Saved name above the existing masked contact and existing scenario secondary text. The pre-repair list already displayed scenario codes; none were newly introduced or restored in this run. No full identifier or profile image is added. |
| Status | Current API status converted to its existing readable label. Compact blue/light-blue rounded badge, including Lead created; other status labels stay distinct. |
| Date/time (IST) | Existing `updated_at` field formatted in Asia/Kolkata. Neutral heading retained; no switch to creation time or browser timezone. |
| Action | Solid brand-blue button, white text and arrow. Existing Submitted/Withdrawn records show View; editable statuses retain Resume. Backend and destination-page authorization/edit restrictions remain unchanged. |

The semantic table has a caption, `thead`/`tbody`, and five `th scope="col"` headers. Rows are not clickable containers: selecting customer text does not navigate; the reference link and explicit action do. Pale-blue headers, thin separators, subtle hover and visible keyboard focus remain intact. Existing sorting by latest update, pagination and loading behavior are unchanged. Loading, retryable errors and successful empty results are distinct states inside the table region.

The existing narrow layout permits horizontal scrolling **within the table region**, without horizontal page overflow. Dates wrap compactly when needed. No bulk/export controls or fabricated rows were added.

## Measurements and evidence

Measured in Chromium at 1366×768 against ten actual saved rows:

- Row height: **66.5–67px**, within the requested desktop guidance.
- Reference text: 14px, weight 650, navy; action text: 13px, white on existing brand blue `#2258D5`.
- Headers: pale blue `#EDF5FF`; badges: `#E8F0FF` / `#1749BE`.
- Single-result table region: **109.6px including header**, `min-height: 0px`; no large empty body.
- Action reached by Tab: solid 3px focus outline; reference link opens the exact saved application.
- Ten row names, masked contacts, references/routes, timestamps, status labels and permitted action labels matched API data. Zero business writes during the measurement checks.

[Measured values](../test-results/dashboard-results-20261127/table-measurements.json) · [Single-result screenshot](../test-results/dashboard-results-20261127/single-result-table.png) · [Desktop controls](../test-results/dashboard-results-20261127/screenshots/chromium-controls-1920x1080.png) · [Portrait tablet](../test-results/dashboard-results-20261127/screenshots/webkit-controls-768x1024.png).

## Commands and actual results

```powershell
npm run typecheck
$env:PLAYWRIGHT_BROWSERS_PATH='D:\Caches\drivematch-playwright'
$env:DASHBOARD_EVIDENCE_DIR='test-results/dashboard-results-20261127/screenshots'
$env:PLAYWRIGHT_JSON_OUTPUT_NAME='test-results/dashboard-results-20261127/browser-results.json'
npx playwright test tests/browser/dashboard-controls.spec.ts --project=chromium --project=webkit --output=test-results/dashboard-results-20261127/browser-artifacts
node test-results/dashboard-results-20261127/measure-table.cjs
git diff --check
```

- API/web typecheck: **PASS**, exit 0. [Log](../test-results/dashboard-results-20261127/typecheck.log).
- Existing DASHCTL01–05: **18 PASS**, 0 failed/skipped/flaky, exit 0, 38.6 seconds. Includes Chromium/WebKit at 1366×768, 1920×1080, 1024×768, 768×1024 and 390×844; live row data, filters/pagination, loading/error/retry, late success/failure responses, signed-out/cross-tenant denial, Resume/View, refresh and correct saved routes. [Results](../test-results/dashboard-results-20261127/browser-results.json).
- Read-only measurement/link verification: **PASS**, exit 0. [Log](../test-results/dashboard-results-20261127/table-measurements-keyboard.log). The initial measurement script used programmatic focus after pointer interaction and incorrectly expected the keyboard-only focus outline. That assertion failed; the script was corrected to use actual Tab navigation and passed. Initial log/error retained; no product change was needed.
- Four relevant installed source hashes match the checkout. Build remains **`Z8BCDV7bk_gMzl2AcGHNh`**. [Verification](../test-results/dashboard-results-20261127/verification.json).
- `git diff --check`: **PASS**, exit 0.

No rebuild/restart or setup command is required for this evidence-only run. No separate lint command is configured. Firefox, named physical devices, the complete business-mutation/restore suites and a new production build were not run for this section. Existing historical reports are preserved.
