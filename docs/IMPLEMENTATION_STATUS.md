# Phase 1 implementation status

**5 November 2026 — named sample downloads/recovery:** the API now sends the correct document-type/DM-reference filename, including for existing links. Checklist/preflight explain swapped samples and safe files still awaiting review. Two complete Chromium/WebKit download-to-delivery journeys and four date regressions passed; [evidence and resume steps](SAMPLE_DOWNLOAD_RESULTS_20261105.md). The user's saved lead was inspected only, not approved or submitted.

**5 November 2026 — document date selection:** S10 now has a required calendar/date picker, preserved date prefill and clearer validation. Four Chromium/WebKit document journeys passed on desktop/narrow layouts; exact selected dates persisted and original extraction/hash stayed unchanged. [Results and steps](DOCUMENT_DATE_RESULTS_20261105.md). Earlier full-suite results were not rerun for this change.

**5 November 2026 — dashboard/access usability:** four dashboard totals now open their matching purchase lists; Resume/View guidance added. Nine isolated staff-access checks and eight Chromium/WebKit browser checks passed. [Current results](DASHBOARD_ACCESS_RESULTS_20261105.md) and [tester steps](TESTING_LOGIN_AND_DASHBOARD.md). Earlier candidate/full-suite evidence below is historical and was not wholly rerun.

**23 October 2026 — account/customer naming update:** current logins are `riya` and `boundary`. Customer display/current record names omit the former trailing “Demo”; synthetic labels remain. See [naming update verification](NAME_UPDATE_20261023.md). Earlier candidate hashes/full-suite results below describe the pre-rename build; only the affected checks listed in the new report were rerun.

Section 13: [final handover](HANDOVER.md) delivers source/build instructions, private demo access, source archive, exported OpenAPI, presenter steps and recovery guidance. Both demo accounts and current runtime/source identity were verified again on 23 October. Runtime code, migrations, seeds and test helpers remain unchanged. Work stops at this local salesperson phase with the acceptance limits below.

Updated 2026-10-23T00:21:15.423Z. **Local demonstration ready at http://localhost:7180.** Saved demo data and design are preserved. Five services remain in the drivematch project.

| Increment | Completed locally | Status |
|---|---|---|
| Foundation | Nine modules, migrations, versioned seeds, sessions/assignments, tenant isolation, private startup | PASS |
| Customer-to-quote | S04–S07, synthetic customers, role-play consent/code, profile history, frozen quote | PASS |
| Financing/selection | Exact EMI, persisted outcomes, current selection, permanent reference/checklist | PASS |
| Documents | Real bytes, ClamAV, fixture/manual provenance, exact review/match, retry/replacement | PASS |
| Submission/recovery | Preflight, separate permissions, frozen evidence, two simulator deliveries, bounded retry, encrypted isolated restore | PASS |
| End-to-end acceptance | 24 local stages; 25 Chromium/WebKit cases passed, 1 skipped | PARTIAL: gates below |

## Remaining and blocked

- **BLOCKED: Firefox journeys.** Current host launch probe: BLOCKED; exact error in the acceptance report.
- **NOT_RUN: physical devices and trusted LAN HTTPS.** Named Android/iPad hardware and controlled network/certificate setup are needed.
- Full OpenAPI response DTO generation is not claimed; internal request contracts are covered.
- **NOT_RUN: proposed performance workload.** No p95 or capacity acceptance is claimed from functional-test timings.
- Production/live providers, independent security certification, measured capacity guarantees, off-device backup and PITR are not accepted by this local phase.

## Use and evidence

Start Docker Desktop, then Start-DriveMatch.ps1. Stop-DriveMatch.ps1 preserves data. Credentials remain in private .local/DEMO_ACCESS.txt. [Demo guide](DEMO_GUIDE.md), [startup/recovery](LOCAL_STARTUP_AND_RECOVERY.md), [decisions](DECISIONS.md), [plan](IMPLEMENTATION_PLAN.md), [acceptance](PHASE1_ACCEPTANCE_20261023.md), [traceability](TRACEABILITY.md).

Pre-rename accepted source: c89e9aaa2b7020e4ce8f34c67682f9ef48d4a51477f6727c259c46a94097a287. Commands/images/migrations and archived evidence: test-results/phase1-handover-summary.json. Prior detailed status: docs/history/IMPLEMENTATION_STATUS_before_sequence_20261023.md. Counts are not completion percentages. Next safe action: resolve the Firefox/device acceptance inputs; no new business module is authorized.

Section 12: [T01–T40 result register](TEST_REGISTER_20261023.md) records 38 PASS, T30 BLOCKED (Firefox) and T31 NOT_RUN (physical device), with 153 result records and 150 hashed current screenshots. SC01–SC09 and additive SC05B have passing local assertions. [Demonstration leads](SECTION12_DEMONSTRATION.md) were reopened and checked again after restart/isolated restore. No runtime code or migration changed in this testing increment.
