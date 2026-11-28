# Vehicle selection repair — 27 November 2026

Implemented in `D:\DriveMatch` and verified at **http://localhost:7180**. Installed web build: `JV4i3-2-w46f3TxmRA3Nd`. Scope ends at the existing Finance handoff. Existing Customer, Finance, Documents, Review, dashboard and shell behavior is retained.

## What changed

- Compact Vehicle context, five-step navigation, two aligned panels and the existing bottom action bar. At 1366×768 and 100% zoom, document height is 768 px; action bar starts at y=674.25 and ends at y=742.5, matching Customer. At smaller viewports content scrolls normally.
- Three horizontal vehicle rows per page. First page: Creta, City, Swift. Second: Brezza, Dzire, Baleno. Pagination and totals derive from authorized database records.
- Native exclusive vehicle radios; independently usable colour/fuel buttons. Prospective configurations on unselected rows never change the active selection. Changing an active configuration fetches its exact price preview. Unsupported combinations are disabled.
- Local photorealistic colour images; two-line INOFICIA / DriveMatch branding appears on physical plates only. No added branding blocks in rows or quotation.
- Centered native modal with matching colour images, zoom in/out, fit/reset and a scrollable zoom viewport. Escape closes; Tab/Shift-Tab stay inside; closing returns focus to the preview button. Opening, zooming or changing an unselected preview never saves or selects a car.
- The existing server preview proof, expiry, branch authorization and quote-save lifecycle remain in force. Pending/failed/mismatched/expired previews cannot continue. Continue waits for persistence and authoritative confirmation; lost-response retry reuses the same quote.
- Quotation component values remain server-sourced decimal strings. Unsaved previews show no invented saved version/date; Quoted is shown only when the existing saved quote provides it. Valid until uses Asia/Kolkata. Nothing creates a final DM reference until explicit bank selection.

## Source and data files

| Files | Purpose |
|---|---|
| `web/app/vehicle-step.tsx` | Rows, local prospective choices, pagination, quote state, back and continue |
| `web/app/vehicle-options.ts` | Authorized configuration grouping and exact colour/fuel resolution |
| `web/app/vehicle-preview.tsx` | Local image fallback, swatches, accessible zoom modal |
| `web/app/vehicle-layout.css` | Vehicle-only compact/responsive styling |
| `web/app/workspace.tsx`, `layout.tsx` | Compact Vehicle context, back callback and stylesheet import |
| `migrations/012_vehicle_catalogue_presentation.sql` | Nullable display order, image path and colour swatch metadata; existing RLS and identities retained |
| `seeds/vehicle-catalogue-v1.json`, `api/src/catalogue-seed.ts`, `bootstrap.ts` | Strictly validated additive catalogue pack with deterministic IDs, installation-relative validity and checksum-protected idempotent import |
| `api/src/modules/catalogue/service.ts`, `vehicle-view.ts` | Expose authorized presentation metadata and existing saved quotation date |
| `web/public/vehicles/catalogue/*.webp` | Twelve local image assets, approximately 1.37 MB total |
| `tests/vehicle-options.test.ts`, `vehicle-catalogue.test.ts`, `tests/browser/vehicle-layout.spec.ts` | Configuration/data integrity and end-to-end regression coverage |
| Existing `tests/browser/customer-layout.spec.ts`, `finance-step.spec.ts`, `scenery.spec.ts` | Select the new Swift instead of legacy City in existing journeys; both retain the same illustrative ₹820,000 total |

Customer code, finance calculations, authentication, branch permission checks, document review and outbound delivery code were not changed. Source comparison additionally verified the exact existing `saveVehicleAndContinue`, `saveFinanceInputs` and `uploadFile` handlers against the pre-task baseline. Twenty-four installed source/asset files match the workspace by SHA-256.

## Catalogue and asset provenance

