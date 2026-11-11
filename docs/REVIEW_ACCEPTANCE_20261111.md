# Screen 5 Review acceptance A–K — 11 November 2026

Workspace: `D:\DriveMatch`. Canonical URL: `http://localhost:7180`. Mode: `DEMO / LOCAL_SIMULATOR`. Dataset: `PHASE1/v1` with the installed versioned catalogue, customer-lookup, bank-name and offer configuration recorded by the candidate manifest.

This run tests the existing implementation against the requested A–K criteria. It does not change the Review business flow, other screens, live-provider boundaries or integration scope. **Submit to Dealer CRM** still queues both the existing Dealer CRM and selected-bank simulators independently.

**Result: A-K PASS for the declared local demo.** No new runtime defect was found. The final executed runs have zero failures; initial test/setup issues and their corrected reruns are retained below.

## Coverage and actual evidence

| Criterion | What the test checks | Current evidence IDs | Result |
|---|---|---|---|
| A | Summary values match the saved customer, reference, quotation, selected bank and tenure. All three file rows show the exact original name, version and SHA-256. The frozen submission matches those versions. | REVIEW-UI-01; REVIEW-API-05; complete S01–S13 journeys | PASS |
| B | No Customer sharing choices panel, accept/decline buttons, permission-status copy or recipient-approval instruction remains in Review. | REVIEW-UI-01, strengthened this run | PASS |
| C | Exactly one final primary action says Submit to Dealer CRM. The former label is absent; Final submission is the section heading. | REVIEW-UI-01, strengthened this run | PASS |
| D | Ready data enables submission automatically. No sharing request, native/browser dialog, extra confirmation or manual Recheck is needed. | REVIEW-UI-01; RG-UI-01; complete journeys | PASS |
| E | The final endpoint accepts current valid demo evidence without sharing grants. NONE, historical GRANTED and historical DECLINED rows work without new approval clicks; those rows remain intact. | REVIEW-API-02/05; SAFE-API-02 variants; RG-API-05 | PASS |
| F | Missing/expired quotation, expired/incomplete selected offer, missing files, earlier-quotation originals, wrong-purchase files and unreviewed replacement versions reject final submit and provide linked corrections. | RA-API-01; RG-API-02/03/04/07; REVIEW-API-01/04; RG-UI-03/04/05; REVIEW-UI-02/04 | PASS |
| G | One accepted transaction retains the reference, saves one snapshot/event and two destination jobs. Actual stored payloads have the correct recipient fields, file versions, hashes, selected bank and receipts. | REVIEW-API-05; RD-PAYLOAD-1–5; complete journeys | PASS |
| H | Repeated/different keys and concurrent clicks reuse the original submission. Lost commit acknowledgments reconcile safely. CRM failure preserves bank success and vice versa. | REVIEW-API-05/07; SAFE-API-02; SAFE-DOMAIN-05; REVIEW-UI-01; RS-UI-02 | PASS |
| I | Failed pre-acceptance requests keep Review/data intact. Saved submission, pending delivery, unknown receipt and confirmed local receipt remain different states. Refresh restores the saved submission. | REVIEW-UI-03; RS-UI-01/02; SAFE-UI-01; delivery-status units | PASS |
| J | Missing/foreign sessions, CSRF/origin mismatch, same-tenant wrong branch and inactive staff are denied. Staff intent is audited without customer approval events. API and worker reject production/live/remote configuration. | REVIEW-API-03/05; RA-ACCESS-01/02; RG-API-05; RG-BOUND-PRODUCTION/LIVE_PROVIDER/REMOTE_ORIGIN | PASS |
| K | Customer lookup, Vehicle save, automatic Finance, sample upload/safety scan/exact review and final submission work in the existing journey. Runtime source/migrations/seeds are unchanged. Review renders at the five supported test sizes. | Complete S01–S13 journeys; REVIEW-UI-01; preservation.json | PASS |

The tests use Asha's local synthetic profile, the authorized City quotation, principal INR 650,000, down payment INR 170,000, 60 months and HDFC Bank's configured local offer for ordinary success. Independent retry cases use the existing SC05, SC05B and SC06 scenarios. These are local test outcomes, not genuine lender offers or partner acceptance.

