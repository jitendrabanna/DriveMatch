# Advanced filter band — section 5

27 November 2026 · `D:\DriveMatch` · http://localhost:7180/dashboard

The current application already implements this section. This run verified the installed frontend and API, exercised the existing tests and added focused read-only date evidence. No application code, database, migrations, seeds, dependencies or existing automated tests were changed.

## Confirmed behavior

- The compact band below Search/Status/Filters is pale blue (`#F0F6FF`). Desktop order is Bank, Vehicle, Created from (IST), Created through (IST), Clear filters. The existing responsive grid wraps on smaller screens.
- Bank/Vehicle retain All banks/All vehicles and the existing backend master identifiers. Native date inputs remain separate, with browser date-format guidance and explicit IST labels.
- Filters apply automatically. Each filter change resets pagination. Collapsing the band retains active values and filtering. The existing request sequence rejects late successful and failed responses.
- Clear resets search, status, bank, vehicle, both dates and pagination to page 1. It removes the status URL filter through the existing path, stays on Dashboard, and preserves the authenticated salesperson and authorized branch.
- No business writes occurred during the filter/date checks. Login/logout still use their normal session operations.

## Date semantics retained

The API filters application **creation time**, `finance_applications.created_at`. From is inclusive at `00:00:00+05:30`; Through includes its whole IST calendar day by using an exclusive boundary at the next midnight. Browser timezone does not alter these boundaries. The results table's existing Date/time column continues to show the last update time; this does not change the creation-date filter.

Existing policy allows a start-only or end-only range. Malformed/partial date strings return HTTP 400. A reversed complete range returns HTTP 200 with no rows; there was no dedicated reversed-range error to preserve. No new range policy was introduced. The native inputs have no additional min/max restrictions.

## Actual verification

| Check | Result |
|---|---|
| DASHCTL02: real individual/combined filters, dates, collapse, pagination, Clear | PASS in Chromium and WebKit |
| DASHCTL03: pending/error/retry and stale success/failure responses | PASS in Chromium and WebKit |
| DASHCTL05: signed-out/cross-tenant access restrictions | PASS in Chromium and WebKit |
| Partial From/Through and malformed date | 3 PASS, HTTP 400 |
| Same IST day inclusion, next-day From exclusion, previous-day Through exclusion | 3 PASS |
| Reversed range preserves empty-result behavior | 1 PASS, HTTP 200/zero rows |
| Date changes reset pagination with browser timezone America/Los_Angeles | 1 PASS |
| Clear resets page/filters and preserves context/counts; zero business writes | 1 PASS |

Existing Playwright suite: **6 passed**, 0 failed/skipped/flaky, exit 0, 18.4 seconds. Supplemental Node/Playwright verification: **9 passed**, exit 0. [Browser results](../test-results/dashboard-filters-20261127/browser-results.json), [date checks and measured field order](../test-results/dashboard-filters-20261127/date-and-clear-checks.json), [actual band screenshot](../test-results/dashboard-filters-20261127/advanced-filter-band.png).

Executed from the repository root:

```powershell
$env:PLAYWRIGHT_BROWSERS_PATH='D:\Caches\drivematch-playwright'
$env:DASHBOARD_EVIDENCE_DIR='test-results/dashboard-filters-20261127'
$env:PLAYWRIGHT_JSON_OUTPUT_NAME='test-results/dashboard-filters-20261127/browser-results.json'
npx playwright test tests/browser/dashboard-controls.spec.ts --grep 'DASHCTL02|DASHCTL03|DASHCTL05' --project=chromium --project=webkit --output=test-results/dashboard-filters-20261127/browser-artifacts
node test-results/dashboard-filters-20261127/check-dates.cjs
git diff --check
```

The supplemental script's first sandboxed invocation could not reach localhost (`ERR_NETWORK_ACCESS_DENIED`, exit 1). The rerun with local network access completed all nine assertions (exit 0). Both logs are retained as `date-check.log` and `date-check-localhost.log`; this was an environment restriction, not an application assertion failure.

The three relevant installed frontend source hashes and API search source hash match this checkout. Web build remains **`Z8BCDV7bk_gMzl2AcGHNh`**. [Hash/build verification](../test-results/dashboard-filters-20261127/verification.json). No rebuild/restart/migration/seed command is required. `git diff --check` passed, exit 0. Type/build checks were not repeated for this evidence-only run; earlier results remain historical. Firefox, physical devices and full business/restore suites were not rerun.
