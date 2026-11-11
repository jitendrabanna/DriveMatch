# Simplified Customer screen — 5 November 2026

Workspace **D:\DriveMatch**; verified running URL **http://localhost:7180**. Local simulated-data demonstration only.

## Result

**New application → Customer Details → enter an identifier and press Enter → Customer Profile + Financial Summary — Simulated → Continue to Vehicle.**

Before successful lookup, the screen contains one input and: “Enter a customer identifier to view their details.” No customer or financial figures are preselected, and Continue is absent. Loading and actionable errors remain. Input changes clear the previous result; duplicate/stale-response protection is unchanged.

The extra Retrieve customer button and sample-number panel are removed. The input exposes a Search action hint for software keyboards and retains 16px text/48px height. Sample identifiers remain documented in DEMO_GUIDE.md. Asha's sample mobile is **0000000001**, Aadhaar **000000000001**, PAN **DEMOA0001A**.

New and saved Customer views reuse the same profile and financial-summary component. Missing values remain Not supplied; genuine zero remains zero. On the saved Customer step, the heading is Customer Details with a compact purchase reference/save time instead of the technical save banner, scenario code and duplicate customer/status heading. The existing edit/history section stays collapsed until selected. Declared corrections retain their version label; saving still uses the original profile-version API and reason field. No new editing workflow or master overwrite was introduced.

Branding, staff/branch context, navigation, error/offline handling and the small synthetic indicator remain. Cards stack at narrow/portrait widths and sit beside each other on wider layouts. Later Vehicle, Finance, Documents, Review, dashboard and recipient-sharing behavior are unchanged.

## Files and candidate

Only four runtime files changed from the preceding onboarding candidate:

- `web/app/customer-lookup.tsx`: single-input/empty-state presentation and post-lookup continuation.
- `web/app/customer-profile-fields.tsx`: shared Customer Profile / Financial Summary — Simulated layout.
- `web/app/workspace.tsx`: saved Customer heading/summary; existing editing form retained.
- `web/app/globals.css`: scoped Customer layout rules.

No backend, migration, seed, dependency, provider or business configuration change. No reset/deletion; existing saved work is retained. Browser tests create synthetic purchases and change only their own isolated customer copies when testing editing.

Final source/runtime SHA-256: `5573e167f90e224d99e036123ac36463f13c9e0f710f52a684c1add37d80c172`. API, worker and web fingerprints match. Base Git commit `c6bc07db0caa373184b5fa07d1a1817b67eee15e`, with existing uncommitted work preserved. Migrations 001–009; PHASE1/v1 + CUSTOMER_LOOKUP/v1 unchanged. Exact image/source/migration identities: `test-results/customer-screen-20261105/candidate-manifest.json`.

## Executed verification

All final commands below exited **0**. **38 distinct browser cases passed**; none failed or skipped in these selected runs. This is affected regression, not the full historical acceptance suite.

| Check | Actual result | Evidence |
|---|---|---|
| `npm run typecheck` | PASS | `test-results/customer-screen-typecheck-20261105.log` |
| `Start-DriveMatch.ps1 -Build -NoBrowser` | PASS; canonical URL ready | `test-results/customer-screen-build-20261105.log` |
| Customer browser command below | 34 PASS | `test-results/customer-screen-20261105/browser-customer.json` |
| Journey/resume/tablet command below | 8 PASS: 4 additional cases + 4 tablet repeats | `test-results/customer-screen-20261105/browser-journey.json` |
| Final tablet smoke command below | 2 repeated cases PASS | `test-results/customer-screen-20261105/browser-final-smoke.json` |
| `node scripts/candidate-manifest.mjs` | Runtime/source match PASS | Candidate manifest above |
| `git diff --check` | PASS | `test-results/customer-screen-diffcheck-20261105.log` |

```powershell
$env:DM_TEST_EVIDENCE_DIR='test-results/customer-screen-20261105'
npx playwright test tests/browser/customer-profile.spec.ts tests/browser/customer-lookup.spec.ts tests/browser/customer-lookup-race.spec.ts tests/browser/onboarding-simplification.spec.ts --project=chromium --project=webkit --max-failures=1
npx playwright test tests/browser/customer-profile.spec.ts tests/browser/journey.spec.ts tests/browser/dashboard.spec.ts --project=chromium --project=webkit --grep 'layout at (768x1024|1024x768)|presenter journey 1440x900|Saved purchase reopens' --max-failures=1
npx playwright test tests/browser/customer-profile.spec.ts --project=chromium --project=webkit --grep 'layout at 768x1024' --max-failures=1
```

Coverage includes:

- Empty New Application and an existing draft without a retrieved profile show no default customer/financial values or Continue action.
- Exact headings, no extra lookup/sample controls, no Customer technical save banner/scenario code, one input, keyboard Enter/Tab/focus and touch-target dimensions.
- Stored contact/profile amounts; unknown versus zero; existing editable version history/corrections and safe text rendering.
- Same customer/profile for all three normalized identifiers, duplicate Enter, stale-response ordering and profile-loading failure/retry.
- Removed OTP/role-play calls remain absent; current simulated retrieval can resume after refresh/sign-out.
- Full Chromium/WebKit journeys complete document upload/scan/review, separate dealer/bank sharing, offline-submit refusal and two persisted local deliveries.

Customer layouts were exercised in both engines at **390×844, 768×1024, 1024×768, 1440×900 and 1920×1080**. Tablet empty/populated screenshots were visually inspected. Screenshots are in `test-results/customer-screen-20261105/`: `*-empty-*.png`, `*-profile-*.png`, `*-saved-*.png` and `journey-screens/`. Logs: `test-results/customer-screen-browser-20261105.log`, `customer-screen-journey-20261105.log`, `customer-screen-final-smoke-20261105.log`.

The main 38-case evidence ran against source `59504b04fda66345424fb0a7b8ef6f548b5abf629e17d4b425669f4ddd98d0c3`; its manifest is retained as `candidate-before-whitespace.json`. Final diff checking identified an extra blank line at the stylesheet's end. Removing that blank line was the only subsequent runtime-file change. The application was rebuilt, fingerprints rechecked and both tablet smoke cases rerun on the final hash above. The full 38 cases were not repeated solely for this whitespace cleanup. Tablet screenshot repeats also correct capture scroll position so the sticky header does not cover the headings in full-page evidence.

## Limits

No live services were used. Firefox, physical tablets/phones, load, independent security, dedicated restart/backup-restore and the full T01–T40 suite were not rerun. Browser viewport coverage does not certify physical-device behavior. Prior evidence remains historical; the backend's source is unchanged by this presentation repair.
