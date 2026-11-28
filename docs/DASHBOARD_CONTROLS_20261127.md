# Dashboard controls and theme synchronization

27 November 2026 · Workspace: `D:\DriveMatch` · Local URL: http://localhost:7180/dashboard

The Dashboard now has one four-segment KPI strip, a compact Search/Status/Filters toolbar, an expandable advanced-filter band, and a labelled five-column results table. The existing animated SUV and rotating rims, sidebar, home showroom and workflow consultation backgrounds remain in place. This is a dashboard presentation change, not a new integration or business workflow.

## Implemented behavior

- **KPI strip:** Saved purchases, Leads created, Submitted and Withdrawn use existing branch-scoped counts. Each segment retains its original link to the matching Leads view. Counts and references are never copied from a mockup. The strip is approximately 106px tall on desktop, 2×2 on tablet and stacked on narrow screens.
- **Toolbar:** automatic search, the complete existing status list and a keyboard-operable Filters toggle. The toggle hides/shows the band without clearing filters; its count is derived from the four advanced values.
- **Filter band:** existing Bank/Vehicle identifiers and two native date inputs, initially expanded. Clear filters resets search, status, bank, vehicle, dates and pagination on Dashboard, retaining the signed-in branch.
- **Results:** Reference, Customer, Status, Date/time (IST), Action. Existing masked contact and scenario secondary text are retained. Resume/View actions and reference links use the saved application ID. Submitted/withdrawn records retain View behavior. Pagination remains ten rows with the existing server order and hasMore flag.
- **Recovery:** pending, request-error/retry and empty-success states appear inside the results region. Existing request/session sequencing prevents late successes or failures from replacing the current results. Errors receive focus. The table scrolls within its region on narrow screens; controls keep 44px touch targets and visible focus.
- **Tablet correction:** status badges do not split words when the table is narrow.

The source of counts, authorization, search normalization, sort order and filter meaning is unchanged. Search still supports reference/name matching and exact configured contact matching. Status stays in the URL; the other controls retain the existing in-memory state behavior. No new storage mechanism was introduced.

Dates still filter **creation time**, using inclusive IST start-of-day and an exclusive following-day boundary for Created through. The table still displays **updated_at**, with the existing `en-IN`/`Asia/Kolkata` formatter under the neutral Date/time (IST) heading. No new date-range policy was introduced: existing API format checks and range behavior remain unchanged.

## Files and theme

| File | Change |
|---|---|
| `web/app/dashboard-cards.tsx` | Four equal compact link segments, counts and icons; repeated helper paragraphs removed. |
| `web/app/dashboard-icons.tsx` | Small local inline SVG line icons; no library or external image request. |
| `web/app/dashboard-recent-work.tsx` | Dashboard-only toolbar, collapsible filter band, semantic table and result states. |
| `web/app/dashboard.css` | Scoped dashboard sizing, colors, focus, tablet/narrow layout and contained table scrolling. |
| `web/app/layout.tsx` | Loads the scoped dashboard stylesheet after the existing shared styles. |
| `web/app/workspace.tsx` | Binds existing data/filter/actions to the Dashboard component; tracks list loading/error and suppresses stale list errors. The original Leads-list presentation remains separate. |
| `tests/browser/dashboard-controls.spec.ts` | Focused live-data, filtering, race/error, navigation and permission checks. |
| `tests/browser/dashboard.spec.ts` | Existing KPI regression updated for the new empty-state location; waits for Dashboard before typing; configurable evidence directory. |
| `tests/browser/scenery.spec.ts` | Existing shell check locates the new KPI strip instead of the old cards. |
| `docs/IMPLEMENTATION_STATUS.md`, `docs/TEST_RESULTS.md` | Current result entries linking this report. |

