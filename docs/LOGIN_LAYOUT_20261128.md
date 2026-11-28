# Login page design repair

28 November 2026 · Workspace `D:\DriveMatch` · URL http://localhost:7180 · Installed web build `e_Pw_pn627TBepnk3GIpY`

## Implemented

The signed-out page has its own full-width showroom composition, existing wordmark/brand colors and small SYNTHETIC DEMO badge. The exact three-line headline and supporting copy appear on the left. A 500px white login card appears on the right at the reference viewport, with visible Username/Password labels, outline icons, 54px inputs and primary action, concise account help and a reserved inline-error area. The compact Understand / Compare / Connect strip and demonstration note remain real HTML in normal layout flow. Tablet/mobile layouts stack without horizontal overflow or fixed-height clipping.

The new background has a silver family SUV and family consultation, white sedan and couple consultation, and blue hatchback/customer consultation. It has no baked-in form, labels, headline or UI. Artwork is decorative, cannot intercept input, loads locally, and has a pale-blue CSS fallback. The white fade protects the copy while keeping the three groups visible at 1672 × 941.

## Files and asset

| File | Change |
|---|---|
| `web/app/login-page.tsx` | Signed-out presentation, accessible native form fields and SVG icons; bounded in-flight submit guard |
| `web/app/login-layout.css` | Login-scoped desktop/tablet/mobile layout using existing navy/blue/teal/border tokens |
| `web/app/workspace.tsx` | Imports LoginPage and passes the existing sign-in/session/branch handler to it |
| `web/app/layout.tsx` | Imports the scoped stylesheet |
| `web/public/scenery/login-showroom.webp` | New local 1672 × 941 background, 147,130 bytes |
| `docs/login-artwork-prompt.txt` | Exact generation prompt |
| `tests/browser/login-layout.spec.ts` | Focused responsive, keyboard, session, error, duplicate-submit and missing-image checks |
| Existing browser tests | Mechanical `Demo username` → `Username` locator updates in 30 files; list in `test-results/login-layout-20261128/selector-files.json` |

Artwork used the built-in image-generation tool, then the existing Sharp package compressed it to WebP. The original generated PNG remains at `C:\Users\Jitendra\.codex\generated_images\01a0f5c7-9515-71b1-8537-516844cfb7ab\exec-1a2067a2-aeea-4217-9820-d190d98e6344.png`. No runtime image service, dependency or hotlink was introduced.

## Authentication and scope

The form still submits `username` and `password` to the existing `/api/v1/session/login`, then reads `/api/v1/session`. CSRF, session cookies, username semantics, account restrictions, branch selection, error wording, logout, and existing dashboard redirect remain in the existing implementation. The new component awaits this handler and blocks duplicate in-flight submissions. Required-input feedback, password masking, Enter submission and genuine session-expired messages remain supported. Autocomplete is now `username` and `current-password` rather than `off`. Credentials are never prefilled, logged or added to browser storage.

Source comparison confirms the shared Workspace content before and after the signed-out block is unchanged apart from its new import. Ten protected backend/Review/document files match the previous accepted manifest. No SQL migration, seed, reset, catalogue change, live integration or new authentication endpoint. Existing accounts and normal startup remain unchanged: `& D:\DriveMatch\Start-DriveMatch.ps1`.

## Executed verification

**32 browser checks PASS, 0 FAIL, 0 SKIPPED** on the final build:

- 24 focused cases across Chromium and WebKit: six viewport sizes; empty form and actual image response; keyboard order/focus/Enter; password masking/autocomplete; login/logout; existing-session routing; actual invalid-account response; required validation; pending duplicate protection; transport/server failure recovery; replay of the test's revoked session returning a genuine server rejection; usable missing artwork and short mobile viewport.
- Eight existing Chromium/WebKit regression cases: authorized branch choice/switch and actual session expiry, saved Resume/View routes and themes, signed-in root dashboard restoration at desktop/tablet widths. The branch test creates and removes its own temporary boundary-account branch assignment; saved purchases were not reset or edited.
- `npm.cmd run typecheck`, final production web build and `git diff --check`: PASS.
- Five installed source/asset SHA-256 checks and local health HTTP 200: PASS.

Supported account error rendering, delayed 503 responses and transport failures use explicit Playwright route fixtures. These are UI recovery checks, not a claim that real locked/disabled account policies were changed or newly exercised. Actual login, invalid-account rejection, expired/revoked sessions, branch membership and saved application reads use the local backend.

The initial development run found a test assertion counting Next.js's empty route-announcement alert. The assertion was scoped to the login card; the initial log/artifacts remain retained separately. Only the complete final accepted runs are counted above.

Commands:

```powershell
npm.cmd run typecheck
docker compose build web
docker compose up -d --no-deps web
$env:PLAYWRIGHT_BROWSERS_PATH='D:\Caches\drivematch-playwright'
node node_modules/@playwright/test/cli.js test tests/browser/login-layout.spec.ts --project=chromium --project=webkit
node node_modules/@playwright/test/cli.js test tests/browser/branches.spec.ts tests/browser/dashboard-controls.spec.ts --project=chromium --project=webkit --grep 'S01 authorized|DASHCTL04|DASHCTL06'
git diff --check
```

Reports and exact results: `test-results/login-layout-20261128/acceptance.json`, `regression.json`, `installed-source.json`, `typecheck.log`, `build-final.log` and `completion.json`.

## Screenshots and limits

Reference screenshot: `test-results/login-layout-20261128/screenshots/chromium-1672-941.png` at 1672 × 941, visual viewport scale 1. Card width 500px, bottom approximately 812px; the complete form, branding, three vehicle groups and lower journey strip are visible together. No CSS zoom or scale workaround. Also checked 1920 × 1080, 1366 × 768, 1024 × 768, 768 × 1024 and 390 × 844. A 390 × 480 check exercises shorter visible space, not a physical on-screen keyboard.

Tablet/mobile screenshots: `screenshots/chromium-768-1024.png` and `screenshots/chromium-390-844.png` under the same evidence directory. Equivalent WebKit and error/missing-artwork captures are included. Desktop, tablet and mobile captures were visually inspected.

The supplied attachment directory contained only the written design brief; no separate approved login mockup was supplied. The scene and layout therefore follow the written composition and existing showroom theme, with no claim of an exact pixel match. Firefox, physical devices/on-screen keyboards, assistive-technology sessions and browser-toolbar zoom were not run. No lint script is configured. No remaining functional blocker was found in the tested scope.
