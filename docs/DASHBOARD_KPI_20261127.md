# Compact KPI strip — section 3 verification

27 November 2026 · `D:\DriveMatch` · http://localhost:7180/dashboard

The existing single, white, rounded strip already implements the requested four segments: Saved purchases, Leads created, Submitted and Withdrawn. It reuses the local inline-SVG icon component (folder, person-plus, send, circle-minus), each with the same 1.8 stroke weight. There are no nested interactive controls, helper paragraphs, fabricated trends or extra metrics.

This follow-up closes two details in `web/app/dashboard-cards.tsx`:

- Counts use the application's `en-IN` integer grouping convention, e.g. `2,210`, without changing the count definitions or data source.
- The strip has a labelled group, and each existing named link has its current count as an accessible description. React-generated IDs associate the text with the correct link.

The four existing destinations are retained: `/leads`, `/leads?status=LEAD_CREATED`, `/leads?status=SUBMITTED`, `/leads?status=WITHDRAWN`. Authorization and branch filtering remain server-owned. Existing keyboard focus, hover, icons, layout and responsive behavior are reused. No CSS, backend, asset, dependency, migration or seed change was needed for this follow-up.

## Measured current application

At the 1366×768 desktop viewport:

| Property | Actual measurement |
|---|---|
| Whole strip | 1072px wide × **106px high** |
| Four segments | **266.75px each**, equal widths; 104px content height |
| Dividers / corner radius | 1px / 16px |
| Icon tiles | **40px** |
| Count / label text | **30px / 13px** |
| Segment background | Opaque white |

[Measured dimensions, actual counts and link destinations](../test-results/dashboard-kpi-20261127/measured-strip.json). Tablet uses the existing 2×2 strip; narrow screens stack the same four links. Measurements and screenshots came from the running application, not a mockup.

## Checks actually executed

- `npm run typecheck`: PASS, exit 0. [Log](../test-results/dashboard-kpi-20261127/typecheck.log).
- `docker compose build web`: PASS, exit 0. [Log](../test-results/dashboard-kpi-20261127/build.log).
- `docker compose up -d --no-deps web`: PASS, exit 0; only web recreated. [Log](../test-results/dashboard-kpi-20261127/start-web.log).
- Existing Playwright checks: **18 PASS**, 0 failed/skipped/flaky, exit 0, 51.4s. Chromium and WebKit; ten DASHCTL01 responsive cases, two DASHCTL05 branch/permission cases and six existing four-KPI navigation cases. These check API-backed counts, keyboard action, accessible count descriptions, links/status filters, reload/back behavior and cross-tenant denial. [Results](../test-results/dashboard-kpi-20261127/browser-results.json).
- Three installed component/style/icon hashes match the checkout. [Verification](../test-results/dashboard-kpi-20261127/verification.json).
- `git diff --check`: PASS, exit 0.

```powershell
$env:PLAYWRIGHT_BROWSERS_PATH='D:\Caches\drivematch-playwright'
$env:DASHBOARD_EVIDENCE_DIR='test-results/dashboard-kpi-20261127/screenshots'
$env:PLAYWRIGHT_JSON_OUTPUT_NAME='test-results/dashboard-kpi-20261127/browser-results.json'
npx playwright test tests/browser/dashboard.spec.ts tests/browser/dashboard-controls.spec.ts --grep 'Dashboard totals|DASHCTL01|DASHCTL05' --project=chromium --project=webkit --output=test-results/dashboard-kpi-20261127/browser-artifacts
```

Existing count assertions in `tests/browser/dashboard.spec.ts`, `dashboard-controls.spec.ts` and `scenery.spec.ts` were adjusted to expect grouped integers. The KPI navigation test also verifies accessible descriptions. No new test framework or separate unit suite was added. The scenery suite was not rerun in this follow-up; its count assertion was updated for the same display contract.

Installed build: `Z8BCDV7bk_gMzl2AcGHNh`. Web image: `sha256:aea1aad362f2eff6aca572d2d8f301bd1dcf7d7ddb1a18d80c383baca7339176`. Local synthetic environment, existing Windows checkout, Node 24.18.0 / npm 11.16.0. No new business records, submissions or live-provider actions were required.

## Screenshots and limits

- [Actual compact strip](../test-results/dashboard-kpi-20261127/kpi-strip-desktop.png)
- [Full desktop](../test-results/dashboard-kpi-20261127/screenshots/chromium-dashboard-1920x1080.png)
- [Tablet portrait](../test-results/dashboard-kpi-20261127/screenshots/webkit-dashboard-768x1024.png)
- [Narrow layout](../test-results/dashboard-kpi-20261127/screenshots/chromium-dashboard-390x844.png)

No known blocker remains for section 3. No separate lint script is configured. Firefox, physical-device testing and full business/restore suites were not run for this formatting/accessibility refinement. Earlier broader test reports are historical evidence, not new passes.