## Changes made for acceptance coverage

- `tests/browser/review-step.spec.ts`: explicit absence of the old label and permission text, exactly one final action, Final submission heading and no native/HTML confirmation dialog.
- `tests/review-gates.ts`: missing-quotation test proves the linked Vehicle blocker, denied final submit and absence of a final reference/delivery.
- `tests/review-branch-access.ts` and `.mjs`: one isolated same-tenant branch/staff fixture proves real HTTP/session rejection of another branch's purchase, forged branch payload, unassigned branch switch and disabled staff.
- This report, current status/test/traceability notes and dated evidence.

No production-source edit, dependency change, migration or seed addition was needed. Existing database records were not deleted or reset. New test purchases remain separate from presenter purchases. The test-only branch/account is disabled, its assignment is inactive and its sessions revoked after the test; existing presenter accounts are not changed.

Credential fixture setup uses the existing owner bootstrap arrangement because the runtime database role cannot write staff credentials. Secrets are passed on stdin, not printed, stored in evidence or embedded in command arguments. Actual permission assertions use real HTTP login/session/API requests, not an elevated business submission.

## Commands and evidence

Run commands from `D:\DriveMatch`. Evidence root: `test-results/review-acceptance-20261111/`. Each suite uses its indicated `DM_TEST_EVIDENCE_DIR`; browser suites also use their own `PLAYWRIGHT_JSON_OUTPUT_NAME`. Command exit records and the final summary are in the same directory.

```powershell
.\Start-DriveMatch.ps1 -Build -NoBrowser
npm run typecheck
npx tsx --test tests/unit.test.ts tests/review-authorization.test.ts tests/review-readiness.test.ts tests/delivery-status.test.ts
npm run test:structure
$env:DM_TEST_EVIDENCE_DIR='test-results/review-acceptance-20261111/api'
npx tsx tests/review-step.ts
$env:DM_TEST_EVIDENCE_DIR='test-results/review-acceptance-20261111/gates'
npx tsx tests/review-gates.ts
$env:DM_TEST_EVIDENCE_DIR='test-results/review-acceptance-20261111/access'
npx tsx tests/review-branch-access.ts
$env:DM_TEST_EVIDENCE_DIR='test-results/review-acceptance-20261111/safety'
npx tsx tests/review-safety.ts
Get-Content -LiteralPath tests/review-boundary.mjs -Raw | docker compose exec -T api node --input-type=module
# Read-only projection check: supply only the five test IDs in api/results.json and their tenant.
Get-Content -LiteralPath tests/review-delivery-payloads.mjs -Raw | docker compose exec -T api node --input-type=module - <test-tenant-id> <test-application-ids>
$env:DM_TEST_EVIDENCE_DIR='test-results/review-acceptance-20261111/browser'
$env:PLAYWRIGHT_JSON_OUTPUT_NAME='test-results/review-acceptance-20261111/browser/results.json'
npx playwright test tests/browser/review-step.spec.ts tests/browser/review-gates.spec.ts tests/browser/review-sequence.spec.ts --project=chromium --project=webkit
$env:DM_TEST_EVIDENCE_DIR='test-results/review-acceptance-20261111/journey'
$env:PLAYWRIGHT_JSON_OUTPUT_NAME='test-results/review-acceptance-20261111/journey/results.json'
npx playwright test tests/browser/journey.spec.ts --grep '768x1024|1440x900' --project=chromium --project=webkit
node scripts/candidate-manifest.mjs
```

Candidate source fingerprint: `7722feea83cbdd3cbf7f9dcedcdfdccf439a9802dfc2ef7722d17ecad2492af3`. The manifest records exact API/worker and web image IDs, all applied migration checksums and matching running source. `preservation.json` compares all runtime hashes with the previous candidate and confirms no runtime changes. A Git commit alone does not identify this existing uncommitted checkout; test source hashes are recorded separately in the result summary.

### Initial execution issues retained honestly

