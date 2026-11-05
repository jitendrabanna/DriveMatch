# Current Phase 1 test evidence

**5 November 2026 — named sample downloads/recovery:** the API now sends the correct document-type/DM-reference filename, including for existing links. Checklist/preflight explain swapped samples and safe files still awaiting review. Two complete Chromium/WebKit download-to-delivery journeys and four date regressions passed; [evidence and resume steps](SAMPLE_DOWNLOAD_RESULTS_20261105.md). The user's saved lead was inspected only, not approved or submitted.

**5 November 2026 — document date selection:** S10 now has a required calendar/date picker, preserved date prefill and clearer validation. Four Chromium/WebKit document journeys passed on desktop/narrow layouts; exact selected dates persisted and original extraction/hash stayed unchanged. [Results and steps](DOCUMENT_DATE_RESULTS_20261105.md). Earlier full-suite results were not rerun for this change.

**5 November 2026 — dashboard/access usability:** four dashboard totals now open their matching purchase lists; Resume/View guidance added. Nine isolated staff-access checks and eight Chromium/WebKit browser checks passed. [Current results](DASHBOARD_ACCESS_RESULTS_20261105.md) and [tester steps](TESTING_LOGIN_AND_DASHBOARD.md). Earlier candidate/full-suite evidence below is historical and was not wholly rerun.

**23 October 2026 — account/customer naming update:** current logins are `riya` and `boundary`. Customer display/current record names omit the former trailing “Demo”; synthetic labels remain. See [naming update verification](NAME_UPDATE_20261023.md). Earlier candidate hashes/full-suite results below describe the pre-rename build; only the affected checks listed in the new report were rerun.

Section 13 adds [handover verification](handover/VERIFICATION_20261023.md): fresh runtime/source, actual local demo login, tenant denial, CSRF/logout and API contract checks. Runtime/test source is unchanged; the Section 12 suite below was not rerun solely for docs/package changes.

Section 12: [Every T01–T40 and detailed result](TEST_REGISTER_20261023.md); [saved demonstration leads](SECTION12_DEMONSTRATION.md). The register includes 153 executed/explicitly-not-run records, command logs, scenario/dataset versions, build/migrations and expected/actual outcomes. Source-test totals: 38 PASS, one BLOCKED and one NOT_RUN. The proposed performance workload is NOT_RUN. Regenerate after a complete pipeline using `node scripts/write-handover.mjs`, then `node scripts/write-test-register.mjs`.

Recorded 2026-10-23T00:21:15.423Z. [Full local acceptance](PHASE1_ACCEPTANCE_20261023.md): **24 sequential stages exited 0**, 25 Chromium/WebKit cases passed and 1 skipped. Fresh restart/encrypted isolated restore verified 5055 hash references and 1325 previews with exact mapping/receipt state.

Source c89e9aaa2b7020e4ce8f34c67682f9ef48d4a51477f6727c259c46a94097a287; API/worker/web match checkout. Exact commands, timestamps and archived hashes: test-results/phase1-handover-summary.json. Firefox journeys BLOCKED; physical devices NOT_RUN. These are separate gates, not passes or completion percentages.

Earlier Section 10 JSON is preserved under test-results/before-sequence-20261023/ and startup-20261023/. Prior reports retain their own dates/candidates. Current archive: test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840.
