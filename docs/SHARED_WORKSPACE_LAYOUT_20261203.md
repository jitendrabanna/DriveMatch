# Dashboard, Leads and shared workflow layout — 3 December 2026

Implemented in `D:\DriveMatch`, verified at **http://localhost:7180/dashboard**. Local web build: `3RLPyPbzg-ShrixHTywRr`; base commit: `071bc131bc4815b58c7a20f0c08166b437d0ead4`. The local web container was rebuilt for verification; no production deployment was performed.

## Changes

- Removed the complete content-area Authorized branch section and its reserved space on Dashboard, Leads and every workflow step. The global header still shows the active showroom, salesperson and Sign out, including narrow layouts. The authenticated session still supplies branch scope. Multi-branch staff retain the existing branch choice during sign-in; to change branch they sign out and select another authorized branch when signing in.
- Dashboard and Leads now use the same `PurchaseSearch` component: matching Search/Status/Filters toolbar, expandable Bank/Vehicle/two-IST-date filter band, clear action, five-column table, masked contacts, pagination and existing Resume/View actions. Each white panel has exactly one New application button. Only Dashboard has the four existing KPI totals.
- Added one shared hero with a larger left content region and a separate decorative image region. Headings, saved customer/reference/time, status, complete stepper and relevant notices stay within the left region. Main cards begin below the entire hero. Existing five-step navigation before submission and six-step navigation after submission remain guarded by saved milestones.
- Reused the existing home showroom and consultation images. All three vehicles, and both consultation groups with their tables and chairs, remain visible. At tablet/narrow widths the artwork moves into a separate row. Existing local assets, moving header SUV/wheels, pause/reduced-motion behaviour, sidebar and branding are preserved.
- The initial Customer screen uses the same header. A successful lookup adds the matched name with “Not saved yet”; editing/clearing/failed lookup removes that preview. This is presentation state only and creates no draft.
- Review readiness and submission-saved notices moved into the shared hero without changing their rules. Delivery & history retains its frozen snapshot, finance/vehicle/document details, independent delivery statuses, recent history and bottom actions.

## Files

| File | Purpose |
|---|---|
| `web/app/workspace-hero.tsx` | Shared semantic header/artwork component |
| `web/app/shared-workspace-layout.css` | Hero regions, responsive reflow, stepper and panel-heading layout |
| `web/app/layout.tsx` | Load the scoped layout stylesheet after existing screen styles |
| `web/app/workspace.tsx` | Remove duplicate branch UI, wire shared listing/hero and relocate notices |
| `web/app/customer-lookup.tsx` | Optional matched-name notification for the unsaved Customer heading |
| `web/app/dashboard-recent-work.tsx` | Shared `PurchaseSearch`, configurable title and single New application action |
| `web/app/dashboard-icons.tsx` | Plus icon using the existing inline SVG system |
| `web/app/review-delivery.tsx` | Export the existing readiness/saved notices for the shared hero |
| `tests/browser/shared-layout.spec.ts` | Focused layout, saved-state, lookup and Leads interaction checks |
| `tests/browser/dashboard-controls.spec.ts` | Shared table selectors, session branch checks and explicit filter-route wait |
| `tests/browser/branches.spec.ts` | Exercise retained login branch chooser after removal of workspace selector |
| `tests/browser/scenery.spec.ts` | Locate the retained artwork in its new shared region |

No dependency, asset, backend, database schema or seed changes. No migration/setup command is required. Existing `--blue`, `--navy`, `--teal`, `--muted`, border and dashboard surface tokens are reused. No screenshot is embedded as UI.

## Verification actually performed

**59 distinct checks PASS: 54 browser checks and 5 unit checks; no remaining failures.** Counts use the latest result for each test/browser, not the sum of repeated development attempts. Machine-readable register: `test-results/shared-layout-20261203/completion.json`.

| Checks | Result | Evidence |
|---|---|---|
| Shared layout: six viewports, both listings, every saved workflow step, initial/populated Customer, read-only lookup and Leads filtering/navigation | 16 PASS, Chromium/WebKit | `shared-final.json` plus corrected SHARED03 reruns in `interaction-final.json` |
| Existing dashboard controls/actions/root route, query races/recovery, IST filters, branch access and expired session | 32 PASS, Chromium/WebKit | `regressions.json`, superseded branch rerun in `interaction-final.json`, filter rerun in `filter-final.json` |
| Actual header/wheel movement, pause/resume, reduced motion, missing artwork and customer-to-review journey | 6 PASS, Chromium/WebKit | `scenery-smoke.json` |
| Saved workflow milestones and exact-revision/expiry/readiness rules | 5 PASS | `unit.log` |
| TypeScript API and web type checks | PASS | `npm.cmd run typecheck` |
| Production Next.js build in existing Docker image | PASS | `build-final.log` |
| Eight affected runtime files match the running container | PASS | `installed-source.json` |
| No diff in backend/migrations/seeds/assets or Vehicle/Finance/Documents/HeaderJourney implementations; whitespace check | PASS | `verify-runtime.cjs`, `git diff --check` |

