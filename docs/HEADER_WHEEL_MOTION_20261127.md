# Header SUV — rotating wheels

27 November 2026 · D:/DriveMatch · http://localhost:7180

The SUV now has two independently rotating alloy-rim layers, taken directly from the original local car photograph. The tyre/body silhouette and existing 10-second left-to-right path are preserved. Both wheels turn clockwise. Their rotation period adapts to the central region's width using the drawn tyre circumference and the car's travel distance; at the tested 1366px viewport it is approximately 1.252 seconds per turn.

No replacement photograph, generated animation, GIF, external service, dependency or animation library was needed. The original `web/public/scenery/header-family-suv.webp` is reused as a CSS background for both circular rim layers. No raster asset was changed. The layers remain inside the existing aria-hidden decorative group and cannot intercept interactions.

- Pause/Resume now controls the moving car and both rims together.
- Reduced motion removes all animation and hides the rim overlays, showing the original still photograph.
- Missing car artwork hides the complete vehicle, including its rim layers.
- At the existing narrow-screen breakpoint, the decorative car remains hidden.
- Header dimensions, branding, account controls, background themes and business workflows are unchanged.

## Files

- `web/app/header-journey.tsx`: separate rim layers, image-failure state and a cleaned-up ResizeObserver to set rolling speed.
- `web/app/scenery.css`: original-image wheel crops, clockwise rotation, shared pause and still-image reduced-motion treatment.
- `tests/browser/scenery.spec.ts`: measured rim rotation, rate relationship, paused stability, resume and reduced-motion/failure assertions using the existing Playwright framework.
- Documentation status/test notes. No migration, reseed or backend change.

## Executed checks

| Check | Result |
|---|---|
| `npm run typecheck` | PASS, exit 0; API + web. |
| `docker compose build web` | PASS, exit 0; production build and TypeScript. |
| `docker compose up -d --no-deps web` | PASS, exit 0; only web recreated. |
| Existing scenery browser suite excluding the persisted business journey | 14 PASS, 0 failed/skipped/flaky, exit 0; Chromium + WebKit; 33.2 seconds. |
| `git diff --check` | PASS, exit 0. |

```powershell
$env:PLAYWRIGHT_BROWSERS_PATH='D:\Caches\drivematch-playwright'
$env:SCENERY_EVIDENCE_DIR='test-results/rolling-wheels-20261127'
$env:PLAYWRIGHT_JSON_OUTPUT_NAME='test-results/rolling-wheels-20261127/browser-results.json'
npx playwright test tests/browser/scenery.spec.ts --project=chromium --project=webkit --grep-invert 'persisted customer-to-review smoke' --output=test-results/rolling-wheels-20261127/browser-artifacts
```

Checks cover 1366×768, 1920×1080, 1024×768, 768×1024 and 390×844; route backgrounds, lookup/error recovery, overflow and actual translation/rotation. The rotation matrices change while running, remain identical while paused, change again after Resume, and stop under reduced motion. Branding/account bounds remain stationary. Screenshots are supplementary, not proof of animation. No new applications or submissions are created by these selected cases. Broader business-flow tests, Firefox and physical devices were not rerun for this header-only change; no separate lint command is configured.

Evidence: [browser results](../test-results/rolling-wheels-20261127/browser-results.json), [Chromium measured motion](../test-results/rolling-wheels-20261127/chromium-motion.json), [WebKit measured motion](../test-results/rolling-wheels-20261127/webkit-motion.json), [actual header](../test-results/rolling-wheels-20261127/chromium-rolling-wheels-paused.png), [typecheck log](../test-results/rolling-wheels-20261127/typecheck.log), [build log](../test-results/rolling-wheels-build-20261127.log).

Installed Next.js build: `9CXr3RWrUF_WvVZ8xUtoW`. Web image: `sha256:db4381d138d1259dbe77ec3e2975300fbd831ec4b41209e70b6c2cf5d9a25f25`. No known blocker remains for the requested wheel motion. Refresh the local app to view it.
