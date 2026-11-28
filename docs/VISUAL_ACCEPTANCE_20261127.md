# Four visual changes — final acceptance and handover

**Subsequent requested enhancement:** [rotating header wheels](HEADER_WHEEL_MOTION_20261127.md) records the latest installed build and measured wheel-motion checks. The four-design acceptance evidence below remains historical for its identified build.

27 November 2026 · Asia/Kolkata · Workspace `D:/DriveMatch` · Local demo: **http://localhost:7180**.

The four visual changes are implemented together and running. Focused local checks pass. Existing business workflows remain unchanged. Exact matching to the unavailable approved mockup images and the specified relative 30–35% size reduction remain unverified; no production, partner or physical-device acceptance is claimed.

## Delivered changes and files

| Change | Implementation and affected runtime files |
|---|---|
| Moving blue header SUV | `web/app/header-journey.tsx`, `web/app/scenery.css`, shell insertion in `web/app/workspace.tsx`. Transparent still WebP translated left-to-right over a separate pale skyline. 10-second loop, clipped central area, fade at edges, Pause/Resume, stationary reduced-motion treatment. Hidden at 1200px and below to protect account controls. Branding/account controls retain their positions. |
| Light-blue sidebar | `web/app/scenery.css`, shell classes/decorative region in `web/app/workspace.tsx`. Ice-blue gradient, static road/city below existing text, navy labels, teal accents, royal-blue active item and blue-grey edge. Existing widths/responsive navigation retained. |
| Dashboard showroom | Home theme in `web/app/scenery.css`: pearl-white sedan, silver SUV, blue hatchback; grille badges removed. Existing white cards/controls and normal content flow retained. |
| Workflow consultation | Separate workflow theme in `web/app/scenery.css`: two distant round tables, five-person family group and three-person couple group, one tablet per salesperson. Static fictional background, independent of the selected customer. |

`web/app/layout.tsx` imports the new stylesheet. No changes to backend services, database schema, migrations, seeds, consent/integration mode, calculations, permissions, reference allocation or recipient payloads. No reset/reseed. Existing UI business copy was preserved. The only application container recreated was DriveMatch's web service; other projects were not operated on. Changes remain uncommitted.

The existing `web/app/[[...path]]/page.tsx` renders the shared Workspace. Theme selection reuses `usePathname()` and the existing application context: `/dashboard` uses home; `/leads`, `/new` and `/applications/<id>` use workflow. Existing stages remain `?step=0..4`. Selection does not depend on headings or customer data. Login/branch-login keep their existing design. No new routes/admin UI were added.

## Local assets

All final assets are in `web/public/scenery/`; no remote image hotlinks or runtime generation service is used.

| Active filename | Format / source dimensions | Size |
|---|---|---:|
| `header-family-suv.webp` | Static alpha WebP, 570×194; drawn at 190×62 CSS pixels | 33,246 B |
| `header-skyline.svg` | Native SVG, 900×88 viewBox | 830 B |
| `sidebar-road-city.webp` | WebP, 428×642 | 13,588 B |
| `home-vehicle-showroom-v2.webp` | WebP, 1672×941 | 87,612 B |
| `workflow-consultation.webp` | WebP, 1672×941 | 72,714 B |

Total active assets: **207,990 bytes**, including SVG. The earlier home image and generated originals remain separate. [Asset provenance, built-in image-tool mode and exact prompts](VISUAL_ASSETS_20261127.md). These are clean decorative images, not mockup screenshots. Dynamic controls, records, counts and dates remain real application UI.

The CSS animation uses the same still image for reduced motion, so there are no GIF frames to stop. Decorative image groups are aria-hidden/empty-alt; CSS backgrounds are outside normal flow, behind content and pointer-transparent. Fixed regions reserve space; pale solid/gradient backgrounds remain if images are slow or unavailable. Sources retain their aspect ratios. Long pages fade to the existing pale background.

## Acceptance checks

