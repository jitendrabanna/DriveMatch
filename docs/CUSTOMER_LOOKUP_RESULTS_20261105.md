# Customer lookup repair — 5 November 2026

**Current follow-up:** [Same-screen profile and asynchronous request safety](CUSTOMER_LOOKUP_ASYNC_RESULTS_20261105.md) records the latest implementation, candidate and 20 browser passes. The sections below retain the earlier repair/introduction evidence.

## Customer Details introduction — 5 November 2026

The owner's exact follow-up copy is now live: Dashboard **New application** goes directly to **Customer Details**, with one input labelled **Mobile Number / Aadhaar Number / PAN Number**, placeholder **Enter customer identifier and press Enter**. The redundant lookup heading/intro paragraph are removed. No old Customer path/Scenario dropdown, introductory Save draft button, journey panel or visible SC01 selection appears. Branding, staff/authorized branch context, navigation and the small demo badge remain. Optional sample numbers stay collapsed; Enter and the existing Retrieve customer action both work.

Changed only `web/app/workspace.tsx`, `web/app/customer-lookup.tsx` and the affected browser assertions for this follow-up; no backend, migration, data or later workflow change. Rebuilt/restarted only the DriveMatch web service. `npm run typecheck`, Docker web build/recreate, and `npx playwright test tests/browser/customer-lookup.spec.ts --project=chromium --project=webkit --grep "Enter key" --max-failures=1` all exited 0. Six browser cases passed: exact copy/direct navigation, old controls absent, invalid lookup recovery, all three identifier types, profile/Vehicle continuation, reload and logout. Actual desktop/narrow screenshots were visually checked. Physical devices and broader backend suites were not rerun for this wording/layout-only follow-up.

Evidence: `test-results/customer-details-20261105/browser.json`, `summary.json`, `*-lookup-*.png`; build/browser logs `test-results/customer-details-build-20261105.log` and `customer-details-browser-20261105.log`. Earlier lookup test evidence remains in its original directory.

Implemented in the existing `D:\DriveMatch` checkout. Local URL: **http://localhost:7180**. Mode: **DEMO / LOCAL_SIMULATOR**. No live identity, RBI, CIBIL, Aadhaar, PAN or mobile service is connected.

## Try it

1. Refresh the app (Ctrl+F5), sign in as usual, and select **New application**.
2. Enter **0000000001** and press **Enter**. **Retrieve customer** does the same operation.
3. Asha's customer and financial profile appears. Select **Continue to vehicle**.

Any one of these seeded sample values finds the same customer:

| Customer | Mobile | Aadhaar | PAN |
|---|---|---|---|
| Asha | 0000000001 | 000000000001 | DEMOA0001A |
| Esha | 0000000005 | 000000000005 | DEMOA0005A |

Use **Sample customer numbers** for all eleven fictional profiles. Leading zeroes are intentional; these are not real identifiers. An unknown number shows a clear error and creates no purchase. Repeating a number under **New application** reuses its saved lookup customer but creates a separate purchase. A retry of the same request does not create another purchase.

## Change and boundaries

New Application has a single lookup form. Customer shows address/employment, net/other income, existing loan EMI, obligations and illustrative credit score, with an optional collapsed profile editor/history. Scenario selection, profile role-play, code verification and identity-simulation controls are absent from these two screens.

The API records a server-managed simulated lookup receipt; it does not manufacture verification or consent. Existing profile edits remain versioned. Older drafts can use a matching sample number for their own customer; a mismatch cannot reassign the purchase. Recorded refusals and submitted/withdrawn purchases remain protected. Existing historical customers are not merged into the newly reusable lookup customers.

Vehicle, Finance, Documents, Review and Dashboard business behavior is unchanged. The small compatibility check accepts a scoped lookup receipt for demo profile readiness. Exact file review and separate dealer/bank sharing are still required before submission. The new screen uses ordinary SC01 transport; API-only negative scenarios remain available for regression tests.

New additive migration: `009_customer_lookup.sql`; unchanged earlier migration checksums. New `CUSTOMER_LOOKUP/v1` seed: 33 fictional identifier mappings per tenant. Forced tenant RLS, current membership/branch checks, CSRF and no-store responses remain in place. No real submitted identifier is retained in lookup rows or audit; only exact known sample hashes can match.

## Candidate and execution evidence