1. The restricted architecture run passed ARCH01–03 but could not fetch the local OpenAPI endpoint. Its exit 1/log are retained as `structure-restricted-*`. The rerun with local network access passed ARCH01–04.
2. The new missing-quotation test correctly observed a rejection, but initially expected the absent quote to be serialized as null. The established response omits that field. The assertion now tests absence without changing runtime behavior. `gates-initial.log` and `gates-initial-results.json` retain the initial failure.
3. Branch-fixture setup initially attempted a credential insert with the runtime role, which correctly returned permission denied. That transaction rolled back. Setup now follows the existing owner-only staff-test pattern; no runtime grant was widened. `access-initial.log` retains the initial failure.

## Final results

| Executed check | Actual result | Dated evidence |
|---|---|---|
| API/web typecheck and existing Compose build/start | PASS, exit 0 | typecheck.log; build.log |
| Calculation/authorization/readiness/status units | 13 PASS, 0 FAIL, exit 0 | unit.log |
| API/worker regression | 10 groups PASS, exit 0 | api/results.json |
| Evidence blockers and exact-version checks | 8 groups PASS, exit 0 | gates/results.json |
| Same-tenant branch and inactive-staff HTTP checks | 2 PASS, exit 0 | access/results.json |
| Persistence and sharing-history suite | 5 outer groups PASS, exit 0; includes 5 nested fault assertions | safety/results.json; safety/faults.json |
| Actual stored recipient payloads/receipts | 5 application groups PASS, exit 0 | payloads.json |
| Production/live/remote boundary checks | 3 PASS, exit 0 | boundary.json |
| Structure/routes/installed OpenAPI | ARCH01-04 PASS, exit 0 after network-enabled rerun | structure.log |
| Review browser cases | 32 PASS, 0 FAIL, exit 0 | browser/results.json |
| Complete presenter journeys | 4 PASS, 0 FAIL, exit 0 | journey/results.json |
| Exact runtime source/images/migrations | PASS, unchanged runtime fingerprint | candidate-manifest.json; preservation.json |

The 36 browser cases ran in Chromium and WebKit. Review sizes: 390x844, 768x1024, 1024x768, 1440x900 and 1920x1080. The four complete journeys ran at 768x1024 and 1440x900 in both engines, including actual upload/scan/review, offline submit prevention, independent local receipts, refresh and logout. Screenshot evidence is under browser/screenshots, journey/screenshots and journey/journey-screens. The Chromium landscape-tablet Review and WebKit desktop Review screenshots were visually inspected.

Nested storage/transaction assertions are not counted again as separate API suite groups. Initial failed attempts do not increase pass counts. summary.json records each criterion, final counts, command exit records, runtime identity and exact test-source hashes. No remaining blocker was found for A-K in the local demonstration. No production/partner/device acceptance is implied.

## Scope and limitations

All submissions and destination receipts here are simulated local business outcomes; database persistence, uploaded bytes, hashes, scanner checks and worker operations are real local assertions. Browser network-error tests inject controlled faults. The dedicated storage/database fault suite distinguishes rollback from a lost acknowledgment after a real commit.

The existing storage design can retain private unreferenced payload objects after a transaction failure. No destructive cleanup was added or executed. No failed artifact is treated as a completed submission or shared, and document originals are preserved.

Firefox, physical Android/iPad devices, actual camera hardware and live partner acceptance are not included in this run. Desktop viewport emulation is not physical tablet acceptance. No production/live access is enabled. Other screens receive end-to-end compatibility coverage rather than a repeat of every independent module test.

## Simple presenter test

1. Open a saved purchase and go to Review. Confirm its customer, reference, price, lender and three file versions.
2. If a check is listed, click that check and fix the stated item. You do not need separate sharing approvals.
3. When the checks pass, click **Submit to Dealer CRM** once. There is no extra confirmation dialog.
4. Read **Application submitted** separately from the CRM and bank delivery results. A pending result means delivery is still in progress.
5. Refresh or reopen the same purchase. Its reference and saved submission must remain the same.
6. After a connection error, reload that purchase before retrying. If it was saved, view its existing delivery history rather than starting another application.
