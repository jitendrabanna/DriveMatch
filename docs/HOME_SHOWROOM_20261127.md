# Dashboard vehicle showroom — follow-up completion

27 November 2026, Asia/Kolkata. Workspace `D:/DriveMatch`; installed at `http://localhost:7180` in DEMO / LOCAL_SIMULATOR mode.

## Change

Confirmed the existing home composition has three distinct vehicles in the upper-right: pearl-white sedan, silver family SUV and compact blue hatchback, with glass walls, daylight, restrained blue lighting and reflective pale flooring. Removed small manufacturer-like grille marks in the artwork; the current image is `web/public/scenery/home-vehicle-showroom-v2.webp` (1672×941, 87,612 bytes). The previous asset is retained. [Built-in image-tool provenance and exact prompts](VISUAL_ASSETS_20261127.md#home-background-follow-up-edit).

`web/app/scenery.css` changes only the home background asset URL. The existing left white fade, floor fade and decorative background layer remain. No hero, image card, content displacement or changes to card dimensions, borders, controls, database values or handlers. The `/dashboard` route uses this showroom; Leads/New/application routes continue using `workflow-consultation.webp`. KPI cards and Recent work remain opaque white.

`tests/browser/scenery.spec.ts` now expects the new asset and accepts an optional `SCENERY_EVIDENCE_DIR` so new evidence does not overwrite earlier reports. No dependency, migration, seed or backend change. Only the web container was rebuilt/recreated; data volumes and other services were preserved.

## Executed verification

| Check | Result |
|---|---|
| `docker compose build web` | PASS, exit 0; optimized production build and Next.js TypeScript validation. |
| `docker compose up -d --no-deps web` | PASS, exit 0. |
| Existing responsive route/theme and unavailable-artwork browser checks | 12 PASS, 0 failed/skipped; exit 0; Chromium and WebKit; 27.6 seconds. |
| New local image versus HTTP-served image SHA-256 | PASS, exit 0. |
| Health request | Ready, DEMO, LOCAL_SIMULATOR, schema 001–007. |
| Visual inspection | New image and actual 1920×1080 dashboard reviewed. Three distinct body types, no grille badges; white surfaces and left text readable. |

Browser command:

```powershell
$env:PLAYWRIGHT_BROWSERS_PATH='D:\Caches\drivematch-playwright'
$env:SCENERY_EVIDENCE_DIR='test-results/home-showroom-20261127'
$env:PLAYWRIGHT_JSON_OUTPUT_NAME='test-results/home-showroom-20261127/browser-results.json'
npx playwright test tests/browser/scenery.spec.ts --project=chromium --project=webkit --grep 'responsive route/theme|unavailable artwork' --output=test-results/home-showroom-20261127/browser-artifacts
```

Checks cover 1366×768, 1920×1080, 1024×768, 768×1024 and 390×844: server-backed dashboard total, visible controls, opaque card, no horizontal overflow, correct route backgrounds/navigation, reload/back, customer lookup and missing-artwork fallback. These checks do not save a new draft or submit an application. The earlier complete customer-to-review and finance suites were not rerun for this image-only change. Firefox and physical devices NOT_RUN. Exact visual matching to the unavailable approved mockup remains unverified.

## Build and evidence

- Next.js build: `s2718Zisa0l9QRFGzfjD_`.
- Web image: `sha256:ac8c2fca8a9568338765ebffa7529948155d186e39b94f64ba6542c7d7ea83cc`.
- Asset SHA-256: `f0ac9bfbe1ea8ca7405e5172de957ec711c148ae3ea97c904603ea7d391dc9c5`.
- [Build log](../test-results/home-showroom-20261127/web-build.log).
- [Browser results](../test-results/home-showroom-20261127/browser-results.json).
- [Installed asset/health verification](../test-results/home-showroom-20261127/asset-verification.json).
- [Desktop screenshot](../test-results/home-showroom-20261127/chromium-dashboard-1920x1080.png).
- [Tablet landscape](../test-results/home-showroom-20261127/chromium-dashboard-1024x768.png).
- [Tablet portrait](../test-results/home-showroom-20261127/webkit-dashboard-768x1024.png).

There is no known blocker for this background change. Existing startup procedure remains unchanged.