Viewports: **1672×941, 1920×1080, 1366×768, 1024×768, 768×1024 and 390×844**. Browser scale was 1. Screenshots and layout measurements confirm no page-level horizontal overflow, no content over artwork subjects, complete readable step labels, a visible global identity/logout and main content below the hero. Submitted snapshot equality was checked before/after viewing all six steps, opening history and reloading. UI filter results/counts were compared with actual authorized API records.

The two smoke journeys created **DM-2026-001316** (Chromium) and **DM-2026-001317** (WebKit), using Asha, Swift VXi, a saved quotation, automatic comparison, explicit HDFC selection and one safe PDF attachment. They reached enabled final Review, then refreshed successfully. Both remain unsubmitted: **zero submit requests and zero deliveries**. Existing records were not reset or reseeded. The branch test used a temporary isolated boundary-account assignment and removed it in its cleanup.

Temporary listing failures/out-of-order responses and missing images were injected browser fixtures. Sign-in, branch checks, saved lookup/quote/finance, upload/scan, navigation, snapshots and history were exercised against the running local backend. Provider behaviour remains the application's local simulation.

Development attempts are retained honestly: initial browser launch used the wrong cache path; newly added exact-label select locators were changed to accessible combobox roles; branch re-login and filter refresh tests were changed to await route commits. The affected cases were rerun successfully. No business validation was weakened to pass a check.

## Commands

Run from `D:\DriveMatch`. The existing browser cache must be selected:

```powershell
$env:PLAYWRIGHT_BROWSERS_PATH='D:\Caches\drivematch-playwright'
npm.cmd run typecheck
npx.cmd tsx --test tests/workflow-progress.test.ts tests/review-readiness.test.ts
docker compose build web
docker compose up -d --no-deps web
npx.cmd playwright test tests/browser/shared-layout.spec.ts --project=chromium --project=webkit
npx.cmd playwright test tests/browser/dashboard-controls.spec.ts tests/browser/branches.spec.ts --project=chromium --project=webkit
npx.cmd playwright test tests/browser/scenery.spec.ts --grep 'actual movement|unavailable artwork|persisted customer-to-review' --project=chromium --project=webkit
git diff --check
```

Executed runs set separate `PLAYWRIGHT_JSON_OUTPUT_NAME`, screenshot directories and `--output` paths under `test-results/shared-layout-20261203/`. Only failing test locators/timing were corrected between runs; no application-source changes followed the final build. Targeted reruns used `--grep 'SHARED03|S01 authorized'` and `--grep DASHCTL02`.

## Screenshots

- [Dashboard, 1672×941](../test-results/shared-layout-20261203/screenshots/chromium-dashboard-1672-941.png)
- [Leads, 1672×941](../test-results/shared-layout-20261203/screenshots/chromium-leads-1672-941.png)
- [Delivery & history, 1672×941](../test-results/shared-layout-20261203/screenshots/chromium-step5-1672-941.png)
- [Delivery & history, tablet](../test-results/shared-layout-20261203/screenshots/chromium-step5-768-1024.png)
- [Initial Customer](../test-results/shared-layout-20261203/screenshots/chromium-customer-initial.png)
- [Populated Customer](../test-results/shared-layout-20261203/screenshots/chromium-customer-populated.png)
- [Ready Review, 1920×1080](../test-results/shared-layout-20261203/scenery/chromium-review-1920x1080.png)

Both browser sets, all six workflow steps and remaining sizes are in the `screenshots` directory. The legacy City snapshot in the history screenshot has no archived vehicle image and correctly displays its existing unavailable-image fallback; it was not replaced with unrelated artwork. The new Swift journey retains the existing two-line number-plate branding.

## Limits

No remaining blocker was observed in this scope. Firefox is not installed in the existing browser cache. Physical devices/cameras, native browser-toolbar zoom, full historical acceptance, performance workloads and new outbound submission tests were not run. No claim of production integration/deployment is made. The latest attachment contained the written prompt but no separate approved sample images; visual verification used that prompt, the existing approved assets and actual rendered screens, rather than claiming a pixel comparison with unavailable samples.
