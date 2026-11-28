# Base-address dashboard regression fixed

27 November 2026 · `D:\DriveMatch` · http://localhost:7180/

The user's screenshot exposed a route not covered by the original dashboard checks. After normal sign-in the application opened `/dashboard`, showing the compact controls. Reopening `/` with an existing authenticated session restored the session without changing the route. `/` then fell through to the legacy saved-work list, with plain Resume text and neither navigation item selected. The compact design had not been removed; the root route was displaying the wrong view.

## Changes

- `web/app/workspace.tsx`: an authenticated root visit now replaces the current route with `/dashboard`, preserving URL query parameters. While that navigation is pending, the saved-workspace loading state prevents a flash of the old list.
- `tests/browser/dashboard-controls.spec.ts`: new DASHCTL06 desktop/tablet cases cover signed-in root reopening, query-filter preservation, refresh, new-tab reopening, the compact table/blue Resume action, correct Resume/back navigation, preserved branch, no business writes, logout and signed-out API denial.
- Status/test documentation updated. No styling, artwork, business workflow, authentication policy, backend, database, migration or seed change. The explicit Leads page remains the existing Leads view; this fix makes the base application address open the intended Dashboard.

## Actual evidence

- Before fix: the new Chromium root test **failed as expected**, exit 1. Address remained `/?status=LEAD_CREATED`; it did not open `/dashboard`. [Original failure](../test-results/dashboard-root-20261127/before-results.json).
- `npm run typecheck`: **PASS**, exit 0. [Log](../test-results/dashboard-root-20261127/typecheck.log).
- `docker compose build web`: **PASS**, exit 0. [Log](../test-results/dashboard-root-20261127/build.log).
- `docker compose up -d --no-deps web`: **PASS**, exit 0; only web recreated. [Log](../test-results/dashboard-root-20261127/start-web.log).
- After fix: **14 browser tests PASS**, 0 failures/skips/flaky, exit 0, 66.7s. Chromium/WebKit: four new root checks, four existing permission/Resume/View cases and six KPI-navigation cases. [Results](../test-results/dashboard-root-20261127/after-results.json).
- Installed build **`j_rnukqWLINsPLR73sKZF`**; three relevant source hashes match. [Verification](../test-results/dashboard-root-20261127/source-verification.json).
- `git diff --check`: **PASS**, exit 0.

```powershell
npm run typecheck
docker compose build web
docker compose up -d --no-deps web
$env:PLAYWRIGHT_BROWSERS_PATH='D:\Caches\drivematch-playwright'
$env:DASHBOARD_EVIDENCE_DIR='test-results/dashboard-root-20261127/after'
$env:PLAYWRIGHT_JSON_OUTPUT_NAME='test-results/dashboard-root-20261127/after-results.json'
npx playwright test tests/browser/dashboard-controls.spec.ts tests/browser/dashboard.spec.ts --grep 'DASHCTL06|DASHCTL04|DASHCTL05|Dashboard totals' --project=chromium --project=webkit --output=test-results/dashboard-root-20261127/after-artifacts
```

[Restored desktop dashboard](../test-results/dashboard-root-20261127/after/chromium-root-restored-1366x768.png) · [Restored tablet dashboard](../test-results/dashboard-root-20261127/after/webkit-root-restored-768x1024.png).

Open the base address or refresh an already-open tab to load this build. No reset, new credentials or migration is required. No further workflow tests, physical-device tests or Firefox tests were run for this routing-only fix. Earlier reports/build results remain historical.
