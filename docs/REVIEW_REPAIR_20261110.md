# Screen 5 Review repair — 10 November 2026

Workspace: `D:\DriveMatch`. Local URL: **http://localhost:7180**. Mode: **DEMO / LOCAL_SIMULATOR** only.

## What the salesperson does

1. Open the saved purchase and select **Review**.
2. Check its customer, reference, quotation, selected bank, loan details and exact files.
3. If a check appears, click it to return to the required step. For a missing/unconfirmed document, open **Documents → Review exact version → Confirm exact version and purchase**. Document safety and matching remain mandatory.
4. When **All current submission checks pass** appears, click **Submit to Dealer CRM** once.
5. The saved submission opens. Follow the Dealer CRM / DMS and selected-bank delivery cards. A local simulator receipt is not a loan sanction.

There are no **Accept dealer sharing**, **Accept bank sharing** or **Decline** controls on Review. No invisible customer-sharing choice is required. The instruction to preserve the delivery mechanism is implemented by retaining both existing independent local destinations; the sentence next to the button names both. This is not a CRM-only routing change.

## Implementation

| File | Change |
|---|---|
| `web/app/workspace.tsx` | Review summary and linked checks, single final action, synchronous duplicate-click guard, offline/locked/busy denial, navigate only after a valid saved receipt. Only the Review region and its submission handler changed relative to the pre-task file. |
| `api/src/modules/outbound/service.ts` | Local preflight excludes separate customer-sharing prerequisites. Final submission revalidates saved evidence and scope, freezes one snapshot and exactly two deliveries atomically. Worker checks the exact new authorization and current staff permission before unsent delivery. Legacy sharing endpoint and historical snapshot grant checks remain. |
| `api/src/modules/outbound/demo-authorization.ts` | Validates server-authenticated local presenter intent against exact author, evidence scope and recipient set. It is explicitly not customer consent. |
| `api/src/modules/audit/service.ts` | Allows only the fixed local authorization-basis label through audit redaction. |
| `tests/review-authorization.test.ts`, `tests/review-step.ts`, `tests/browser/review-step.spec.ts` | Unit, persisted API/worker and browser checks for the revised contract. |
| `tests/browser/journey.spec.ts` | Existing full journey now uses one Review submission action and verifies that offline submission is disabled. |
| `docs/API_CONTRACT.md`, `docs/DECISIONS.md`, `docs/DEMO_GUIDE.md`, status/results/traceability | Current contract, presenter instructions and evidence. Historical reports remain available. |

No dependency, seed, schema migration or catalogue change. New immutable snapshot objects use `phase1-v3` and include `submissionAuthorization` with basis `LOCAL_DEMO_STAFF_SUBMISSION`, server actor, scope hash and recipients. The existing snapshot row records `created_by`; its customer-sharing-consent columns are NULL. No GRANTED customer consent, mobile verification or live KYC is fabricated. Old snapshots and successful receipts remain unchanged.

The existing DEMO/LOCAL_SIMULATOR, loopback-origin, tenant/branch/session/permission, recipient allowlist, clean original hash, review/match and endpoint guards remain enforced. Withdrawal still stops unsent delivery. Accepted-but-unacknowledged receipts are reconciled before another send; the successful destination is never repeated to repair the other.

## Executed checks

Evidence root: `test-results/review-repair-20261110/`.

| Check | Command / evidence | Result |
|---|---|---|
| TypeScript | `npm run typecheck` | PASS, exit 0 |
| Build/start/readiness | `./Start-DriveMatch.ps1 -Build -NoBrowser` → `build.log` | PASS, exit 0; no reset |
| Unit regression | `npx tsx --test tests/review-authorization.test.ts tests/unit.test.ts tests/finance-inputs.test.ts tests/quotation-values.test.ts tests/vehicle-options.test.ts` | 18 PASS, exit 0 |
| API/database/worker | `npx tsx tests/review-step.ts` with `DM_TEST_EVIDENCE_DIR=test-results/review-repair-20261110/api` → `api/results.json`, `api.log` | 10 groups PASS, exit 0 |
| Initial focused browsers | `npx playwright test tests/browser/review-step.spec.ts --project=chromium --project=webkit` → `browser/results.json` | 12 PASS, exit 0 |
| Final focused + full journeys | `npx playwright test tests/browser/review-step.spec.ts tests/browser/journey.spec.ts --project=chromium --project=webkit --grep 'REVIEW-\|journey (768x1024\|1440x900)'` → `acceptance/results.json` | 16 PASS (12 focused + 4 full journeys), exit 0 |
| Architecture/API boundary | `npm run test:structure` → `structure.log` | ARCH01–04 PASS, exit 0 |
| Installed candidate | `node scripts/candidate-manifest.mjs` → `candidate-manifest.json`, `manifest.log` | Source/API/web/worker match PASS, exit 0 |
| Prior-screen preservation | `before-hashes.json`, `preservation.json` | PASS; Customer, Vehicle, Finance and Document module unchanged; shared workspace change limited to Review/submit |

The 10 API groups prove missing-doc denial; read-only ready preflight without grants; anonymous/cross-tenant/CSRF/origin denial; stale scope/revision denial; concurrent one-snapshot/two-delivery submission without sharing-consent rows; withdrawal after bank success; SC05 CRM recovery; SC05B bank recovery; SC06 unknown-receipt reconciliation; unchanged legacy snapshots. All mutation tests use fresh synthetic purchases. No ordinary saved purchase was reset or edited.

Focused browser sizes: 390×844, 768×1024, 1440×900 in Chromium and WebKit. Full journeys cover 768×1024 and 1440×900 in both engines, including lookup, Vehicle save, automatic Finance comparison, explicit bank selection, uploaded/scanned/reviewed originals, Review submission, persisted receipts, refresh and logout. Initial full-page Review captures were taken after button focus had scrolled the page; the final capture routine scrolls to the top to avoid a misleading fixed-header position.

Candidate source fingerprint: `3d074b8f45cd2823bc31155633b50ffe31cf66eb318f9cd222293a9ac27a54a4`. Migrations remain 001–011. The manifest contains exact hashes and image identities. Browser fixture results are local simulator evidence, not partner acceptance.

## Limits

Firefox and physical devices were not run for this repair. Earlier Firefox launch failure (`spawn UNKNOWN`) is historical evidence, not a current browser pass. No external CRM/bank service, real customer messaging, production consent, backup/restore or release acceptance was exercised. Screen 4 was used as-is; its separate repair remains outside this task. No production enablement is authorized.

Start later with `D:\DriveMatch\Start-DriveMatch.ps1`. No separate migration or seed command is required. Refresh the open browser tab to load the repaired Review.