The pack adds 33 records per existing seeded tenant: three brands/branch mappings, six models, seven powertrain variants and fourteen colour/fuel prices. Only the main authorized branch gets these entries. Fourteen price configurations share twelve colour images; Creta offers both Petrol and Diesel manual configurations. Other listed models offer Petrol manual only.

| Model / model year | Variant | Colours | Synthetic on-road total |
|---|---|---|---|
| Hyundai Creta / 2026 | SX Premium · Manual | Atlas White, Titanium Black | Petrol ₹1,770,000; Diesel ₹1,890,000 |
| Honda City / 2026 | V · Petrol Manual | Lunar Silver Metallic, Obsidian Blue Pearl | ₹1,470,000 |
| Maruti Suzuki Swift / 2026 | VXi · Petrol Manual | Luster Blue, Pearl Arctic White | ₹820,000 |
| Maruti Suzuki Brezza / 2026 | ZXi · Petrol Manual | Splendid Silver, Pearl Arctic White | ₹1,220,000 |
| Maruti Suzuki Dzire / 2026 | ZXi · Petrol Manual | Alluring Blue, Arctic White | ₹970,000 |
| Maruti Suzuki Baleno / 2025 | Zeta · Petrol Manual | NEXA Blue, Arctic White | ₹920,000 |

