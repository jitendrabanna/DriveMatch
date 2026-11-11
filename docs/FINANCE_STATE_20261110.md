# Finance section 8 — saved state and reference preservation

Verified 10 November 2026 in `D:\DriveMatch`, Windows, local synthetic mode at **http://localhost:7180**. This is a targeted Finance lifecycle repair, not release or partner acceptance.

## Change made

The reproduced defect was in offer reconfirmation. Each confirmation updated `superseded_at` on **all** previous selections, changing the recorded replacement time of historical choices. The handler now retires only the current selection. An offer already retired by an input/expiry refresh keeps its original replacement timestamp. Later confirmations append their own choice and timeline event.

The timeline now distinguishes the first reference allocation from later confirmation: later events say that the existing permanent reference was retained. Existing history is not rewritten to change its wording.

Production file changed: `api/src/modules/application/service.ts`. Added focused regression suites: `tests/finance-state.ts` and `tests/browser/finance-state.spec.ts`. Updated this report, implementation status, test results and traceability. Compared with the preceding runtime manifest, this application service is the only changed production source file. Customer, Vehicle, Finance UI, Documents, Review, calculator, outbound worker, configuration, seeds and migrations are unchanged.

No migration, reseed or manual database command is required. The DriveMatch images were rebuilt and started successfully using `./Start-DriveMatch.ps1 -Build -NoBrowser`. No reset or destructive cleanup was used. Tests added their own synthetic purchases; the expiry test changed only its newly created comparison.

## Verified behaviour

| Section 8 requirement | Actual evidence |
|---|---|
| Compare on the same application/customer/profile/saved quote | FINSTATE01 validates exact associations and persisted amounts/tenure. |
| Comparison creates no new customer/application/final reference/document/snapshot/outbound event | FINSTATE01 compares database counts, reference sequence and history before/after concurrent evaluations. |
| Repeated explicit selection creates one reference and one active selection | FINSTATE02 sends concurrent identical confirmations and a response-loss-style retry. The sequence advances once. |
| Current comparison reuse preserves confirmed bank/checklist/sharing | FINSTATE02 and FINSTATE06 compare complete saved state and exact document hashes/reviews/matches. |
| Reconfirmation preserves older choices and timestamps | FINSTATE03 reproduced the original defect before the fix, then passed with unchanged historical selection rows. |
| Expiry/material input changes retain purchase/reference/history and require explicit reconfirmation | FINSTATE04 refreshes a test comparison, rejects its obsolete result, preserves old result values and confirms the new offer explicitly using the same reference. |
| Two purchases remain separate; authorization remains enforced | FINSTATE05 checks a second purchase for the same customer plus unauthenticated, cross-tenant and CSRF denials. |
| Submitted work cannot be changed by comparison or selection | FINSTATE07 receives HTTP 409 for both unchanged and changed evaluations and every selection. Snapshot, original hashes, history, selected result and two completed deliveries remain identical after logout/reopen. |
| Back navigation, refresh, logout and reopening restore changed inputs/selected bank | Four FINSTATE_UI cases: Chromium/WebKit at 768×1024 and 1440×900, using 600000.00 / 220000.00 / 48 months. No additional evaluation is sent on reopening. |
| Submitted Finance stays read-only | Two corrected FINSTATE_UI checks verify disabled amounts/tenure/selection, no evaluation/selection request, and the explicit delivery/history link. |
| Downstream one-way simulation still works | Two existing complete S01–S13 browser journeys cover Customer → Vehicle → Finance → exact document upload/review → separate sharing → explicit submit → two local simulated deliveries → frozen summary/reopen. |

An expired comparison still needs current terms and explicit offer reconfirmation. Refresh does not choose a bank automatically. Retired selections and their original results remain historical evidence; they are not offered as current. The same permanent DM reference remains throughout. This existing safety rule was preserved, not bypassed.

## Commands and outcomes

All commands ran from `D:\DriveMatch`. The API suite uses only newly created synthetic purchases. Browser suites used one worker and ran after the API suite, avoiding concurrent test-suite mutations.

