# Four visual changes — completion report

**Final consolidated handover:** [VISUAL_ACCEPTANCE_20261127.md](VISUAL_ACCEPTANCE_20261127.md) records the installed final build, complete focused acceptance results and final screenshots. The entries below preserve the implementation history and earlier build evidence.

Date: 27 November 2026 (Asia/Kolkata). Workspace: `D:/DriveMatch`. Verified URL: `http://localhost:7180`.

## Delivered

1. A metallic deep-blue SUV travels left-to-right through the centre of the existing 88px desktop header. The transparent, static WebP is animated with a 10-second CSS loop, starting partway through so the car is visible on entry. The centre clips decoration; branding, demo badge, account information and Sign out remain stationary. Pause/Resume is keyboard accessible. Reduced motion uses the same still asset with no animation. At widths of 1,200px or less, the decoration is hidden before crowding account controls.
2. The existing sidebar has an ice-blue gradient, a faded road/city scene below its text, navy navigation and a royal-blue selected item with white text. Widths and collapsed horizontal navigation follow the existing breakpoints.
3. Dashboard uses a separate cool-blue showroom with a white sedan, silver SUV and blue hatchback. Existing statistics, filters and list surfaces remain opaque and retain their positions and dynamic data.
4. Leads, New application and all five purchase steps use a separate consultation showroom: parents and two children with a salesperson at one round table, and a middle-aged couple with a salesperson at the other. The eight fictional people are decorative. The scene is distant, fades to white on the left and blends into the lower page.

No database migration, seed update, dependency/lockfile change or backend edit is required. Existing Customer, Vehicle, Finance, Documents and Review component logic is unchanged. No live providers were enabled. Only the web container was rebuilt; existing DriveMatch services were started with their preserved volumes. Other application projects were not operated on.

## Source files

| File | Change |
|---|---|
| `web/app/header-journey.tsx` | Isolated decorative header component and pause state; missing car image hides itself. |
| `web/app/scenery.css` | Scoped header animation, sidebar palette/artwork, responsive backgrounds, fades and reduced-motion behavior. |
| `web/app/layout.tsx` | Imports the new presentation stylesheet. |
| `web/app/workspace.tsx` | Adds the header decoration and background wrapper; uses existing pathname/application state for theme and active navigation. |
| `web/public/scenery/header-family-suv.webp` | Static transparent SUV; also the reduced-motion still. |
| `web/public/scenery/header-skyline.svg` | Pale skyline/road behind the moving car. |
| `web/public/scenery/sidebar-road-city.webp` | Faded static sidebar scene. |
| `web/public/scenery/home-vehicle-showroom.webp` | Dashboard artwork. |
| `web/public/scenery/workflow-consultation.webp` | Workflow artwork. |
| `tests/browser/scenery.spec.ts` | Focused checks using the existing Playwright framework. |
| `docs/VISUAL_ASSETS_20261127.md` | Asset dimensions, provenance, original names and exact generation prompts. |
| `docs/IMPLEMENTATION_STATUS.md`, `docs/TEST_RESULTS.md` | Scoped status links; previous evidence retained. |

## Route selection

The existing `usePathname()` result and parsed `appId` select the theme, independently of visible headings and query-string step labels:

| Existing area | Theme / active item |
|---|---|
| `/dashboard` | Home showroom / Dashboard |
| `/leads` | Consultation / Leads |
| `/new` | Consultation / Leads |
| `/applications/<id>` with any existing `step` | Consultation / Leads |

The authenticated shell is absent from the existing login and branch-selection screens. No routes were added or renamed. Background layers are outside normal document flow, behind the content, and have no pointer or focus behavior. Images reserve their drawing area; failed loads leave pale gradient/solid backgrounds. Long pages fade to the existing quiet background.

## Executed checks

| Command / check | Actual result |
|---|---|
| `npm run typecheck` | PASS, exit 0; API and web TypeScript checks. |
| `docker compose build web` | PASS, exit 0; production Next.js build and its type validation. |
| `npm test` | PASS, exit 0; 5 existing finance calculation tests. |
| `npm run test:structure` | PASS, exit 0; ARCH01–ARCH04 against the running local service. |
| `npx playwright test tests/browser/scenery.spec.ts --project=chromium --project=webkit --output=test-results/visual-shell-20261127/release-artifacts` | PASS, exit 0; 16 tests, 0 failed, 0 skipped, 0 flaky; 74.6 seconds. |
| Source/assets versus running web-container SHA-256 | PASS; all 9 frontend files/assets match. |
| `git diff --check` | PASS, exit 0. |
| Lint | NOT_RUN: no separate lint script is configured in the current package. |
| Firefox / physical devices | NOT_RUN for this change. Tablet checks used browser viewport sizes, not physical devices. |

