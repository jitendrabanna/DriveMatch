# Vehicle implementation completion report — 10 November 2026

Implemented in the existing `D:\DriveMatch` checkout. Local application: `http://localhost:7180`. Scope ends at the existing Vehicle-to-Finance handoff. This report consolidates the completed Vehicle repairs; no Finance-specific repair or new production integration is included.

## Delivered behavior

1. Vehicle displays three compact, accessible radio cards with local colour-matched illustrations and database-backed brand, model, variant and colour labels. Whole-card clicks and keyboard radio selection work. The layout adapts to tablet, desktop and narrow screens.
2. Choosing a car automatically requests a read-only quotation from the existing authenticated backend. The displayed components and validity belong to that exact selection. Loading, failure, late responses and expiry cannot enable continuation with an old quote.
3. **Continue to Finance** is the only finishing action. It locks the selection, saves through the existing server transaction, awaits the save receipt, verifies the authoritative saved customer/purchase/quote ID and version, updates state, and then opens Finance with the saved on-road total.
4. A failed save or failed confirmation read stays on Vehicle with the selected car, quotation and focused retryable error. Repeated clicks and response-loss retries reuse the same unchanged quotation; a real revision creates the next version with existing invalidation rules.
5. Returning or reopening restores the exact saved authorized choice. A saved choice remains represented even when it falls outside the four-card display limit. Historical unavailable prices cannot be resaved as current prices.
6. Vehicle changes retain the existing customer, purchase, DM reference, lead-creation time, status, quote history and original document evidence. The reproduced `LEAD_CREATED` → `QUOTED` regression was fixed. Existing stale-comparison/checklist/sharing invalidation and submitted/withdrawn edit guards remain.
7. The separate Save vehicle quotation button, fictional-catalogue paragraph and Simulated catalogue suffix are removed. **Valid until** and its existing rules remain. No customer, final reference or outbound delivery is created by previewing or saving a vehicle quotation.

## Implementation files affected by the Vehicle repair series

This is the Vehicle-specific inventory, not every dirty file in the checkout. Earlier unrelated user changes were preserved.

| Files | Implemented responsibility |
|---|---|
| `web/app/vehicle-step.tsx` | Cards, local thumbnail fallback, automatic preview, loading/error/expiry handling, selection lock, single-flight Continue and retained failed-save preview. |
| `web/app/vehicle-options.ts` | Authorized/current choices and retention of the exact saved vehicle within the display limit. |
| `web/app/workspace.tsx` | Vehicle invocation and save → authoritative read → state update → Finance navigation; stage lock while Vehicle saves. Customer/Finance business functionality was not redesigned. |
| `web/app/globals.css` | Vehicle card grid, selection/focus styling, compact layouts and quote validity wrapping. |
| `api/src/modules/catalogue/controller.ts` | Authenticated read-only quote-preview route alongside the existing quote save route. |
| `api/src/modules/catalogue/service.ts` | Catalogue details/totals, preview calculation, exact save, unchanged-quote reuse and preservation of an existing lead's status. |
| `api/src/modules/catalogue/quotation-values.ts` | Shared decimal component/total calculation, quote equality and validity handling. |
| `api/src/modules/catalogue/preview-proof.ts` | Signed preview binding to session, branch, purchase and source price; rejects mismatched/tampered/stale previews. |
| `api/src/modules/catalogue/vehicle-view.ts`, Vehicle fields in `api/src/modules/application/service.ts` | Restore the saved branch-authorized vehicle without changing its historical quote. |
| `api/src/shared/purchase-transaction.ts` | Preserve existing authorization/locking while allowing safe recognition of unchanged quote retries. |
| `api/src/bootstrap.ts`, `api/src/vehicle-seed.ts`, `seeds/vehicle-cards-v1.json` | Validated, repeatable additive third vehicle seed. |
| `api/src/shared/openapi.ts`, `tests/contracts/phase1-routes.json`, `docs/API_CONTRACT.md` | Document and verify the quote preview/save contract. |
| `scripts/candidate-manifest.mjs` | Include local public images in the tested runtime/source fingerprint. |