Manufacturer configuration references checked on 27 November 2026: [Hyundai Creta features](https://www.hyundai.com/in/en/find-a-car/creta/features), [Creta brochure](https://www.hyundai.com/content/dam/hyundai/in/en/data/brochure/creta.pdf), [Honda City brochure](https://www.hondacarindia.com/web-data/brochures/pdfs/01052026_City_Brochure_1may26.pdf), [Swift brochure](https://marutisuzuki.scene7.com/is/content/maruti/Swift-Brochurepdf), [Brezza brochure](https://www.marutisuzuki.com/content/dam/msil/arena/in/en/assets/cars/brezza/vxi-at/documents/Maruti_Suzuki_Brezza_Brochure.pdf), [Dzire brochure](https://www.marutisuzuki.com/content/dam/msil/arena/in/en/assets/cars/dzire/brochures/Dzire_brochure_Vertical.pdf), [2025 Baleno brochure](https://www.nexaexperience.com/content/dam/msil/nexa/in/en/assets/cars/baleno/documents/NEXA-Baleno-Brochure.pdf). These support model/variant/fuel/colour metadata, **not** the demonstration prices. The Baleno is deliberately a 2025 catalogue model, not a claim about the latest facelift.

Artwork was generated with the built-in imagegen tool, then encoded as local WebP using the existing Sharp dependency. It is synthetic visualization, not manufacturer-certified photography or an exact equipment specification. Full prompts and original generated-image paths: [vehicle-artwork-prompts.json](vehicle-artwork-prompts.json). Files: `creta-white.webp`, `creta-black.webp`, `city-silver.webp`, `city-blue.webp`, `swift-blue.webp`, `swift-white.webp`, `brezza-silver.webp`, `brezza-white.webp`, `dzire-blue.webp`, `dzire-white.webp`, `baleno-blue.webp`, `baleno-white.webp`.

Old fictional catalogue rows are not renamed or deleted. New browsing uses the expanded ordered catalogue when available; the exact authorized saved legacy vehicle is added to the list/page when reopening an old purchase. No manufacturer photograph is falsely assigned to an old fictional model: those records use the explicit Image unavailable fallback. Their existing quotation and continuation were tested successfully.

## Installation and preservation

Already applied locally; the user does not need to run a reset or seed command. Normal startup continues through `Start-DriveMatch.ps1`. For another checkout with the existing private configuration, the exact non-destructive update sequence is:

```powershell
Set-Location D:\DriveMatch
docker compose build api web
docker compose run --rm --no-deps -T -v D:/DriveMatch/.local/bootstrap.json:/run/bootstrap.json:ro api node dist/bootstrap.js
docker compose up -d --no-deps api web
```

No volume removal, application reset, password/key change or live integration was performed. Database fingerprints before/after migration verified all existing applications, quotations and old price contents unchanged. Reapplying the seed left all price records and effective dates unchanged. Browser testing created only local synthetic drafts/leads and fixture documents; it did not perform final outbound submissions.

## Executed verification

| Check | Actual result | Evidence under `test-results/vehicle-layout-20261127/` |
|---|---|---|
| `npm run typecheck` | PASS | `typecheck-final.log` |
| `docker compose build api web` and final web rebuild | PASS: API TypeScript + Next production build | `docker-build.log`, `web-build-accepted.log` |
| `npx tsx --test tests/vehicle-options.test.ts tests/vehicle-catalogue.test.ts tests/vehicle-seed.test.ts tests/workflow-progress.test.ts` | 12 PASS, 0 FAIL | `unit.log` |
| `npx tsx tests/vehicle-preview.ts` | PRE01–PRE08: 8 PASS, 0 FAIL | `api-preview.log`, `api-preview/results.json` |
| Vehicle acceptance, Chromium + WebKit | 28 PASS, 0 FAIL | `acceptance.json`, `acceptance.log` |
| Existing Customer / Finance / customer-to-Review Chromium regression | 16 PASS, 0 FAIL | `regression.json`, `regression.log` |
| Dashboard filtering and Resume/View Chromium regression | 2 PASS, 0 FAIL | `dashboard.json`, `dashboard.log` |
| Migration preservation and seed reapplication | PASS | `before-migration.json`, `after-migration.json`, `preservation.log`, `seed-repeat.log` |
| Installed code/assets and unchanged handlers | PASS | `installed-source.json` |
| `git diff --check` | PASS | No whitespace errors |

Browser commands used the repository Playwright configuration, `PLAYWRIGHT_BROWSERS_PATH=D:\Caches\drivematch-playwright`, scoped output folders and `PLAYWRIGHT_JSON_OUTPUT_NAME`. Main acceptance command: `npx playwright test tests/browser/vehicle-layout.spec.ts --project=chromium --project=webkit`. Regression command selected `CUSLAY|FIN_UI|persisted customer-to-review|KPI|toolbar` from the existing customer-layout, finance-step, dashboard-controls and scenery specs; a separate dashboard run selected `DASHCTL02|DASHCTL04`.

VEHLAY01 covers six viewports: 1366×768, 1920×1080, 1024×768, 768×1024, 390×844 and 1280×600. VEHLAY02–09 cover exact configuration/quote synchronization, prospective preview isolation, focus trapping/return, late/failed responses, save lock/retry/restore, expiry/mismatch/image failure, legacy quote restoration, Finance/bank selection into Documents, lost confirmation response, and enlarged-text/small-viewport reflow. Both engines passed every case. No final submission was triggered.

Initial development runs detected overflow at 1366×768 and modal Tab escape (including WebKit's different button-focus behavior); both were corrected. Those earlier failure artifacts remain in `browser-first/` and `browser-final/`, separate from the all-passing `acceptance/` run. They are not counted as final passes.

## Screenshots and limits

- Main: `accepted-screenshots/chromium-vehicle-1366-768.png`
- Enlarged preview/plate/colour choices: `accepted-screenshots/chromium-preview.png`
- Desktop: `accepted-screenshots/chromium-vehicle-1920-1080.png`
- Tablets: `accepted-screenshots/chromium-vehicle-1024-768.png`, `accepted-screenshots/webkit-vehicle-768-1024.png`
- Narrow/reflow: corresponding 390×844 and `*-reflow-preview.png` files.

No functional blocker remains in the requested Vehicle-to-Finance handoff. Firefox, a named physical tablet, and native browser-toolbar zoom were not exercised in this increment. Small-viewport reflow and increased text size were exercised; these are not claimed as native browser-zoom tests. There is no lint script in package.json. This report does not reclassify historical full-release or physical-device acceptance gates.
