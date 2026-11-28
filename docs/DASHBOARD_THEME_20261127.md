# Dashboard blue-theme alignment — supplied references

27 November 2026 · `D:\DriveMatch` · http://localhost:7180/dashboard

Follow-up to the dashboard controls repair, now reviewed against the supplied showroom and controls reference images. Image 1 guides the surrounding blue showroom theme; Image 2 guides the controls structure. Screenshot names, counts, references and dates were not copied into application data. Earlier reports stating the references were unavailable describe the earlier run.

## Changes

- Kept the existing brand blue `--blue: #2258d5` instead of replacing it with a fallback sample color.
- Submitted's icon now uses that same brand token. Saved/Submitted icons use soft blue; Leads created uses existing teal on pale cyan; Withdrawn uses muted slate. No purple/violet/pink KPI treatment is used.
- Filters outline/text, Clear filters text and keyboard-focus outlines now use the shared brand blue. The sidebar's selected item references the same token rather than duplicating its hex value.
- Search placeholder uses the existing muted text token at full opacity for readability.
- Consolidated dashboard-only white/pale-blue/cyan/slate surface values. KPI segments, Recent work and results remain opaque white; the filter band and table header remain pale blue. Navy headings/counts and existing semantic error/warning/success colors are preserved.
- Kept artwork, sizing, compact strip/table structure, routes, dynamic data and business behavior unchanged. No asset, dependency, migration, seed or backend change.

Runtime files changed: `web/app/dashboard.css` and the active-sidebar color declaration in `web/app/scenery.css`. Existing tests were reused unchanged.

## Executed verification

| Check | Result |
|---|---|
| `npm run typecheck` | PASS, exit 0; API and web. [Log](../test-results/dashboard-theme-20261127/typecheck.log). |
| `docker compose build web` | PASS, exit 0; production build. [Log](../test-results/dashboard-theme-20261127/build.log). |
| `docker compose up -d --no-deps web` | PASS, exit 0; only web recreated. [Log](../test-results/dashboard-theme-20261127/start-web.log). |
| Existing dashboard checks + actual header-motion check | 20 PASS, 0 failed/skipped/flaky, exit 0; Chromium and WebKit, 48.4s. [Results](../test-results/dashboard-theme-20261127/browser-results.json). |
| Installed stylesheet hash comparison | Both match. [Verification](../test-results/dashboard-theme-20261127/verification.json). |
| `git diff --check` | PASS, exit 0. |

```powershell
$env:PLAYWRIGHT_BROWSERS_PATH='D:\Caches\drivematch-playwright'
$env:DASHBOARD_EVIDENCE_DIR='test-results/dashboard-theme-20261127'
$env:SCENERY_EVIDENCE_DIR='test-results/dashboard-theme-20261127/motion'
$env:PLAYWRIGHT_JSON_OUTPUT_NAME='test-results/dashboard-theme-20261127/browser-results.json'
npx playwright test tests/browser/dashboard-controls.spec.ts tests/browser/scenery.spec.ts --grep 'DASHCTL|actual movement' --project=chromium --project=webkit --output=test-results/dashboard-theme-20261127/browser-artifacts
```

DASHCTL01 covers 1366×768, 1920×1080, 1024×768, 768×1024 and 390×844 in both engines. DASHCTL02–05 cover actual filters/IST dates/pagination, stale responses/error recovery, Resume/View and cross-tenant denial. The motion case measures translation and wheel rotation, Pause/Resume and reduced-motion still behavior. Existing synthetic records were used; no new customer, draft, lead or outbound submission was created by these checks.

Computed Chromium styles confirm matching brand color across the header branding, selected sidebar, primary row action and Filters control. Sampled contrast ratios: navy on white **14.21:1**, white action text on blue **6.13:1**, placeholder text on white **5.78:1**, blue focus outline on white **6.13:1**. These are measurements for the sampled colors, not a complete accessibility certification. [Computed colors and ratios](../test-results/dashboard-theme-20261127/computed-theme.json).

Environment: existing Windows checkout, Node 24.18.0 / npm 11.16.0, local synthetic Compose project `drivematch`. Installed Next.js build `sQfrd-KZQ_gFEbgz-WlDE`; web image `sha256:9b633a7d9b088e6fe34507d8c1ad92dfbfc9fb3f3b62a3fc289852382f450c58`. [Build/source identifiers](../test-results/dashboard-theme-20261127/installed-source.json).

## Actual application screenshots

- [Desktop full dashboard](../test-results/dashboard-theme-20261127/chromium-dashboard-1920x1080.png)
- [Desktop controls close-up](../test-results/dashboard-theme-20261127/chromium-controls-1920x1080.png)
- [Tablet portrait in WebKit](../test-results/dashboard-theme-20261127/webkit-dashboard-768x1024.png)
- [Tablet landscape](../test-results/dashboard-theme-20261127/chromium-dashboard-1024x768.png)
- [Narrow screen](../test-results/dashboard-theme-20261127/chromium-dashboard-390x844.png)

No unresolved blocker for this color-alignment change. No separate lint command is configured. Firefox and physical devices were not tested; business/API mutation and restoration suites were not rerun for a CSS-only refinement. Existing broader reports remain historical evidence. No production deployment or live provider access was enabled.