Browser command environment:

```powershell
$env:PLAYWRIGHT_BROWSERS_PATH='D:\Caches\drivematch-playwright'
$env:PLAYWRIGHT_JSON_OUTPUT_NAME='test-results/visual-shell-20261127/release-browser-results.json'
```

The pinned Playwright browsers were missing from the host's current cache. Chromium and WebKit were installed into the DriveMatch-specific cache above; no package version changed. Initial browser launch failures were environmental. A first pause test sampled before the compositor committed the paused state; the test now awaits the actual animation-ready/frame boundary before checking stationary position. The original failure evidence remains in `first-browser-results.json` and `chromium-results.json`. After screenshot review, the lower background and sidebar fades were refined and the full focused suite rerun on the final build.

### What the browser checks prove

- Live dashboard counts, active navigation, read-only customer lookup, reload/back navigation, opaque cards and no horizontal overflow at 1366×768, 1920×1080, 1024×768, 768×1024 and 390×844 in both engines.
- Real coordinate movement of the SUV, a 10-second duration, stationary branding/account controls, Pause/Resume, a stationary reduced-motion image and hidden motion control in reduced-motion mode. A screenshot alone was not used as animation proof.
- Missing artwork does not block dashboard navigation or customer lookup.
- Asha lookup → save customer draft → City vehicle/save → automatic finance comparison → explicit bank selection/reference → download/upload three sample PDFs → actual safety-worker result → exact-version document confirmation → enabled Review submission action.
- Direct navigation to each of the five steps and Review refresh retain the workflow theme and saved record. Final-submit request count is zero; each smoke purchase has no outbound deliveries.

Final smoke references: Chromium `DM-2026-001076`, WebKit `DM-2026-001077`. Each has three reviewed documents and is left unsubmitted. Earlier verification runs created `DM-2026-001073` through `DM-2026-001075`, also unsubmitted. These are synthetic test purchases; no existing record was reset or deleted. They remain available for inspection.

## Candidate and evidence

- Base Git commit: `73e44092ac0d7e549800f3c3dd38132fd2e4d172`; these visual changes are uncommitted.
- Next.js build ID: `fio7Z2PRdzqjjTqJ5AAqP`.
- Web image: `sha256:16899eed11d13c20cfa11cb7f20108e47d65ce0d62ca19be98304954ac3a8189`.
- Exact source/asset hashes: `test-results/visual-shell-20261127/candidate.json`.
- Final browser results: `test-results/visual-shell-20261127/release-browser-results.json`.
- Build log: `test-results/visual-shell-20261127/web-build-final.log`.
- Motion observations: `chromium-motion.json`, `webkit-motion.json` in the same evidence directory.
- Persisted smoke observations: `chromium-smoke.json`, `webkit-smoke.json` in that directory.

### Actual application screenshots

| View | Evidence |
|---|---|
| Dashboard desktop | [1366×768](../test-results/visual-shell-20261127/chromium-dashboard-1366x768.png), [1920×1080](../test-results/visual-shell-20261127/chromium-dashboard-1920x1080.png) |
| Customer workflow desktop | [1366×768](../test-results/visual-shell-20261127/chromium-customer-1366x768.png) |
| Review desktop | [1366×768](../test-results/visual-shell-20261127/chromium-review-1366x768.png) |
| Tablet landscape | [Dashboard](../test-results/visual-shell-20261127/chromium-dashboard-1024x768.png), [Review](../test-results/visual-shell-20261127/chromium-review-1024x768.png) |
| Tablet portrait | [Dashboard](../test-results/visual-shell-20261127/chromium-dashboard-768x1024.png), [Review](../test-results/visual-shell-20261127/chromium-review-768x1024.png) |
| Narrow layout | [Customer](../test-results/visual-shell-20261127/chromium-customer-390x844.png) |
| Reduced motion | [Stationary header](../test-results/visual-shell-20261127/chromium-header-reduced-motion.png) |

Equivalent `webkit-…` screenshots are in the same directory. These capture real local application state; none is a generated UI illustration.

## Remaining visual-review limitation

The two approved mockup images were unavailable. The supplied written composition and its full downloaded brief were followed, and newly generated local artwork was used. Exact matching or approval against the missing reference images is not claimed. There are no placeholder assets or known functional blockers in the tested flow. Physical-device acceptance and the broader application regression were not performed for this presentation-only change.

To reopen, use `http://localhost:7180`. The existing `Start-DriveMatch.ps1` remains the normal startup command; this change adds no migration or setup command. No production release or live integration was performed.

## Sidebar Option 1 — follow-up verification, 27 November 2026