- Source/worktree SHA-256: `3d9a729ee5aa7dce9fc927a19957745dda75f378894450059cec1ac4fb272ae4`.
- Base Git commit: `c6bc07db0caa373184b5fa07d1a1817b67eee15e`. Changes are not committed; the source manifest identifies the tested worktree.
- Runtime API, worker and web matched source; image/migration hashes: `test-results/customer-lookup-20261105/candidate-manifest.json`.
- PostgreSQL migration ledger 001–009; existing PHASE1/v1 and recipient policy data retained.
- New lookup full-cycle test: `DM-2026-000631` / application `30a96b90-1981-4f8e-af27-6b614cae4705`.
- Its frozen snapshot: `307b2fa9d4df0e9f273b1799a7b1d126d919174cfcdc70a1413044c2e7ce4b7c`.

| Command / suite | Actual result | Evidence |
|---|---|---|
| `Start-DriveMatch.ps1 -Build -NoBrowser` | PASS, exit 0; additive upgrade and five-service startup | `test-results/customer-lookup-build-20261105.log` |
| `npm run typecheck` | PASS, exit 0 | API and web TypeScript checked during implementation and final review |
| `npm test` | PASS, exit 0; 4 calculation tests | Golden fixture, zero interest, money/rate boundaries unchanged |
| `npx tsx tests/customer-lookup.ts` | PASS, exit 0; 8 test groups LOOKUP01–08 | `test-results/customer-lookup-20261105/api.json` |
| `npm run test:api` | PASS, exit 0; 15 existing regression groups | `test-results/customer-lookup-20261105/legacy-api.json` |
| `npm run test:structure` | PASS, exit 0; 4 architectural/API checks | `test-results/customer-lookup-20261105/structure.json` |
| `playwright test customer-lookup.spec.ts` (Chromium/WebKit lookup cases) | PASS, exit 0; 6 cases at 390×844, 768×1024, 1440×900 | `test-results/customer-lookup-20261105/browser-lookup.json` |
| `playwright test journey.spec.ts --grep 1440x900` (Chromium/WebKit) | PASS, exit 0; 2 full journeys | `test-results/customer-lookup-20261105/browser-full-journey.json` |
| `playwright test customer-lookup.spec.ts dashboard.spec.ts --grep 'profile correction\|Saved purchase reopens'` (Chromium/WebKit) | PASS, exit 0; 4 cases | `test-results/customer-lookup-20261105/browser-edit-reopen.json` |

Browser commands used `npx`, project flags `--project=chromium --project=webkit`, and `--max-failures=1` on final reruns. There are **12 passing browser cases** in these three separate reports. Original T IDs were not renumbered. Old T04/T05 code tests remain API regression; their controls are intentionally removed from the current onboarding UI. The old API reporter's hard-coded migration label says 001–007; the actual runtime manifest and upgrade ledger above identify 001–009 for this run.

LOOKUP01–08 verify all identifier types, normalization, separate purchases, concurrent idempotency, unknown/malformed data, authentication/CSRF/tenant denial, wrong-customer/stale-version rejection, profile corrections/unknown preservation, refusal, exact document review, separate sharing, concurrent submit, exactly two local deliveries and RLS/master write restrictions. Full journeys exercise actual PDF upload, ClamAV processing, human-review UI, offline submission refusal, reload and logout. The profile editor's literal-XSS rendering test uses its own customer copy rather than changing Asha's reusable profile.

Initial test-harness errors were corrected: an audit-column name, the existing plus-prefixed button locator, Next.js's second alert element, asynchronous focus timing, and a leftover scenario-option assertion. Earlier failed/interrupted attempts are preserved as `*attempt*` / `*interrupted*` files under the evidence directory; they are not reported as passes. Runtime code was not weakened to satisfy these assertions.

Screenshots of the actual app: `test-results/customer-lookup-20261105/*-profile-*.png` and `journey-screens/`. Desktop and narrow profile screenshots were visually inspected; no horizontal overflow was detected by the browser checks.

## Restart verification

`npx tsx tests/customer-lookup-restart.ts capture`, `Start-DriveMatch.ps1 -NoBrowser`, and `npx tsx tests/customer-lookup-restart.ts verify` all exited 0. **LOOKUP09 PASS:** the same customer/profile/provenance, purchase reference, exact document versions/hashes, frozen snapshot and successful destination receipt/attempt counts survived restart and idempotent seed reapplication. Evidence: `test-results/customer-lookup-20261105/before-restart.json` and `restart.json`. No working-dataset restore or deletion was performed.

## Remaining acceptance limits

Firefox and physical Android/iPad testing were not run for this repair. Desktop viewport emulation is not physical-device acceptance. No new load, independent security, off-device restore or real-provider acceptance is claimed. The historical full T01–T40 register has not been wholly rerun; the results above are the affected regression for this bounded repair. User-created leads, permissions and documents were not approved or submitted by these tests; test journeys created their own synthetic purchases.
