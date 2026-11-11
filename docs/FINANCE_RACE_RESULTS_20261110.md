# Finance stale results, races and expiry — 10 November 2026

## Implemented behavior

Changing a monetary value or tenure immediately makes non-matching offers unavailable for selection. The existing 500 ms debounce and one in-flight save remain. Dependencies are primitive input/context keys and validity state, not the whole application response, so a server read or render does not start another save.

The server's existing purchase/customer locks serialize comparison changes. New writes check the captured application revision before invalidating anything. The automatic Finance request must now include a valid revision with its expected customer/profile/quotation context. A delayed old request cannot write over a newer revision. Identical requests can reuse a genuinely current comparison without another version, including a duplicate arriving after the first commit. Legacy callers without the optional context retain their existing contract; this additional revision-presence requirement applies to the automatic context-backed flow.

Failures keep the entered values, hide selectable/current offers and show the existing **Retry comparison** action. There is no unbounded automatic retry. Reformatting the same failed amount (for example `610000` to `610000.00`) keeps that error and retry action; it no longer leaves an empty error state with nothing running. A material input change can trigger a new validated attempt.

A comparison is current only while the saved quote, comparison and active bank results are unexpired. Newly created comparison expiry is bounded by its earliest active bank-result expiry. An older cached comparison with a longer lifetime cannot cause reuse of an already expired active offer. Refresh creates a new comparison and preserves the old results and their timestamps. Known UNAVAILABLE outcomes are retained without creating an endless refresh cycle from an unavailable offer's past date.

Finance automatically refreshes an expired comparison while the inputs and quotation remain valid. Expired quotations require returning to Vehicle. Confirmation rechecks the current clock and exact input/context before calling the existing server selection operation, which also rechecks expiry and current lending facts. Comparison does not select a bank, navigate away, allocate a new lead reference or dispatch anything.

Copy referring to **Save inputs and compare again** is removed from the server selection error. Finance uses **Updating offers…** and **Enter valid finance details to compare offers.** It does not show Saved/CURRENT or selectable cards for stale/failed inputs.

## Files changed

| File | Purpose |
|---|---|
| `web/app/finance-inputs.ts` | One exact comparison-current predicate covering quotation, comparison and active-result expiry |
| `web/app/finance-step.tsx` | Current-result gating, click-time expiry check, state-specific copy and stable retry state for equivalent formatting |
| `web/app/workspace.tsx` | Authoritative response validation uses the same current-result predicate |
| `api/src/modules/eligibility/service.ts` | Require revision with expected context, reject expired active-result reuse, cap new comparison expiry |
| `api/src/modules/application/service.ts` | Replace the outdated selection-error instruction; selection business checks unchanged |
| `api/src/shared/openapi.ts` | Document revision requirement and precise quotation-version meaning |
| `tests/finance-inputs.test.ts` | Expiry/current-state unit cases |
| `tests/finance-races.ts` | Server revision, concurrency, expiry, reuse and selection checks |
| `tests/browser/finance-races.spec.ts` | Real delayed-dispatch race, bounded error/retry, automatic expiry refresh and no-loop checks |

No migration, seed or dependency change. The calculation source and Customer/Vehicle/downstream screen regions remain unchanged; the scope comparison is retained with the test evidence.

## Safe test boundaries

All tests use local simulator purchases created for this run. To observe expiry promptly, the tests shorten only those purchases' comparison/result or quotation dates. One unavailable outcome is also set only on its fresh test result. Shared lender masters, prices, customer profiles and presenter purchases are not changed. Production code never extends an old result's timestamp; tests assert that old result hashes and expiry values remain unchanged after refresh. No external lender/provider is contacted.

## Manual check

1. Open Finance with a current comparison. Change tenure or a loan amount. Old offers must immediately become unavailable.
2. Complete amounts that add up to the saved quote, then stop typing. Updated offers should appear automatically.
3. Refresh the page without changing values. It should reuse the same unexpired comparison.
4. If comparison fails, stay on Finance. Your values should remain. Use **Retry comparison** when ready; there should be no ordinary Save button.
5. When a comparison expires with the page open, expect **Updating offers…**, then a newly saved comparison. If the vehicle quote has expired, return to Vehicle instead.

## Evidence

Evidence root: `test-results/finance-races-20261110/`. Earlier reports and test artifacts remain intact.