| Command / execution | Exit | Result / evidence under `test-results/finance-state-20261110/` |
|---|---:|---|
| `npx tsx tests/finance-state.ts` before fix | 1 | Expected reproduction: FINSTATE01–02 passed; FINSTATE03 failed on changed historical replacement time. `reproduction/api.log`, `reproduction/history-observation.json`. |
| `npm run typecheck` | 0 | API/web TypeScript pass; `typecheck.log`. |
| `./Start-DriveMatch.ps1 -Build -NoBrowser` | 0 | Built/started DriveMatch, readiness at canonical URL; `build.log`. |
| `npx tsx --test tests/unit.test.ts tests/finance-inputs.test.ts` | 0 | **9/9 units PASS**, including independent golden calculation, precision and current-result rules; `unit.log`. |
| `npx tsx tests/finance-state.ts` after fix | 0 | **7/7 API/database groups PASS**; `api.log`, `api/results.json`. |
| `npm run test:structure` with local API access | 0 | **ARCH01–04 PASS**; `structure-local.log`, `structure-results.json`. Initial sandboxed attempt reached ARCH03 then could not fetch localhost; retained in `structure.log`. |
| `node scripts/candidate-manifest.mjs` | 0 | Runtime/source match, image IDs and migration checksums; `manifest.log`, `candidate-manifest.json`. |
| Browser command below, initial run | 1 | 14 passed, 2 new test assertions failed because they incorrectly expected automatic history redirection from read-only Finance. `browser.log`, `browser/results.json`. No application defect was inferred from that assumption. |
| Corrected submitted-Finance browser check below | 0 | **2/2 PASS**; `browser-recheck.log`, `browser-recheck/results.json`. Tests now check the existing disabled controls and explicit history link; production code did not change between these browser runs. |

Initial browser command:

```powershell
$env:DM_TEST_EVIDENCE_DIR='test-results/finance-state-20261110/browser'
$env:PLAYWRIGHT_JSON_OUTPUT_NAME='test-results/finance-state-20261110/browser/results.json'
npx playwright test tests/browser/finance-state.spec.ts tests/browser/finance-step.spec.ts tests/browser/finance-races.spec.ts tests/browser/journey.spec.ts --grep 'FINSTATE_UI|RACE_UI|1440x900' --project=chromium --project=webkit --output=test-results/finance-state-20261110/browser/artifacts
```

Corrected test command:

```powershell
$env:DM_TEST_EVIDENCE_DIR='test-results/finance-state-20261110/browser-recheck'
$env:PLAYWRIGHT_JSON_OUTPUT_NAME='test-results/finance-state-20261110/browser-recheck/results.json'
npx playwright test tests/browser/finance-state.spec.ts --grep 'submitted Finance' --project=chromium --project=webkit --output=test-results/finance-state-20261110/browser-recheck/artifacts
```

Final current coverage: **9 units, 7 API/database groups, 16 distinct browser cases and 4 structure checks PASS**. The 16 browser cases comprise 14 passes from the initial run and the two corrected checks, not 18 distinct cases. Initial failures and their screenshots remain available. No remaining failure in these final checks. The entire historical acceptance suite was not rerun.

## Candidate and evidence

- Source fingerprint: `0222d623e1a142df8d13e43a499c1094f80b6e5258634b7237bbe567375019f9`.
- Runtime API/worker image: `sha256:8404a204a504de99a183c1be9c5f19c5407f3e9ce8ecf413a2b8b4731e5b46f5`.
- Runtime web image: `sha256:19daf472a38c7e6081cbfdd68b3d622c9b8d2cc3886a49f8896ce405c75eabd1`.
- Existing migrations 001–011, no new migration. PHASE1/v1, CUSTOMER_LOOKUP/v2, FINANCE_OFFERS/v1; existing master-name configuration retained.
- Node v24.18.0 on Windows. Checkout has prior uncommitted/untracked work; source/runtime fingerprint, not Git HEAD alone, identifies the tested application.
- `api/originals-before.json` and `api/originals-after.json`: exact document IDs/versions/hashes/reviews/matches. Both inventories are equal.
- `api/saved-purchase.json`: tested permanent reference, quote/profile/comparison/selection/snapshot identifiers and both completed simulator payload hashes/attempt counts.
- `browser/screenshots/`: actual restored Finance screens. `browser-recheck/screenshots/`: actual frozen-history screens reached from read-only Finance. Existing journey screenshots are under `browser/journey-screens/` and `browser/screenshots/`.
- `summary.json`: consolidated outcomes and evidence paths. `changed-production-files.json`: production-source difference from the preceding manifest.

## Simple retest

1. Sign in and open a saved editable purchase. Choose the City vehicle if you want to use the INR 820,000 example.
2. In Finance enter requested loan **600000**, down payment **220000**, tenure **48 months**. Wait for the three offers. No separate save is needed.
3. Click **Confirm selection & create lead** for your chosen bank. Note the DM reference. If this purchase already has one, it keeps that reference.
4. Return to Finance. The saved amounts, tenure and chosen bank should return. Refresh, or sign out and reopen the same purchase: those values and the reference should stay the same.
5. **Continue with selected offer** should return to Documents without making another lead. Continue with the existing document/review/submission process when ready.
6. A submitted purchase is read-only. Use **View delivery and history →** to inspect its saved snapshot and delivery results. Changed or expired offers on an editable purchase require explicit reconfirmation; they do not silently select a new bank.

Firefox and physical-device testing were **NOT_RUN** in this focused run. No live service, production acceptance, backup/restore experiment, browser redesign or unrelated module work was performed. No remaining issue blocks the tested Finance state flow.