The user's detailed sidebar instructions match the existing visual implementation. No additional application change or rebuild was needed. The running app was checked again using `node tmp/sidebar-verification-20261127.cjs` with the existing Playwright browser cache. Result: **8/8 PASS, exit 0** (Chromium and WebKit at 1366×768, 1024×768, 768×1024 and 390×844).

Verified ice-blue gradient; navy unselected labels; royal-blue rounded selection with white text/icons; preserved teal copy and blue-grey edge; static local artwork positioned below the note; desktop sidebar widths of 214px/170px at the existing breakpoints; and existing horizontal navigation with hidden artwork on narrow screens. Dashboard, Leads, New application, a saved application Review, reload and back navigation select exactly one correct item. Keyboard activation works, and there is no horizontal overflow. Only existing records were opened: **zero business write requests**, no new applications or submissions. Physical devices were not tested.

Evidence: [results](../test-results/sidebar-option1-20261127/results.json), [desktop dashboard](../test-results/sidebar-option1-20261127/chromium-dashboard-1366x768.png), [desktop application](../test-results/sidebar-option1-20261127/chromium-review-1366x768.png), [tablet landscape](../test-results/sidebar-option1-20261127/chromium-dashboard-1024x768.png), [tablet portrait](../test-results/sidebar-option1-20261127/webkit-dashboard-768x1024.png). Exact matching to unavailable approved mockup images remains unverified.

## Consultation workflow — follow-up verification, 27 November 2026

The detailed fourth instruction matches the installed `workflow-consultation.webp`: two separated round tables, five people at the family table (two parents, two children, salesperson) and three at the couple table, with a tablet used at each table. Artwork and actual desktop Review were visually inspected. The wide composition leaves quiet floor/space around the groups and a strong left fade. The original close-up reference is unavailable, so an exact 30–35% reduction relative to that reference cannot be measured or claimed.

No further application edit or rebuild was required. The static CSS background remains behind the content with `pointer-events: none`; it applies to Leads, New application and every application step. It is independent of customer data. Existing opaque stepper/form/card surfaces, including their selected-state styling, and the five workflow components remain unchanged. Controls can cover decorative portions; artwork never draws on top of them. Dashboard keeps its separate vehicle-showroom asset.

Executed `npx playwright test tests/browser/scenery.spec.ts --project=chromium --project=webkit --grep 'persisted customer-to-review smoke' --output=test-results/workflow-consultation-20261127/browser-artifacts` with `PLAYWRIGHT_BROWSERS_PATH=D:\Caches\drivematch-playwright`, `SCENERY_EVIDENCE_DIR=test-results/workflow-consultation-20261127` and `PLAYWRIGHT_JSON_OUTPUT_NAME=test-results/workflow-consultation-20261127/browser-results.json`: **2 PASS, exit 0, 45.0 seconds**. Both browsers completed customer lookup, draft/vehicle saving, automatic comparison, explicit lead selection, sample download/upload, safety processing and exact document review; all five routes retained the consultation theme and Leads selection. Review was ready and remained saved after reload. Review screenshots/no-overflow checks cover 1366×768, 1920×1080, 1024×768, 768×1024 and 390×844. Physical devices and Firefox were not exercised. No production-provider acceptance is claimed.

New synthetic test references: `DM-2026-001078` and `DM-2026-001079`. Each retains three reviewed files, zero final submissions and zero outbound deliveries. Existing applications were not reset. Current runtime is the home-background build documented in [HOME_SHOWROOM_20261127.md](HOME_SHOWROOM_20261127.md); no new build/typecheck was run for this verification-only follow-up.

Evidence: [browser results](../test-results/workflow-consultation-20261127/browser-results.json), [Chromium persisted state](../test-results/workflow-consultation-20261127/chromium-smoke.json), [WebKit persisted state](../test-results/workflow-consultation-20261127/webkit-smoke.json), [desktop Review](../test-results/workflow-consultation-20261127/chromium-review-1920x1080.png), [tablet Review](../test-results/workflow-consultation-20261127/webkit-review-768x1024.png).

## Shared implementation/assets — follow-up verification, 27 November 2026

No further runtime change was necessary. The actual Next.js catch-all page `web/app/[[...path]]/page.tsx` renders the existing Workspace. Theme selection reuses its actual route state: `/dashboard` is home; `/leads`, `/new` and the existing parsed application context are workflow. Application stages are existing `?step=0..4` states under `/applications/<id>` rather than new guessed path routes. Page headings/customer names do not determine decoration. Login/branch-login return before the authenticated shell and retain their existing design; this phase has no separate administrator UI to restyle. Direct application navigation and refresh retain the theme.

