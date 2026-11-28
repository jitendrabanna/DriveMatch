# Finance layout and offer selection — 28 November 2026

Implemented in **D:\DriveMatch**. Verified local URL: **http://localhost:7180**. Installed web build: `iYuCFUsBPmRJwQAhMSbBU`. Scope ends at the existing Documents handoff; final submission remains in Review.

## Result

- Compact Finance options context retains the actual customer, draft/permanent reference, save time, authorized branch and status. The existing five-stage stepper derives access from saved progress.
- One full-width Find suitable financing panel shows the saved on-road/LTV basis, quotation version, requested loan, down payment and tenure. The existing 500 ms automatic comparison remains in place.
- Three aligned cards render the actual HDFC Bank, ICICI Bank and State Bank of India results. A native radio group allows one pending offer choice. Nothing is recommended or selected by default; an exact current saved selection is restored.
- Rates display with two decimal places and a fixed p.a. label. EMI, principal, processing fee, illustrative tax, final instalment, scheduled payments and cash outflow remain visible and server-sourced. No financial arithmetic was changed.
- Common timestamps appear once only when their underlying instants match exactly. Different bank timestamps remain on their cards. Offer terms opens a keyboard-accessible dialog with the original reason, rate, terms version, exact IST timestamps and existing payment/fee/down-payment/token treatment.
- Selecting a radio, clicking an eligible card or opening terms makes no selection write. The shared bottom bar contains Vehicle on the left and exactly one **Confirm selection & create lead →** action on the right.
- Confirmation locks the input/actions, invokes the existing selection endpoint and verifies the saved application, customer, quotation, result, bank, comparison and permanent reference before navigating. A lost response causes a read to recover the same committed selection; there is no automatic second write. A genuine failure stays on Finance with the input and pending choice preserved.
- Old cards stay visibly marked Not current and unselectable during invalid, pending, failed or expired comparison states. Empty states retain the three-card structure. A new comparison does not carry a prior result ID forward just because its bank name matches.
- Submitted purchases remain read-only. Existing backend authorization, row/version guards, selection idempotency, document checklist generation and later outbound routing remain unchanged.

## Files changed in this increment

| File | Change |
|---|---|
| `web/app/finance-step.tsx` | Compact inputs/cards, pending radio selection, single action, inline failure states and terms binding; existing automatic comparison retained |
| `web/app/finance-offers.tsx` | Bank/calculator SVG icons, exact timing aggregation, offer eligibility guard and accessible terms dialog |
| `web/app/finance-layout.css` | Finance-only blue/white layout, readable comparison rows, responsive reflow and dialog styling |
| `web/app/workspace.tsx` | Compact Finance context, back callback, confirmation/read-recovery handoff and busy navigation protection |
| `web/app/layout.tsx` | Import Finance stylesheet |
| `tests/browser/finance-layout.spec.ts` | Focused layout, selection, terms, failure/recovery, stale state, authorization, reflow and existing submitted-record checks |
| `tests/browser/finance-step.spec.ts`, `finance-races.spec.ts`, `finance-state.spec.ts` | Existing tests use radio plus shared confirmation and the new current-state wording; retained their persistence/race/expiry assertions |
| `tests/browser/vehicle-layout.spec.ts`, `scenery.spec.ts` | Existing journeys explicitly select a radio before confirming |
| `docs/IMPLEMENTATION_STATUS.md`, `docs/TEST_RESULTS.md` | Completion and evidence entry |

No dependency, schema, migration, bank master, fixture, catalogue, image asset or backend service change is required. Existing local artwork and shell components are reused. No reset or reseeding was performed. Other dirty repository files predated this increment and were preserved.

Baseline comparison confirms the Vehicle save handler, Finance save/comparison handler, final Review submission handler and `finance-inputs.ts` remain unchanged. Twelve installed source files match local SHA-256 hashes. Evidence: `preserved-handlers.json` and `installed-source.json` below.

## Verification actually executed

Evidence root: `D:\DriveMatch\test-results\finance-layout-20261128`.

| Command/check | Result | Evidence |
|---|---|---|
| `npm.cmd run typecheck` | PASS: API and web TypeScript | `typecheck.log` |
| `docker compose build web` | PASS: Next production build and TypeScript | `web-build-accepted.log` |
| `npx.cmd tsx --test tests/unit.test.ts tests/finance-inputs.test.ts` | **10 PASS, 0 FAIL** | `unit.log` |
| `npx.cmd tsx tests/finance-races.ts` | **7 PASS, 0 FAIL** | `api-races.log`, `api-races/results.json` |
| `npx.cmd tsx tests/finance-snapshot.ts` | **4 PASS, 0 FAIL** | `api-context.log`, `api-context/results.json` |
| Finance layout suite, Chromium and WebKit | **24 PASS, 0 FAIL** | `accepted.json`, `accepted.log` |
| Existing Finance automatic/state/race suite, Chromium | **18 PASS, 0 FAIL** | `regression.json`, `regression.log` |
| Existing Customer, dashboard, Vehicle and customer-to-Review checks, Chromium | **11 PASS, 0 FAIL** | `workflow-regression.json`, `workflow-regression.log` |
| Installed-source/hash and preserved handler checks | PASS | `installed-source.json`, `preserved-handlers.json` |
| `git diff --check` | PASS; only existing CRLF normalization warnings | Terminal output |

