# Responsive dashboard and CSS isolation — section 7

27 November 2026 · `D:\DriveMatch` · http://localhost:7180/dashboard

The existing responsive grids and shared shell already matched this section. A focused check found one remaining keyboard issue: on a portrait tablet, Tab could focus an action while part of it remained clipped by the horizontally scrolling table. The dashboard now scrolls its focused links/buttons into view, with space for the focus outline. No business behavior, backend, records, schema, seed, dependency, artwork, header or sidebar dimensions changed.

## Files changed this run

- `web/app/dashboard-recent-work.tsx`: scoped focus handler on the existing results region; `scrollIntoView` uses nearest horizontal/vertical alignment only for links/buttons.
- `web/app/dashboard.css`: 6px scroll margin for links/buttons inside dashboard results. No global selectors added.
- `tests/browser/dashboard-controls.spec.ts`: the existing responsive cases now reach actions using Tab, assert the complete action is within the table viewport, and verify refocusing the reference reveals it. No manual pre-scroll masks a clipping defect.
- This report, `docs/IMPLEMENTATION_STATUS.md` and `docs/TEST_RESULTS.md`: results, evidence and limitations.

## Measured layout

| Viewport | KPI columns | Toolbar columns | Advanced-filter columns | Dashboard padding |
|---|---:|---:|---:|---|
| 1366×768 | 4 | 3 | 5 | 24px |
| 1920×1080 | 4 | 3 | 5 | 24px |
| 1024×768 | 2 | 3 | 2 | 24px |
| 768×1024 | 2 | 3 | 2 | 24px |
| 390×844 | 1 | 1 | 1 | 18px vertical / 14px horizontal |

- Toolbar/filter gaps are 12px. Dashboard inputs/buttons retain 44px minimum targets. Results stay in normal flow with contained table scrolling and no page-wide horizontal overflow.
- The existing sidebar remains 214px on large desktops, 170px at 1024px, and becomes the existing horizontal navigation at the smaller tested sizes. Header/sidebar measurements match between Dashboard and Customer at each viewport.
- Customer's identifier field remains **48px high with 16px text**. No loaded dashboard-specific CSS selector matches the Customer page at any tested size. Styles use dashboard classes and do not recolor or shrink workflow forms.
- The home showroom and workflow consultation backgrounds remain route-specific. Existing components, fonts and SVG icons are used; no screenshot controls, fake records or new UI framework were introduced.
- Read-only measurements created no business records or outbound submissions.

[Five-size measurements and CSS match check](../test-results/dashboard-responsive-20261127/responsive-measurements.json) · [Narrow-screen focused action](../test-results/dashboard-responsive-20261127/action-reachable-390x844.png) · [Desktop](../test-results/dashboard-responsive-20261127/final-screenshots/chromium-dashboard-1920x1080.png) · [Portrait tablet](../test-results/dashboard-responsive-20261127/final-focus-screenshots/webkit-dashboard-768x1024.png).

## Build and tests actually run

- `npm run typecheck`: PASS, exit 0. [Log](../test-results/dashboard-responsive-20261127/typecheck.log).
- `docker compose build web`: PASS, exit 0. [Build log](../test-results/dashboard-responsive-20261127/build.log).
- `docker compose up -d --no-deps web`: PASS, exit 0. Only the web service was recreated; database, worker, scanner, API and saved data were preserved. [Install log](../test-results/dashboard-responsive-20261127/start-web.log).
- Installed build **`DqiPdKe2VDHiszQV3fF4m`**; five relevant installed source hashes match. [Verification](../test-results/dashboard-responsive-20261127/source-verification.json).
- **28 distinct browser cases PASS** on this product build after the test corrections below: 18 dashboard cases plus 10 responsive route/theme/customer checks across Chromium and WebKit. Includes five sizes, keyboard focus/actions, real row data, filters/pagination, stale-response/error recovery, branch access, Resume/View, direct route/reload/back navigation, customer lookup and scene preservation. [Consolidated cases with original run provenance](../test-results/dashboard-responsive-20261127/accepted-results.json).
- Supplemental read-only measurements PASS at all five sizes, exit 0. [Log](../test-results/dashboard-responsive-20261127/measurements-fixed.log).
- `git diff --check`: PASS, exit 0.

```powershell
npm run typecheck
docker compose build web
docker compose up -d --no-deps web
$env:PLAYWRIGHT_BROWSERS_PATH='D:\Caches\drivematch-playwright'
$env:DASHBOARD_EVIDENCE_DIR='test-results/dashboard-responsive-20261127/final-screenshots'
$env:SCENERY_EVIDENCE_DIR='test-results/dashboard-responsive-20261127/final-scenes'
$env:PLAYWRIGHT_JSON_OUTPUT_NAME='test-results/dashboard-responsive-20261127/final-browser-results.json'
npx playwright test tests/browser/dashboard-controls.spec.ts tests/browser/scenery.spec.ts --grep 'DASHCTL|responsive route/theme' --project=chromium --project=webkit --output=test-results/dashboard-responsive-20261127/final-browser-artifacts
node test-results/dashboard-responsive-20261127/measure-responsive.cjs
```

The first final-build suite had **24 PASS / 4 FAIL** (exit 1). All new forward-Tab action visibility assertions passed. The failures were extra test assumptions: an exact zero scroll offset despite the reference being fully visible at 8px, and a universal reverse-tab order that WebKit does not use. Those checks now verify focused reference visibility rather than browser-specific navigation/offsets. The six affected tablet/narrow cases were rerun: **6 PASS**, exit 0, 9.4s; two repeat prior passes, yielding 28 distinct passes rather than 30. No further product code change was needed.

```powershell
$env:DASHBOARD_EVIDENCE_DIR='test-results/dashboard-responsive-20261127/final-focus-screenshots'
$env:PLAYWRIGHT_JSON_OUTPUT_NAME='test-results/dashboard-responsive-20261127/focus-browser-results.json'
npx playwright test tests/browser/dashboard-controls.spec.ts --grep 'DASHCTL01.*(1024x768|768x1024|390x844)' --project=chromium --project=webkit --output=test-results/dashboard-responsive-20261127/focus-browser-artifacts
```

Initial measurement logs are retained, including the corrected input-selector error and the pre-fix clipped-action failure. Ten route/theme tests passed on the earlier build before the fix; they are historical and not added to the final 28-case count.

No migration, seed or manual setup is needed. No dedicated lint command is configured. Firefox, physical tablets/phones and the full business/restore suite were not run for this scoped change. There is no remaining known blocker for section 7; physical-device acceptance remains separate from viewport emulation.