Existing tokens reused: `--blue` (#2258d5), `--navy` (#132b4c), `--teal` (#087e82), `--muted` (#536782), `--border` (#d8e2f0). Dashboard-only pale surfaces include #f0f6ff and #edf5ff. No global theme tokens were changed. No image asset, backend, dependency, schema, migration or seed was changed for this repair. No setup/migration command is required. Existing uncommitted visual work and unrelated files were preserved; no commit was created.

## Verified candidate and evidence

Windows host, Node 24.18 / npm 11.16, Docker Compose project `drivematch`, local synthetic mode. Only the web container was built/recreated. Runtime dependencies, database and saved documents were preserved. No business-write or outbound-submission check was needed for this dashboard change; the filter test explicitly records zero business writes.

- Base Git HEAD: `73e44092ac0d7e549800f3c3dd38132fd2e4d172`, with existing uncommitted work plus this repair. HEAD alone is not the installed candidate identity.
- Final Next.js build: `UFzXQaF_oOuyG12y4wH5o`.
- Installed web image: `sha256:8029ccb6adaa36cb5eb8b79395dfc69037b41934e711c345017193a59e85dae7`.
- Eight affected/shared-shell source hashes match the installed container: [installed build/hashes](../test-results/dashboard-controls-20261127/installed-source.json), [comparison](../test-results/dashboard-controls-20261127/source-matches.json).
- [Protected source diff](../test-results/dashboard-controls-20261127/protected-source.diff) is empty for the checked backend/shared/domain/Customer/Vehicle/Finance paths. Shared workspace edits are the dashboard binding and read-list state changes described above.

| Check | Actual result / evidence |
|---|---|
| API + web TypeScript | PASS, `npm run typecheck`, exit 0. [Log](../test-results/dashboard-controls-20261127/typecheck.log). |
| Production web build and install | PASS, `docker compose build web` then `docker compose up -d --no-deps web`, exit 0. [Final build](../test-results/dashboard-controls-20261127/build-final.log), [install](../test-results/dashboard-controls-20261127/start-web-final.log). |
| Existing calculation/identifier/customer-match/vehicle/finance/review/delivery units | 26 PASS, 0 failed/skipped, exit 0. [Log](../test-results/dashboard-controls-20261127/unit.log). Run before the final CSS-only badge fix; tested business source was unchanged. |
| ARCH01–04 | 4 PASS, exit 0, including live OpenAPI contract check. [Results](../test-results/dashboard-controls-20261127/structure-results.json). |
| DASHCTL01–04, Chromium + WebKit | 16 PASS on the final build. Includes ten responsive cases plus filters, races/recovery, and Resume/View for both engines. [Results](../test-results/dashboard-controls-20261127/controls-final-results.json). This run also contains the two test-login timing failures described below. |
| DASHCTL05, Chromium + WebKit | Corrected isolated rerun: 2 PASS, exit 0. Signed-out API denied; boundary branch counts match its API; primary-branch search returns no record and direct record access is denied. [Results](../test-results/dashboard-controls-20261127/permissions-results.json). |
| Existing KPI and scenery regression | 20 PASS, 0 failed/skipped, exit 0. [Results](../test-results/dashboard-controls-20261127/regression-final-results.json). Six KPI-navigation cases; fourteen shell/motion/lookup cases. |
| Unobstructed final screenshot capture | Same ten responsive cases repeated: 10 PASS, exit 0. [Results](../test-results/dashboard-controls-20261127/screenshots-results.json). Capture uses a full-page clip at scroll-top so the sticky header does not cover the controls title. These are duplicates of DASHCTL01, not extra acceptance cases. |
| Diff formatting | `git diff --check`, exit 0. |

There are **38 distinct passing browser cases** on the final candidate, across Chromium and WebKit. Responsive dimensions: 1366×768, 1920×1080, 1024×768, 768×1024, 390×844; the existing KPI suite additionally uses 1440×900. Repeated screenshot checks are not extra distinct cases.

Test-development failures are retained rather than represented as application passes: an initial test expected a different date format; subsequent selectors were corrected to use accessible combobox roles and exclude Next.js's route-announcer alert. The boundary-account test was trying to fill the login form before logout navigation finished; its corrected two-case rerun passed. The existing KPI test similarly typed into the outgoing Leads search before Dashboard navigation completed; it now waits for the Dashboard route/heading. Earlier exploratory runs were interrupted after identifying these test defects, with their logs retained. The only additional product defect found during visual review was the tablet badge wrapping fixed before the final candidate. Generated failure text containing a local demo password was redacted before handover; traces are disabled.

## Reproduce

Run from `D:\DriveMatch`. Test credentials are read locally from the existing gitignored bootstrap file; no credential is included here.

```powershell
npm run typecheck
docker compose build web
docker compose up -d --no-deps web
npx tsx --test tests/unit.test.ts tests/customer-identifier.test.ts tests/customer-lookup-match.test.ts tests/vehicle-options.test.ts tests/finance-inputs.test.ts tests/review-authorization.test.ts tests/review-readiness.test.ts tests/delivery-status.test.ts
npm run test:structure

$env:PLAYWRIGHT_BROWSERS_PATH='D:\Caches\drivematch-playwright'
$env:PLAYWRIGHT_JSON_OUTPUT_NAME='test-results/dashboard-controls-20261127/controls-final-results.json'
npx playwright test tests/browser/dashboard-controls.spec.ts --project=chromium --project=webkit --output=test-results/dashboard-controls-20261127/controls-final-artifacts

# Two permission cases rerun after correcting test navigation timing:
$env:PLAYWRIGHT_JSON_OUTPUT_NAME='test-results/dashboard-controls-20261127/permissions-results.json'
npx playwright test tests/browser/dashboard-controls.spec.ts --grep DASHCTL05 --project=chromium --project=webkit --output=test-results/dashboard-controls-20261127/permissions-artifacts

$env:DASHBOARD_EVIDENCE_DIR='test-results/dashboard-controls-20261127/regression/kpi'
$env:SCENERY_EVIDENCE_DIR='test-results/dashboard-controls-20261127/regression/scenery'
$env:PLAYWRIGHT_JSON_OUTPUT_NAME='test-results/dashboard-controls-20261127/regression-final-results.json'
npx playwright test tests/browser/dashboard.spec.ts tests/browser/scenery.spec.ts --project=chromium --project=webkit --grep-invert 'Saved purchase reopens|persisted customer-to-review smoke' --output=test-results/dashboard-controls-20261127/regression-final-artifacts

$env:DASHBOARD_EVIDENCE_DIR='test-results/dashboard-controls-20261127'
$env:PLAYWRIGHT_JSON_OUTPUT_NAME='test-results/dashboard-controls-20261127/screenshots-results.json'
npx playwright test tests/browser/dashboard-controls.spec.ts --grep DASHCTL01 --project=chromium --project=webkit --output=test-results/dashboard-controls-20261127/screenshots-artifacts
```

The KPI/scenery command intentionally excludes the two existing tests that create business records. Current checks use existing synthetic records, and validate customer lookup without continuing into new draft creation. Full submission/worker, finance mutation, documents and restoration suites were not rerun for this dashboard-only change; previous results are historical, not claimed as fresh passes.

## Screenshots and limits

- [Full desktop Dashboard, 1920×1080](../test-results/dashboard-controls-20261127/chromium-dashboard-1920x1080.png)
- [Desktop controls close-up](../test-results/dashboard-controls-20261127/chromium-controls-1920x1080.png)
- [Tablet portrait, 768×1024](../test-results/dashboard-controls-20261127/chromium-dashboard-768x1024.png)
- [Tablet landscape, 1024×768](../test-results/dashboard-controls-20261127/chromium-dashboard-1024x768.png)
- [Narrow, 390×844](../test-results/dashboard-controls-20261127/chromium-dashboard-390x844.png)
- [Measured header/wheel motion and pause](../test-results/dashboard-controls-20261127/regression/scenery/chromium-motion.json)
- [WebKit motion evidence](../test-results/dashboard-controls-20261127/regression/scenery/webkit-motion.json)

Screenshots show actual saved synthetic data. They are full-page captures at the indicated viewport widths, so image height can exceed viewport height. Reference Images 1/2 were not supplied in this turn or located as matching references; the implementation follows the written structure and existing approved shell. Exact pixel comparison is therefore unverified. Firefox, physical tablets/phones and live provider acceptance are NOT_RUN. No dedicated lint script is configured. There is no known blocker to the requested local dashboard layout and controls.
