# Consistent Resume and View actions

27 November 2026 · `D:\DriveMatch` · http://localhost:7180

The earlier root-route repair made the base address open Dashboard. It did not style the explicit Leads page. Leads still rendered Resume/View as plain text inside its clickable purchase rows. This repair applies the dashboard action appearance there too.

## Changes

- `web/app/workspace.tsx`: Leads Resume/View now use the shared blue, white-text, rounded action treatment and existing SVG arrow. The existing row remains the single native button, preserving mouse/keyboard activation and application routing without nested interactive elements.
- `web/app/globals.css`: shared `.record-action` sizing, icon size, hover and visible keyboard-focus treatment. Reuses the existing `.button` and `--blue` styles used by primary workflow actions.
- `web/app/dashboard-recent-work.tsx` and `web/app/dashboard.css`: Dashboard actions use the same shared rule instead of a dashboard-only size rule; their appearance and behavior remain the reference.
- `tests/browser/dashboard-controls.spec.ts`: ACTION01 checks Leads versus Dashboard computed styles, Resume/View status mapping, hover/focus, pointer/keyboard navigation, back/refresh, branch/theme, no page overflow, and zero business writes.

Customer, Vehicle, Finance, Documents, Review, API, permissions, records and delivery behavior were not changed. Secondary/navigation controls keep their existing distinction from primary actions. No migration, seed, reset, dependency or artwork change is required.

## Executed checks

| Check | Result |
|---|---|
| `npm run typecheck` (API and web) | PASS, exit 0 |
| `docker compose build web` | PASS, exit 0 |
| `docker compose up -d --no-deps web` | PASS, exit 0; only web replaced |
| ACTION01 + existing DASHCTL04 and DASHCTL06 | 14 PASS, 0 failed/skipped/flaky, exit 0; 55.3 seconds |
| Installed source hashes | All four changed runtime files match local source |
| `git diff --check` | PASS, exit 0 |

Browser checks ran in Chromium and WebKit. Leads was exercised at 1366×768, 1024×768, 768×1024 and 390×844. Existing Dashboard Resume/View and authenticated-root reopening checks also passed. These are browser viewport checks, not physical-device tests. Firefox and the full financial/submission/restore suites were not run for this styling-only change. No lint script is configured.

Installed build: `4tTccW8HPBPH2EqPx0p50`.

```powershell
$env:PLAYWRIGHT_BROWSERS_PATH='D:\Caches\drivematch-playwright'
$env:DASHBOARD_EVIDENCE_DIR='test-results/action-style-20261127/screenshots'
$env:PLAYWRIGHT_JSON_OUTPUT_NAME='test-results/action-style-20261127/results.json'
npx playwright test tests/browser/dashboard-controls.spec.ts --grep 'ACTION01|DASHCTL04|DASHCTL06' --project=chromium --project=webkit --output=test-results/action-style-20261127/artifacts
```

[Browser results](../test-results/action-style-20261127/results.json) · [Type check](../test-results/action-style-20261127/typecheck.log) · [Build](../test-results/action-style-20261127/build.log) · [Installed source verification](../test-results/action-style-20261127/source-verification.json).

[Desktop Leads / Resume](../test-results/action-style-20261127/screenshots/chromium-leads-resume-1366x768.png) · [Tablet Leads / View](../test-results/action-style-20261127/screenshots/webkit-leads-view-768x1024.png) · [Narrow Leads](../test-results/action-style-20261127/screenshots/chromium-leads-resume-390x844.png). Focus outlines in these captures demonstrate keyboard access.

Refresh an already-open tab to load the installed frontend. No unresolved blocker was found in the action-style checks.
