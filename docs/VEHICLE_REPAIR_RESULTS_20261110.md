# Vehicle screen repair — 10 November 2026

Workspace: `D:\DriveMatch`. Canonical local URL: `http://localhost:7180`. Mode: local synthetic demonstration. This repair changes Vehicle and its quotation handoff only; it does not add live providers.

## Presenter steps

1. Complete the existing Customer lookup and click **Continue to Vehicle**.
2. Click one car card: **City**, **Tourer** or **Cross**. The selected card has a blue border/radio marker.
3. Check the quotation beside the cards, or below them on a smaller screen. Every component and the on-road total update immediately.
4. Click **Continue to Finance →**. The button shows **Saving quotation…** while saving. Finance opens only after the save succeeds.
5. If saving fails, the page stays on Vehicle with the selected car and an error. Retry Continue after the connection recovers.

No separate Save vehicle quotation button remains. The old fictional/simulated explanatory paragraphs inside Vehicle are removed. Existing catalogue names and the application-wide demo indicator remain. These are local illustrations and synthetic prices, not official car photographs or live dealer prices.

## Implementation and preservation

| Area | Change |
|---|---|
| `web/app/vehicle-step.tsx` | Three accessible illustrated radio cards, live quotation preview, one single-flight Continue action, resume/locked behavior. |
| `web/app/workspace.tsx` | Replaces only the Vehicle body; quote save and application reload precede the existing Finance step. |
| `web/app/globals.css` | Vehicle-only responsive card/quotation styles; visible keyboard focus. |
| `api/src/modules/catalogue/service.ts` | Catalogue provides server-calculated decimal totals and card details; unchanged quotation saves return the existing version. |
| `api/src/shared/purchase-transaction.ts` | Allows the quote handler to recognize exact retries; a real change still requires the current row version and existing authorization. |
| `api/src/vehicle-seed.ts`, `api/src/bootstrap.ts`, `seeds/vehicle-cards-v1.json` | Validated additive third vehicle fixture with a checksum/installation receipt. |
| Tests | New Vehicle unit/API/browser checks; existing browser tests select the City card and Continue instead of the removed Save button. |

The seven Customer-specific source files were hashed before and after and are unchanged: [hash comparison](../test-results/vehicle-repair-20261110/customer-unchanged.json). Customer association and financial-profile IDs are checked through quotation save and resume. Existing saved work was not reset. Existing migrations and installed seed versions were not replaced.

Selecting a card writes nothing. Continue uses the existing database transaction. The same current unexpired quotation is reused on retries, preserving an existing Finance comparison. A different vehicle creates a new immutable quotation version and invalidates the prior comparison through the existing rules. Stale tabs cannot replace a changed quote. Neither action allocates the permanent DM reference or queues outbound delivery; bank selection and final submission retain those responsibilities.

## Catalogue and startup

| Card | Colour | On-road total |
|---|---|---:|
| Demo Aurora City Comfort | Blue | INR 820,000.00 |
| Demo Meridian Tourer Comfort | Silver | INR 1,020,000.00 |
| Demo Summit Cross Comfort | Red | INR 1,250,000.00 |

No migration or manual database edit is required. Normal startup installs `VEHICLE_CARDS/1` once (five relational rows per demo tenant). Reapplication verifies the checksum and preserves existing prices, effective dates and saved quotations. The two original vehicles remain unchanged.

```powershell
cd D:\DriveMatch
.\Start-DriveMatch.ps1 -Build
```

The rebuilt images have already been started locally. The first startup attempt correctly stopped on stale scanner signatures. Only the DriveMatch scanner was restarted; its normal updater downloaded definitions 28178 (9 November 2026), and `clamdscan --reload` loaded them. The normal startup readiness check then passed. No safety gate was weakened. The updater reported a notification-socket warning, so the explicit reload was necessary in this run; the scanner configuration was not redesigned as part of Vehicle work.

## Evidence