The five active, separate local assets are `header-family-suv.webp`, `header-skyline.svg`, `sidebar-road-city.webp`, `home-vehicle-showroom-v2.webp` and `workflow-consultation.webp`. They live under `web/public/scenery/`; the previous home image and generated originals remain separate. No complete mockup screenshot is used. Source dimensions, compression, original paths and generation prompts are in [the asset register](VISUAL_ASSETS_20261127.md). The approved reference screenshots remain unavailable; locally generated clean artwork follows the written brief and is not claimed to exactly match them.

The header car is a static transparent WebP animated by CSS, with that same still used for reduced motion. Backgrounds are static CSS layers outside normal flow; main decoration is behind content at z-index -1, absolute-positioned and pointer-transparent. The header image has empty alternative text inside an aria-hidden scenery group; sidebar decoration is aria-hidden; CSS backgrounds create no accessibility controls. The deliberate Pause/Resume button remains accessible. Width/height reservation and fixed decorative regions avoid image-load shifts. Main/card/input surfaces remain opaque, responsive source sizing preserves proportions, and long pages continue onto the existing pale background. There is no SUV in the sidebar.

Executed `node tmp/shared-artwork-verification-20261127.cjs` with `PLAYWRIGHT_BROWSERS_PATH=D:\Caches\drivematch-playwright`: **6 PASS, exit 0**, Chromium/WebKit at 1366×768, 768×1024 and 390×844. Checks held all scenery requests until dashboard controls rendered, then released them and confirmed identical header/sidebar/branch/title/KPI/card geometry. Also checked local-only artwork requests; decorative pointer/focus semantics; opaque cards/stepper; usable customer input focus; direct saved Review and refresh; long-page scroll below the scene; no horizontal overflow; and unchanged saved reference/row version. **Zero business write requests** and no new test applications. Each of the five served assets matched the local SHA-256. Earlier missing-artwork and full five-step tests are recorded above; no build/typecheck was rerun for this verification-only step. Physical-device and independent accessibility acceptance are not claimed.

Evidence: [results and five-file manifest](../test-results/shared-artwork-20261127/results.json), [desktop after image load](../test-results/shared-artwork-20261127/chromium-loaded-1366x768.png), [long tablet page](../test-results/shared-artwork-20261127/webkit-long-review-768x1024.png). Current installed build remains `s2718Zisa0l9QRFGzfjD_`.

## Functional-repair preservation — 27 November 2026

Reviewed the design diff against Git HEAD `73e44092ac0d7e549800f3c3dd38132fd2e4d172`. Changes to existing application files remain the stylesheet import plus shared shell decoration, route-driven theme/active navigation and the closing wrapper. Existing workspace event handlers, workflow controls and visible business copy are retained. Newly added runtime files are decorative components/styles/assets only.

`git diff --exit-code HEAD -- api shared migrations db seed seeds Dockerfile compose.yaml package.json package-lock.json web/app/customer-lookup.tsx web/app/customer-profile-fields.tsx web/app/vehicle-step.tsx web/app/vehicle-options.ts web/app/finance-step.tsx web/app/finance-inputs.ts web/app/review-readiness.ts web/app/delivery-status.ts` returned **exit 0**. Protected backend/shared logic, actual migrations/seeds, dependencies and individual functional components have no diff. No migration, reset, reseed, mode switch or backend change was made for this design work.

Preserved behaviors: one-input Enter lookup; vehicle preview with persistence on Continue to Finance; automatic comparison and explicit bank selection; existing bank names/rate formatting/calculations; original upload/review/reference association; one Submit to Dealer CRM action; and two independent configured local recipient deliveries with their original payload restrictions. The design does not create or fabricate consent, loan decisions, new permissions or sample business values.

Fresh regression command: `npx tsx --test tests/unit.test.ts tests/customer-identifier.test.ts tests/customer-lookup-match.test.ts tests/vehicle-options.test.ts tests/finance-inputs.test.ts tests/review-authorization.test.ts tests/review-readiness.test.ts tests/delivery-status.test.ts`. **26 PASS, 0 failed/skipped, exit 0**; [actual log](../test-results/functional-preservation-20261127/unit.log). These tests do not reseed or mutate the database. They cover invalid/ambiguous identifiers, saved/expired vehicle choices, exact money, zero/unknown values, comparison binding/expiry, two-decimal display, exact-scope authorization/readiness and honest delivery-state handling.

The current-build Chromium/WebKit five-step journeys recorded above are still applicable: each reached ready-to-submit Review with three reviewed files and retained its reference after reload. Final submission/destination fault suites were **not rerun** in this preservation-only check; their previous evidence remains dated in `REVIEW_ACCEPTANCE_20261111.md`. No claim of fresh end-to-end delivery acceptance is made here. No further code change or rebuild was needed.