Added/updated verification files: `tests/vehicle-step.ts`, `tests/vehicle-preview.ts`, `tests/vehicle-records.ts`, `tests/vehicle-seed.test.ts`, `tests/vehicle-options.test.ts`, `tests/quotation-values.test.ts`, and the corresponding four `tests/browser/vehicle-*.spec.ts` files. Existing browser journeys were adapted to the card/Continue interaction. Presenter instructions, status, traceability and individual Vehicle reports were updated.

## Images, catalogue and migrations

Three local SVG assets were added:

- `web/public/vehicles/city-blue.svg`
- `web/public/vehicles/tourer-silver.svg`
- `web/public/vehicles/cross-red.svg`

They are generic illustrations for the catalogue names, with an inline SVG fallback. No external image request or real-manufacturer association is required.

The original **Demo Aurora City Comfort Blue** (₹8,20,000) and **Demo Meridian Tourer Comfort Silver** (₹10,20,000) entries were reused. The additive `VEHICLE_CARDS/1` seed adds **Demo Summit Cross Comfort Red** (₹12,50,000): brand, branch-brand mapping, model, variant and price rows. Startup records a checksum and installation receipt; reapplication does not overwrite existing records or extend their dates. These are synthetic database prices.

**No Vehicle migration was added. No manual migration, seed or reset command is required now.** Existing Customer migrations were not replaced. The build/start command used during verification was `Start-DriveMatch.ps1 -Build -NoBrowser`; it has already been executed successfully. Ordinary restarts retain saved work.

## Executed checks and evidence

The latest acceptance run is `test-results/vehicle-acceptance-20261110/`, with the [A–H acceptance matrix and exact commands](VEHICLE_ACCEPTANCE_20261110.md). Results below belong to that executed run; older runs are not added to its totals.

| Check | Actual result |
|---|---|
| Vehicle browser cases | 38 PASS in Chromium/WebKit |
| Existing Customer saved-state/handoff cases | 12 PASS in Chromium/WebKit |
| Full presenter journeys, used only as compatibility regression | 2 PASS in Chromium/WebKit |
| API/database groups: VEH01–09, PRE01–08, REC01–07 | 24 PASS |
| Decimal/validity/option units | 10 PASS |
| Type checking | PASS, exit 0 |
| Build/start and runtime/source match | PASS, exit 0 |
| Architecture/API contracts | ARCH01–04 PASS after startup |
| Firefox | 26 attempts fail at browser launch, before application assertions; acceptance BLOCKED |

Browser total: **78 attempted, 52 passed, 26 Firefox launch failures**. The Firefox error is `browserType.launch: spawn UNKNOWN`; its executable exists, but it cannot launch in this test environment. This is a verification limitation, not evidence of passing or failing Vehicle application assertions in Firefox. The first localhost API-contract attempt also failed before startup; the post-start rerun passed. Original failure logs are retained.

Actual screenshots were inspected at 768×1024 and 1440×900. Automated Chromium/WebKit layout checks also cover 390×844, 1024×768 and 1920×1080. Physical tablets/phones were not tested. No live-provider, load, recovery or whole-application production acceptance is claimed.

Source SHA-256: `075dd1f6d8d732a0f5cb5ccabc82dbb334ef2c612ec7c69f135c5764d401bbb0`. The final completion check re-read the running web/API/worker source and applied migration identities: they still match the tested candidate (`completion-check.json`, exit 0). The full suites were not rerun merely to write this report because no implementation changed. The checkout remains uncommitted; its source manifest identifies the candidate beyond Git HEAD.

## Remaining issues and stopping point

**No known issue prevents the save-and-continue flow in the tested Chromium/WebKit environments.** A valid authorized current quote saves and opens Finance; failures and expired quotes remain safely on Vehicle with recovery instructions.

Firefox launch troubleshooting/rerun and named physical-device acceptance remain outstanding. They are not marked complete. Customer-specific source, existing reference/document associations and downstream business rules were preserved. Implementation stops at handing the saved vehicle quotation to Finance; Finance-specific repairs await the user's next instruction.