Environment: Windows, `D:\DriveMatch`, canonical URL `http://localhost:7180`, DEMO/LOCAL_SIMULATOR. Rebuilt the existing five-service DriveMatch project. Final source fingerprint is `d4e7f8a91b70bae50178a11265e9e4c28d045d1ff752e0900a14ad6131366f37`. The manifest verifies every candidate source hash against the running web/API/worker containers and records immutable image IDs and all applied migration checksums. Git HEAD alone does not represent this populated worktree.

| Command/check | Actual result | Evidence below the root |
|---|---|---|
| `npm run typecheck` | PASS, exit 0 | `typecheck.log`, `static-exits.json` |
| `npx tsx --test tests/unit.test.ts tests/finance-inputs.test.ts tests/quotation-values.test.ts tests/vehicle-options.test.ts` | 15 PASS, exit 0 | `unit.log` |
| `.\Start-DriveMatch.ps1 -Build -NoBrowser` | PASS, exit 0; ready at canonical URL | `build.log`, `build-exit.json` |
| `npx tsx tests/finance-races.ts` | 7 API/database groups PASS, exit 0 | `api-finance-races/results.json` |
| `npx tsx tests/finance-step.ts` | 7 API/database groups PASS, exit 0 | `api-finance-step/results.json` |
| `npx tsx tests/finance-snapshot.ts` | 4 API/database groups PASS, exit 0 | `api-finance-snapshot/results.json` |
| Browser command below | 34 PASS, 0 failed/skipped, exit 0; 4.1 minutes | `browser.log`, `browser/results.json` |
| `node scripts/candidate-manifest.mjs` | PASS, exit 0; runtime sources match | `candidate-manifest.json`, `manifest.log` |
| `npm run test:structure` | ARCH01–04 PASS, exit 0 | `structure-results.json`, `structure.log` |

Browser command:

```powershell
npx playwright test tests/browser/finance-races.spec.ts tests/browser/finance-step.spec.ts tests/browser/vehicle-records.spec.ts tests/browser/journey.spec.ts --grep 'RACE_UI|FIN_UI|AUTO_UI|REC_UI|1440x900' --project=chromium --project=webkit --output=test-results/finance-races-20261110/browser/artifacts
```

API suites run sequentially with `DM_TEST_EVIDENCE_DIR` set to their respective evidence subdirectories. Browser output uses `DM_TEST_EVIDENCE_DIR=test-results/finance-races-20261110/browser` and `PLAYWRIGHT_JSON_OUTPUT_NAME=test-results/finance-races-20261110/browser/results.json`. Test helpers load the local handover privately; no password is included in these commands or reports.

Browser count: 6 new delayed-dispatch/expiry cases, 24 existing Finance cases, 2 complete Customer-to-delivery journeys and 2 existing Vehicle/lead reopening cases. Engines: Chromium and WebKit. Finance viewport coverage: 390×844, 768×1024, 1024×768, 1440×900 and 1920×1080. Actual screenshots are in `browser/` and `browser/screenshots/`.

| Requirement | Executed checks and result |
|---|---|
| Changed inputs immediately invalidate old cards/actions | Finance current-state unit plus FIN_UI/AUTO_UI: PASS |
| Delayed older request cannot overwrite newer persistence | RACE_API01, RACE_API03 and RACE_UI delayed-dispatch: PASS; stale request returns 409 and newer state is unchanged |
| Concurrent identical fresh requests write once; unmodified reuse | RACE_API02, FIN02, AUTO_API01: PASS; one comparison/check ID |
| No render/read/timer loop | RACE_UI checks the request count after timer ticks and authoritative reads: PASS |
| Failure retains fields and provides bounded retry | RACE_UI delayed-dispatch and FIN_UI retry/offline: PASS; equivalent formatting keeps Retry and no unsolicited new POST |
| Comparison or individual active offer expiry refreshes | RACE_API04 and two RACE_UI expiry cases: PASS; old result hashes/timestamps preserved |
| Unavailable expired outcome does not trigger endless refresh | RACE_API05 plus current-state unit: PASS |
| Expired vehicle quote blocks comparison | RACE_API06 and existing FIN_UI expiry: PASS |
| Confirmation rechecks current evidence/expiry | Click-time current predicate and RACE_API07 server rejection: PASS |
| Existing authorization, calculations and completed journey remain | FIN05; unit golden calculation; two complete persisted presenter journeys: PASS |

No migration or seed command is required for this follow-up. Existing fixtures/migrations remain unchanged and startup remains non-destructive. Firefox was not rerun; physical tablet/mobile acceptance remains NOT_RUN. This is local simulator evidence, not bank/provider acceptance or a whole-application release certification. No remaining blocker was observed for this Finance repair in the tested engines.
