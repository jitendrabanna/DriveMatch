# Recent work header and toolbar — section 4

27 November 2026 · `D:\DriveMatch` · http://localhost:7180/dashboard

The requested implementation was already present. This run inspected the component, shared filter/query state and backend search, then verified the running application. No application code, styles, test code, data, migrations or dependencies were changed. Documentation and new dated evidence are the only additions.

## Confirmed behavior

- One opaque white Recent work panel sits directly beneath the KPI strip, at the same width.
- The short supporting text accurately states reference/customer-name matching and exact contact matching.
- Toolbar order is Search, Status, Filters. Search has an accessible label, a local magnifier icon and the exact placeholder `Reference, customer or contact`.
- Existing automatic filtering remains immediate; there was no debounce timer in this path, and none was added. Query handling, matching, server authorization and request sequencing are unchanged. No mandatory Search/Apply action is present.
- Status includes All statuses plus Draft, Verified, Profile ready, Quoted, Lead created, Submitted and Withdrawn. The current selection and existing status URL behavior are preserved.
- Filters is a native button with funnel/chevron icons, `aria-expanded` and `aria-controls`. The band starts expanded. Click/keyboard toggling changes visibility without clearing fields or stopping filtering. The count reflects the selected advanced filters.

## Actual desktop measurements

Measured in Chromium at 1366×768:

| Element | Width | Height |
|---|---:|---:|
| KPI strip | 1072px | 106px |
| Recent work panel | 1072px | Content-driven |
| Search | 692.92px | **44px** |
| Status | 190px | **44px** |
| Filters | 115.08px | **44px** |

All three controls share the same top coordinate. Panel and strip share the same left coordinate, separated by 24px. [Measurements and complete observed status list](../test-results/dashboard-toolbar-20261127/measured-toolbar.json).

## Executed checks

- `npm run typecheck`: PASS, exit 0. [Log](../test-results/dashboard-toolbar-20261127/typecheck.log).
- Existing Playwright DASHCTL01–03 checks: **14 PASS**, 0 failed/skipped/flaky, exit 0, 27.8s. Chromium/WebKit at 1366×768, 1920×1080, 1024×768, 768×1024 and 390×844; automatic filtering, status/reload, advanced filter collapse/persistence, keyboard controls, empty/loading/error/retry behavior, old success/failure responses, pagination and zero business writes checked. [Results](../test-results/dashboard-toolbar-20261127/browser-results.json).
- Component/style/workspace hashes match the running web container. Build remains **`Z8BCDV7bk_gMzl2AcGHNh`**. [Verification](../test-results/dashboard-toolbar-20261127/verification.json).
- `git diff --check`: PASS, exit 0.

```powershell
$env:PLAYWRIGHT_BROWSERS_PATH='D:\Caches\drivematch-playwright'
$env:DASHBOARD_EVIDENCE_DIR='test-results/dashboard-toolbar-20261127/screenshots'
$env:PLAYWRIGHT_JSON_OUTPUT_NAME='test-results/dashboard-toolbar-20261127/browser-results.json'
npx playwright test tests/browser/dashboard-controls.spec.ts --grep 'DASHCTL01|DASHCTL02|DASHCTL03' --project=chromium --project=webkit --output=test-results/dashboard-toolbar-20261127/browser-artifacts
```

[Actual toolbar close-up](../test-results/dashboard-toolbar-20261127/recent-work-toolbar.png) · [Full desktop](../test-results/dashboard-toolbar-20261127/screenshots/chromium-dashboard-1920x1080.png) · [Tablet](../test-results/dashboard-toolbar-20261127/screenshots/webkit-dashboard-768x1024.png).

No rebuild/restart was necessary: installed source matches the unchanged accepted candidate. No separate lint command is configured. Firefox, physical devices and full business/restore suites were not rerun. The previous build results are historical evidence, not newly executed build checks. No remaining gap was found for section 4.