Candidate source SHA-256: `5e20b74fc6e67497a5482fb2492ce5de67197192e54e2cbf5db0f6b3950e226a`. [Candidate manifest](../test-results/vehicle-repair-20261110/candidate-manifest.json) records running image identities, all applied migration checksums and runtime/source matching for web, API and worker. Git contains earlier user changes, so the source manifest identifies this tested worktree more precisely than HEAD alone.

All commands run from `D:\DriveMatch`. Browser tests use local synthetic purchases, one Playwright worker and the existing login. Provider outcomes remain local simulations. Unit and API results are not partner acceptance.

| Check | Command | Result/evidence |
|---|---|---|
| TypeScript | `npm run typecheck` | PASS, exit 0; `typecheck-final.log`. |
| Build/start | `Start-DriveMatch.ps1 -Build -NoBrowser`, then `Start-DriveMatch.ps1 -NoBrowser` after scanner reload | Images built; first readiness exit 1 for stale signatures; final startup exit 0. `build-start.log`, `start-retry.log`. |
| Unit calculations/customer rules/seed validation | `npx tsx --test tests/unit.test.ts tests/customer-identifier.test.ts tests/customer-lookup-match.test.ts tests/presenter-seed.test.ts tests/seed-validation.test.ts tests/vehicle-seed.test.ts` | 21 PASS, exit 0; `unit.log`. |
| VEH01–VEH09 API/database | `npx tsx tests/vehicle-step.ts` | 9 PASS, exit 0; `api/results.json`. |
| Vehicle browsers | `npx playwright test tests/browser/vehicle-step.spec.ts --project=chromium --project=webkit` | 14 PASS, exit 0; `browser/results.json`. |
| Existing Customer browsers | Seven existing Customer/onboarding/presenter spec files, Chromium and WebKit | 64 PASS, exit 0; `customer-regression/results.json`. |
| Existing full journey | `npx playwright test tests/browser/journey.spec.ts --grep 1440 --project=chromium --project=webkit` | 2 PASS, exit 0; `downstream/results.json`. Actual upload/ClamAV/review plus two local deliveries and reopen verified. |
| Architecture/routes | `npm run test:structure` | ARCH01–04 PASS, exit 0; `structure.log`. |
| Source/runtime | `node scripts/candidate-manifest.mjs` | PASS, exit 0; `manifest.log`. |

Evidence folder: [vehicle-repair-20261110](../test-results/vehicle-repair-20261110). Environment variables `DM_TEST_EVIDENCE_DIR` and `PLAYWRIGHT_JSON_OUTPUT_NAME` select the dated subfolders above. The first new API assertion expected a null quote; the existing API omits an unsaved quote. The assertion was corrected to match that established contract before all nine checks passed. An initial restricted-shell route check could not fetch localhost; rerunning with local process access passed. A redundant restricted-shell typecheck was stopped; the final completed typecheck returned exit 0.

VEH01 checks three branch-backed decimal totals; VEH02 verifies no premature reference/delivery; VEH03 covers concurrent quotation save; VEH04 protects an unchanged comparison; VEH05 checks a changed vehicle and invalidation; VEH06 rejects stale replacement; VEH07 covers anonymous/cross-tenant/CSRF/foreign-price denial; VEH08 rejects expired/inactive test prices; VEH09 proves seed reapplication is non-destructive.

Browser coverage includes 390x844, 768x1024, 1024x768, 1440x900 and 1920x1080; keyboard radio selection, no horizontal overflow, each price preview, save-before-navigation, refresh/restored selection, failure/retry, repeated clicks and lost acknowledgments. Screenshots are actual running pages, not design mockups.

Firefox was not rerun in this bounded repair (earlier host launch failure remains historical). Physical tablet/mobile-device tests were NOT_RUN. Full T01–T40, load, backup/restore and partner acceptance were not rerun or claimed. No live service, additional role screen or production deployment was introduced.