| # | Actual verification | Outcome |
|---|---|---|
| 1 | In both engines, measured header movement exceeds 15px; Pause stops movement, Resume restarts it; branding/account rectangles remain unchanged. Central region stays between badge and account controls. | PASS |
| 2 | Reduced motion removes the animation and shows a stationary image. Blocked artwork still permits navigation/lookup. Separate delayed-load check confirms unchanged UI rectangles before/after image arrival. | PASS |
| 3 | Static road/city, pale gradient, navy/white active-state contrast, preserved sidebar widths/text and route-based Dashboard/Leads selection checked. | PASS against written Option 1; exact mockup comparison UNVERIFIED |
| 4 | Home uses the three-vehicle image; Leads/New and all five application stages use the consultation image. | PASS |
| 5 | Source image and rendered views visually checked: two round tables, five + three people, family/couple composition, one tablet per group, distant upper-right placement. | PASS against written composition; precise relative size reduction UNVERIFIED |
| 6 | Existing white cards/stepper/forms, visible live controls, keyboard focus and actual invalid-identifier error/recovery checked; no horizontal overflow. | PASS for focused checks; not a full WCAG audit |
| 7 | Separate clean artwork inspected; dashboard total compared with the running API; records/prices/references remain server-backed. | PASS |
| 8 | Direct application-stage navigation, reload, dashboard/back navigation, exact reference/documents and saved Review state checked. | PASS |
| 9 | Chromium and WebKit at 1366×768, 1920×1080, 1024×768, 768×1024 and 390×844. | PASS for browser viewports; physical devices NOT_RUN |
| 10 | Existing Asha demo profile → vehicle save → automatic comparison → explicit bank/lead selection → three sample uploads/safety/review → enabled Review submit; refresh retains it. No final submit is sent. | PASS, both engines |

## Final executed checks

| Command/check | Final result | Evidence |
|---|---|---|
| `npm run typecheck` | PASS, exit 0; API + web | [typecheck.log](../test-results/visual-acceptance-20261127/typecheck.log) |
| `docker compose build web` | PASS, exit 0; optimized Next.js production build and its TypeScript validation | [web-build.log](../test-results/visual-acceptance-20261127/web-build.log) |
| `docker compose up -d --no-deps web` | PASS, exit 0; installed tested build | [runtime files](../test-results/visual-acceptance-20261127/runtime-files.json) |
| Existing selected unit tests, command below | **26 PASS**, 0 failed/skipped, exit 0 | [unit.log](../test-results/visual-acceptance-20261127/unit.log) |
| `npm run test:structure` | **ARCH01–04 PASS**, exit 0; includes running OpenAPI contract | [structure results](../test-results/visual-acceptance-20261127/structure-results.json) |
| Existing Playwright scenery suite | **16 PASS**, 0 failed/skipped/flaky, exit 0, 79.3 seconds | [browser results](../test-results/visual-acceptance-20261127/browser-results.json) |
| Nine runtime source/asset SHA-256 comparisons | PASS: installed container matches current files | [runtime-files.json](../test-results/visual-acceptance-20261127/runtime-files.json) |
| `git diff --check` | PASS, exit 0 | Final worktree check |
| Lint | NOT_RUN: no separate lint script/configured lint command in this repository; no new framework installed | `package.json` |

```powershell
# Run from D:\DriveMatch
npx tsx --test tests/unit.test.ts tests/customer-identifier.test.ts tests/customer-lookup-match.test.ts tests/vehicle-options.test.ts tests/finance-inputs.test.ts tests/review-authorization.test.ts tests/review-readiness.test.ts tests/delivery-status.test.ts
$env:PLAYWRIGHT_BROWSERS_PATH='D:\Caches\drivematch-playwright'
$env:SCENERY_EVIDENCE_DIR='test-results/visual-acceptance-20261127'
$env:PLAYWRIGHT_JSON_OUTPUT_NAME='test-results/visual-acceptance-20261127/browser-results.json'
npx playwright test tests/browser/scenery.spec.ts --project=chromium --project=webkit --output=test-results/visual-acceptance-20261127/browser-artifacts
```