Total executed passing cases: **10 unit + 11 API + 53 browser**. Browser results distinguish actual DOM/UI/backend assertions from deliberately intercepted HTTP errors and differing-expiry responses. The 18 Finance regressions ran before the final CSS-only two-pixel row-padding reduction; their business source is identical. The 24 focused and 11 surrounding-workflow checks ran on the installed final build.

Browser commands (environment: `PLAYWRIGHT_BROWSERS_PATH=D:\Caches\drivematch-playwright`; separate `PLAYWRIGHT_JSON_OUTPUT_NAME`, `DM_TEST_EVIDENCE_DIR` and `--output` paths for each run):

```powershell
node node_modules/@playwright/test/cli.js test tests/browser/finance-layout.spec.ts --project=chromium --project=webkit
node node_modules/@playwright/test/cli.js test tests/browser/finance-step.spec.ts tests/browser/finance-races.spec.ts tests/browser/finance-state.spec.ts --project=chromium --grep-invert 'submitted Finance'
node node_modules/@playwright/test/cli.js test tests/browser/customer-layout.spec.ts tests/browser/vehicle-layout.spec.ts tests/browser/scenery.spec.ts tests/browser/dashboard-controls.spec.ts --project=chromium --grep 'CUSLAY|VEHLAY07|persisted customer-to-review|DASHCTL02|DASHCTL04'
```

The old submitted-record regression would create a new final submission, so it was excluded. FINLAY07 instead opened an existing submitted record, verified disabled finance controls, refreshed it and asserted zero business writes and unchanged saved details in both engines. Other tests created only local synthetic purchases/leads and sample documents. No final outbound submission was created by this increment.

Test data: existing Asha lookup `0000000001`, SC01 profile, Swift VXi quotation ₹820,000, principal ₹650,000, down payment ₹170,000 and 60 months. All three offers are complete and selectable under these inputs. The independent calculation fixture verifies HDFC EMI ₹13,241.96, final instalment ₹13,241.97 and cash outflow ₹796,877.61. Tests also cover zero down payment, missing fees, unavailable/ineligible outcomes, changed quotation/profile contexts, expired comparison/offer/quote, concurrent/stale requests and exact saved selection reuse.

Initial development runs exposed a desktop-height excess and test-selector assumptions about the existing Vehicle arrow label/cross-tenant 404. Those were corrected and rerun. `first-complete`, `acceptance` and `final` retain earlier failures; **`accepted` is the final all-passing focused run**. Cancelled diagnostic probes are not counted as passes.

## Screenshots and layout measurements

- Main requested reference view: `completed-screenshots/chromium-finance-1672-941.png`
- Same reference in WebKit: `completed-screenshots/webkit-finance-1672-941.png`
- Larger desktop: `completed-screenshots/chromium-finance-1920-1080.png`
- Tablet: `completed-screenshots/webkit-finance-1024-768.png`
- Portrait tablet: `completed-screenshots/chromium-finance-768-1024.png`
- Narrow layout: `completed-screenshots/chromium-finance-390-844.png`
- Terms: `completed-screenshots/chromium-terms.png`
- Enlarged text/short viewport: `completed-screenshots/chromium-reflow.png`

At 1672×941 and scale 1, both engines measure document height **941 px**, with no horizontal overflow. The action bar occupies y=847.25–915.5; financial rows and terms are above it. At 1366×768 and smaller viewports, normal page scrolling keeps all content accessible; the cards reflow to two and then one column. No CSS page zoom, transform scaling, hidden rows or overlay footer is used.

## Installation and limits

Already installed at the verified URL. Normal startup remains `D:\DriveMatch\Start-DriveMatch.ps1`. The only deployment operations were scoped `docker compose build web` and `docker compose up -d --no-deps web`; API, worker, scanner, database and volumes were not replaced or reset for this task.

No functional blocker remains for the requested Finance-to-Documents handoff. Firefox is not installed in the test browser cache; a named physical tablet and native browser-toolbar zoom were not exercised. Shorter viewport/enlarged-text reflow was tested, which is not a claim of native zoom testing. No lint script is defined in this repository. The supplied attachment contained the written Finance design; no separate Finance mockup image was available, so visual verification follows that specification and the existing approved Customer/Vehicle styling.