No new test framework or dependency was introduced. `tests/browser/scenery.spec.ts` uses the existing Playwright configuration and now includes visible invalid-input/focus recovery assertions. Earlier six delayed-load/focus/scroll checks and eight sidebar checks are supplementary same-source evidence, not included again in the final 16-test count: [shared-artwork evidence](../test-results/shared-artwork-20261127/results.json), [sidebar evidence](../test-results/sidebar-option1-20261127/results.json). Historical reports remain intact.

## Motion and persisted smoke evidence

Chromium measured the moving track at x=461.53 then x=494.01 when paused; WebKit at x=465.60 then x=500.62. Both retained stationary branding/account coordinates and stationary reduced-motion treatment. The tests also await the CSS compositor's paused state before checking stability. [Chromium motion](../test-results/visual-acceptance-20261127/chromium-motion.json) · [WebKit motion](../test-results/visual-acceptance-20261127/webkit-motion.json). Still screenshots are supplementary, not the evidence of movement.

The final smoke journeys used the existing synthetic Asha profile and generated separate test purchases **DM-2026-001080** (Chromium) and **DM-2026-001081** (WebKit). Each retains three reviewed documents, its permanent reference and ready Review state, with **zero final submissions and zero deliveries**. [Chromium saved state](../test-results/visual-acceptance-20261127/chromium-smoke.json) · [WebKit saved state](../test-results/visual-acceptance-20261127/webkit-smoke.json). Existing saved applications were not reset or reseeded.

## Final screenshots

These show the real running application, not generated UI mockups.

| Size/view | Dashboard | Workflow |
|---|---|---|
| Desktop 1366×768 | [Dashboard](../test-results/visual-acceptance-20261127/chromium-dashboard-1366x768.png) | [Review](../test-results/visual-acceptance-20261127/webkit-review-1366x768.png) |
| Desktop 1920×1080 | [Dashboard](../test-results/visual-acceptance-20261127/chromium-dashboard-1920x1080.png) | [Review](../test-results/visual-acceptance-20261127/chromium-review-1920x1080.png) |
| Tablet landscape 1024×768 | [Dashboard](../test-results/visual-acceptance-20261127/chromium-dashboard-1024x768.png) | [Review](../test-results/visual-acceptance-20261127/chromium-review-1024x768.png) |
| Tablet portrait 768×1024 | [Dashboard](../test-results/visual-acceptance-20261127/webkit-dashboard-768x1024.png) | [Review](../test-results/visual-acceptance-20261127/webkit-review-768x1024.png) |
| Narrow 390×844 | [Dashboard](../test-results/visual-acceptance-20261127/chromium-dashboard-390x844.png) | [Customer error/focus](../test-results/visual-acceptance-20261127/chromium-customer-error-390x844.png) |

Dashboard desktop, workflow desktop/portrait-tablet and narrow error screenshots were visually inspected after the final run. Equivalent engine screenshots, reduced-motion and missing-artwork captures are in the same evidence folder.

## Candidate and remaining limits

- Base commit: `73e44092ac0d7e549800f3c3dd38132fd2e4d172`; visual worktree changes remain uncommitted.
- Installed Next.js build: **`7bY_s99RqrxHzHDNDwVFL`**.
- Installed web image: **`sha256:15636586710272b0e493f45b69918450f1105260f757a5bc77c3ae7d74d4c4fd`**.
- Exact final filenames/hashes: [runtime-files.json](../test-results/visual-acceptance-20261127/runtime-files.json); [image identity](../test-results/visual-acceptance-20261127/web-image.txt).
- The approved home/workflow mockup images and first close-up were unavailable. Clean locally generated substitutes follow the written descriptions; exact visual sign-off and relative-size matching remain unresolved.
- Firefox, physical devices, independent accessibility/security and live partner acceptance were not performed. This is focused local visual/workflow verification, not application-wide release certification.
- Final-submit/delivery fault suites were not rerun solely for styling. Their implementation is unchanged; the current smoke tests intentionally stop before submission.

No known code blocker remains for the tested visual flow. No migration, seed command or additional setup is needed. Start normally with `./Start-DriveMatch.ps1` and use `http://localhost:7180`. Work stops at these four visual changes and their focused verification.
