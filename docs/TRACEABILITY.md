# Phase 1 traceability — 22 October 2026

**Screen 5 Review handover:** [Completion report](REVIEW_COMPLETION_REPORT_20261111.md) consolidates the changed files, removed demo sharing gates, retained checks, one-button/two-destination flow, final A-K evidence and remaining limits. Fresh read-only runtime/source/migration and test-source checks still match the accepted candidate. No additional runtime change, migration or seed is needed. Screen 4 repairs were not started.

**11 November 2026 - Review acceptance A-K:** all eleven requested criteria PASS in the local demo. Added explicit old-label/permission-text/dialog absence checks, missing-quotation rejection and same-tenant branch/inactive-staff HTTP denial. Current candidate: 25 API/permission/persistence groups, 5 stored-payload groups, 3 environment guards, 13 units, ARCH01-04 and 36 Chromium/WebKit cases (32 Review + 4 complete journeys) PASS. Build/typecheck/runtime match PASS; no production source, migration or seed changes. Initial test/setup issues are retained and explained; Firefox/physical devices NOT_RUN. [A-K matrix, commands, limits and simple retest](REVIEW_ACCEPTANCE_20261111.md).

**11 November 2026 - Review idempotency/failure safety:** unexpected persistence errors now give an actionable 503 without guessing commit success. Existing application lock, snapshot reuse and two independent jobs are preserved. Actual storage/hash faults, PostgreSQL rollback, lost commit acknowledgment and NONE/GRANTED/DECLINED sharing-history tests pass with original rows/audits retained. Typecheck/build/runtime match, 5 safety groups (including 5 nested fault assertions), 10 API/worker groups, 5 units, ARCH01-04 and 12 Chromium/WebKit cases PASS. Only outbound service changed among runtime files; no migration/seed/reset. [Evidence, limits and recovery steps](REVIEW_IDEMPOTENCY_SAFETY_20261111.md).

**11 November 2026 — existing delivery architecture preserved:** one **Submit to Dealer CRM** action still queues CRM and the selected bank with the same DM reference. Added separate pending/retry/receipt-confirmed result wording; confirmation requires a local receipt. Existing payload allowlists, per-destination files, adapters and retries are unchanged. Build/typecheck/runtime match, 5 units, 10 API/worker groups, 5 actual stored-payload groups, 6 Chromium/WebKit cases, 3 environment-boundary checks and ARCH01–04 PASS. No backend/migration/seed change. [Changes, boundaries and test evidence](REVIEW_DELIVERY_ARCHITECTURE_20261111.md).

**11 November 2026 — single-click Review submission sequence:** the button locks immediately with **Submitting…**; the server returns a persisted submission/delivery receipt and rejects changed evidence with a clear 409. The success screen preserves committed state if loading details fails, and a lost response triggers a read without another POST. Reopen retains the reference/snapshot and read-only state. Both independent local deliveries and all remaining checks remain. Build/typecheck/runtime match, 5 units, 17 API/worker groups, 14 Chromium/WebKit cases, ARCH01–04 and installed OpenAPI PASS. No migration/seed reset; Firefox/devices NOT_RUN. [Changes, evidence and presenter steps](REVIEW_SUBMISSION_SEQUENCE_20261111.md).

**11 November 2026 — one final Review action:** added **Final submission** and concise recipient helper text; **Submit to Dealer CRM** remains the sole primary final action. Pending background checks now immediately disable it. Existing server submission, two independent local destinations, blockers and other screens remain unchanged. Typecheck/build/runtime match and 12 focused Chromium/WebKit cases PASS, including pending/failure states, duplicate clicks, saved snapshot and receipts. No migration/seed change. [Report and evidence](REVIEW_FINAL_ACTION_20261111.md).

**11 November 2026 — Review automatic evidence gates:** separate sharing choices remain removed for the local demo. Readiness is now bound to the saved application revision and evidence expiry; failed checks clear the green state and recover automatically. Withdrawn purchases no longer use the obsolete sharing-required code. Earlier-quotation, unsafe/unreviewed/wrong-purchase files, expired/incomplete offers and server security checks remain enforced. Final submission records staff intent without customer grants. Typecheck/build/runtime match, 10 units, 17 API/worker groups, 3 boundary checks, 30 Chromium/WebKit cases (four full journeys), ARCH01–04 and installed OpenAPI fields PASS. No migration/seed or other-screen changes. Firefox/devices NOT_RUN. [Report and reproducible evidence](REVIEW_GATES_20261111.md).

**11 November 2026 — Review content/layout:** restored **Review before sharing** and one full-width card; saved customer/quotation/loan/bank details, exact filenames/versions/hashes, linked checks and the single submit action remain. Removed the separate right-hand card; no blank column or added selection workflow. Only Review markup/scoped CSS changed; backend and other steps unchanged. Typecheck/build/runtime match and 16 Chromium/WebKit cases across five sizes PASS. No migration or seed change. [Report and evidence](REVIEW_CONTENT_20261111.md).


**10 November 2026 — Screen 5 Review repaired:** one **Submit to Dealer CRM** action replaces separate customer-sharing choices in the local demo. Both existing independent CRM/selected-bank deliveries remain explicit. Required saved-record/document checks, exact snapshot scope, authorization, withdrawal and retry safeguards remain. No customer consent is fabricated; new phase1-v3 snapshots record local staff intent. Customer/Vehicle/Finance/Documents were preserved. Build/typecheck, 18 units, 10 API/worker groups, 16 Chromium/WebKit cases (including four complete journeys), ARCH01–04 and installed-source match PASS. No migration/seed change. Firefox/physical devices NOT_RUN for this repair. [Changes, commands, evidence and presenter steps](REVIEW_REPAIR_20261110.md).


**Screen 3 section 10 handover:** [FINANCE_COMPLETION_REPORT_20261110.md](FINANCE_COMPLETION_REPORT_20261110.md) maps final changed files/behaviour, versioned bank-name/SC01 seed installation, verified test customer/finance values, actual executed acceptance and remaining blockers. Fresh evidence in `test-results/finance-completion-20261110/` confirms that the A–L accepted candidate and test sources are unchanged. No additional requirement or downstream redesign was introduced.

**Finance acceptance A–L, 10 November 2026:** A/B→FIN_UI/AUTO_UI/FIN02–03/AUTO_API01; C→paise validation/AUTO_API04/FIN08; D→RACE_API01–05 and RACE_UI including navigation; E→AUTO_API02–03/changed-quote UI/CONT01–04; F→BANK_API01/A/B/C; G→rate unit/independent calculation/selected and frozen labels; H→FIN_ACCEPT_H/FIN01/06/08; I→normal FIN_UI actual dates/terms/header; J→expiry/current-state unit/RACE_API04–07/negative UI; K→FINSTATE01–07 and saved-state UI; L→Customer/Vehicle regressions and four complete S01–S13 journeys. All passed in Chromium/WebKit; Firefox launch blocked; T31 physical devices not run. Original T01–T40 IDs/denominators unchanged. [Current matrix and evidence](FINANCE_ACCEPTANCE_20261110.md).

**Finance section 8 — state/architecture, 10 November 2026 (S08/S11/S13; T09/T12/T14/T22/T25–T28):** same purchase/profile/quote, no automatic lead/reference/outbound → FINSTATE01; duplicate explicit selection/current comparison reuse → FINSTATE02/06; exact historical choice/timestamp preservation → FINSTATE03; expiry/material reconfirmation and same reference → FINSTATE04; separate purchase/auth/tenant/CSRF → FINSTATE05; submitted evidence and successful destinations unchanged → FINSTATE07; back/refresh/sign-out reopen and read-only Finance → 6 FINSTATE_UI cases; stale requests/expiry → 6 existing RACE_UI cases; ordinary explicit selection → 2 FIN_UI cases; documents/sharing/two local deliveries → 2 full journeys. All final mapped checks passed; initial reproduction and incorrect redirect assertion are documented rather than erased. Original T01–T40 IDs/denominators unchanged. [Evidence](FINANCE_STATE_20261110.md).

**Finance section 6 — complete third offer (S08; T09–T12/T14), 10 November 2026:** source-bound SC01 availability/terms and calculated amounts → strengthened FIN01; explicit selection/reference → FIN04 and four normal FIN_UI browser cases; missing fees/unavailable source → FIN06 and two negative FIN_UI cases; eligibility distinct from availability → FIN08; unchanged seed/history → FIN07. All passed locally. [Evidence](THIRD_OFFER_20261110.md). Existing source test IDs/criteria were retained; FIN08 is an additional targeted check.

**Finance section 5 — annual-rate precision (S08/S11/S13), 10 November 2026:** percentage units/no extra scaling and four examples → existing rate-format unit; financial preservation → independent golden calculation and browser result equality; consistent cards/selected/frozen summaries → ten FIN_UI viewport cases plus two complete journeys. Nine units and twelve browser cases PASS. [Evidence](RATE_DISPLAY_20261110.md). Original acceptance identifiers and denominators remain unchanged.

**Finance section 4 — master display names, 10 November 2026 (S08/S11/S13):** correct A/B/C names and unchanged provider IDs → BANK_API01 and preservation inventory; selected-bank labels/reopening → BANK_API_A/B/C plus FIN_UI review assertion; new frozen name → two full browser journeys; non-destructive install/repeat/source conflict/demo boundary → BANK_SEED01–05 and FIN07. All checks PASS locally. Original T01–T40 IDs remain unchanged. [Exact scope, commands and evidence](BANK_DISPLAY_NAMES_20261110.md).

**Finance section 3 — stale results/races/duplicates, 10 November 2026 (S08; existing T09–T12/T14 dependencies):** immediate current-state/selection gating → finance current-state unit and FIN_UI/AUTO_UI; persisted write order → RACE_API01/03 and delayed-dispatch RACE_UI; identical retries → RACE_API02/FIN02; active-result expiry and immutable old results → RACE_API04 and comparison/active-offer RACE_UI; no expiry loop → RACE_API05; expired quote → RACE_API06; click/server expiry → current-state unit/RACE_API07; failure/error-only retry → delayed-dispatch RACE_UI. All mapped checks executed and passed locally. [Detailed evidence](FINANCE_RACE_RESULTS_20261110.md). Original T01–T40 IDs remain unchanged.

**Finance automatic-save A–E follow-up, 10 November 2026:** A→FIN_UI/FIN01; B/C→coalesced edits/late responses; D→AUTO_API01/FIN02/reopen; E→AUTO_API03/new-quote and mid-request-change browser cases. Invalid/partial/zero inputs, exact context and no false Saved/CURRENT have separate negative checks. Original T01–T40 identifiers remain unchanged. [Current mapped evidence](FINANCE_AUTOSAVE_RESULTS_20261110.md).

**Finance/S08 repair, 10 November 2026 (T09–T12/T14; permission and lifecycle dependencies):** valid autosave and reuse → FIN01/02, Finance input units and FIN_UI; exact costs/two decimals → FIN01 and rate units; invalid/expired/missing-fee behavior → FIN03/06 and FIN_UI negative cases; explicit selection, same reference and immutable prior results → FIN04; authorization/CSRF → FIN05; additive seed/history → FIN07. Customer/Vehicle and downstream compatibility → 50 existing browser cases, 24 API groups and two full presenter journeys. [Evidence and limits](FINANCE_REPAIR_RESULTS_20261110.md). Original T01–T40 IDs remain unchanged; no whole-suite or production acceptance is inferred.

**10 November 2026 — Vehicle acceptance A–H (S07/S08 and Customer compatibility):** A/B/G map to card/layout cases and VEH01/PRE01/02/08; C maps to preview race/failure/expiry/mismatch and PRE03/06/07/08; D/E map to CONT01–04, save-loss/retry and VEH03/04; F maps to CONT01/04 and REC_UI/REC02/04/07; H maps to Customer-state, branch/permission negatives, REC01–07, fallback/layout and full journeys. A–H PASS in Chromium/WebKit; Firefox's 26 attempts fail before browser launch and remain BLOCKED. [Current matrix and evidence](VEHICLE_ACCEPTANCE_20261110.md). No source criterion was renumbered or removed.

**10 November 2026 — Vehicle record preservation (S07/S08; T07/T09/T12/T14/T15/T21):** REC01/02 prove read-only browsing, no reference/customer/application allocation, same purchase identity/status, preserved quote/history and isolation from a second purchase; REC03/04 prove retained originals and required invalidation/reselection using the same reference; REC05 proves immutable replacement versions and explicit-only dual submission; REC06/07 prove editing restrictions and reopened persisted state. REC_UI verifies saved car restoration and lead status after refresh/sign-out/Resume. [Actual current results](VEHICLE_RECORDS_RESULTS_20261110.md). Source T01–T40 IDs and historical evidence remain unchanged.

**10 November 2026 — save before Finance (S07/S08, T08/T09/T12/T14):** CONT01 verifies locked exact selection and save/read-before-navigation with the newest saved total/version; CONT02 retains a failed-save preview without another retrieval; CONT03 reuses a committed quote after confirmation-read failure; CONT04 rejects a mismatched confirmation. These eight Chromium/WebKit cases join 28 passing existing Vehicle cases. PRE01–08/VEH01–09 retain server expiry/authorization/concurrency/comparison rules. [Current evidence](VEHICLE_CONTINUE_RESULTS_20261110.md). No source acceptance IDs were renumbered and no full historical acceptance pass is inferred.

**10 November 2026 — Vehicle automatic preview (S07/T08/T09):** PRE01/02 prove read-only retrieval, exact components and source-limited validity; PRE03/06/07/08 reject wrong-price, cross-purchase, altered, changed-source and expired previews; PRE04 proves exact reviewed values/expiry are saved without quote-version churn; PRE05 retains authorization/CSRF. Eight new browser cases prove latest-selection, loading, expiry and recovery behavior; 20 existing card/save cases pass. Existing Customer/downstream checks are recorded in the [current result report](VEHICLE_PREVIEW_RESULTS_20261110.md). No original T01–T40 IDs were changed and no full acceptance rerun is claimed.

**10 November 2026 — compact Vehicle card follow-up (S07/T08/T09):** database-backed cards preserve branch scope, actual price/variant IDs and the exact saved selection through a four-card cap. Three option units and the existing three seed units cover selection/availability; 20 browser cases cover images/fallback, swatches, radio input, actual two-column placement, five sizes and saved/retired choices. VEH01–09 and ARCH01–04 pass unchanged. [Current candidate and results](VEHICLE_CARDS_RESULTS_20261110.md). No complete historical acceptance rerun is implied.

**10 November 2026 — Vehicle/S07:** the dropdown and separate Save action are replaced by three database-backed illustrated cards and one save-before-Finance action. VEH01/08/09 cover catalogue scope/effectivity and additive seeds (T07/T08); VEH02/03/05/06 cover exact quotation persistence, concurrency and no premature reference/delivery (T09/T14); VEH04/05 cover preserved unchanged comparisons and changed-quote invalidation (T12); VEH07 covers authorization/CSRF. Fourteen Vehicle browser cases cover all five target sizes and failure/resume recovery; 64 existing Customer cases and 2 complete journeys verify compatibility. [Detailed results](VEHICLE_REPAIR_RESULTS_20261110.md). Original S/T identifiers and historical results remain unchanged; these scoped checks do not claim every original criterion was rerun.

**5 November 2026 — owner acceptance checks 1–8:** AC01 direct one-input entry; AC02 same-profile identifiers; AC03 database/zero/missing data; AC04 removed demo prerequisites; AC05 errors/ambiguity; AC06 read-only/race-safe searches; AC07 idempotent draft/Vehicle handoff; AC08 authorization/resume/downstream. All PASS in the verified local Chromium/WebKit scope, with Firefox/physical-device limits recorded separately. [Criterion-to-test mapping and affected files](CUSTOMER_HANDOFF_ACCEPTANCE_20261105.md) · [Actual evidence](../test-results/customer-acceptance-20261105/acceptance-summary.json). These owner checks supplement, and do not renumber or claim wholesale rerun of, T01–T40.

**5 November 2026 — current section 9 / S04/S06 seed usability:** persisted three-identifier lookup → SEED01/02; four distinct financial summaries and NULL versus zero → SEED03 and six browser cases; direct format/no fallback → SEED04; scope/authentication → SEED05 and LOOKUP04/08; additive/repeatable installation → SEED-PRESERVE/SEED-REPEAT plus nine unit tests; unchanged later journey → LOOKUP07. Uses existing source-profile, behavior, identifier and seed-ledger tables, with no new migration. Source T01–T40 IDs are preserved, not renumbered or all claimed rerun. [Evidence](PRESENTER_SEED_RESULTS_20261105.md) · [Presenter values](DEMO_CUSTOMER_LOOKUP.md).

**5 November 2026 — customer state preservation (S04/S06):** read-only lookup → STATE01/06; one save on Continue/retry → STATE02 and lost-response browser case; separate purchases → STATE03; restored identifier/profile/quote and existing draft → STATE04 plus five viewport cases per engine; wrong/stale/tampered/expired/cross-scope selection → STATE05/07/08; reference allocation, documents and two deliveries → STATE09 and full browser journeys; tenant-protected receipts → STATE10; restart → STATE11. Source T01–T40 IDs remain unchanged. [Current evidence and limits](CUSTOMER_STATE_RESULTS_20261105.md).

**5 November 2026 — S04/S06 missing-data/error handling:** ERROR01–06 and lookup/browser regressions cover invalid format without a request, exact no-match text/no records, ambiguity denial, retry without stale data, minimum readiness, profile masking and retained session/tenant/branch access. The ambiguity response fixture is distinguished from the tested database uniqueness constraint. [Current evidence](CUSTOMER_ERROR_RESULTS_20261105.md). Source T01–T40 IDs remain unchanged.

**5 November 2026 — S04/S06 Customer presentation:** same headings and summary components on New Application and saved Customer; no default profile before retrieval, extra lookup/sample button or technical Customer banner. Existing edit/history APIs and S07–S13 are retained. Thirty-eight distinct browser cases exercise empty state, tablet layout, profile edits, retrieval recovery, resume and complete local submission. [Evidence](CUSTOMER_SCREEN_RESULTS_20261105.md). No source-test identifiers or backend rules changed.

**5 November 2026 — S04/S06 and removed S05 prerequisites:** ONBOARD01–05 prove simulated retrieval without consent/OTP/identity events, operation-specific simulation guards, and API/worker production refusal. LOOKUP01–08 and 22 browser cases cover lookup safety plus existing S07–S13 completion. Separate exact-version dealer/bank sharing remains mandatory. [Latest report](ONBOARDING_SIMPLIFICATION_RESULTS_20261105.md); source T01–T40 IDs are unchanged and were not wholly rerun.

**5 November 2026 — S04/S06 stored-profile display:** PROFILE01–04 extend lookup coverage with 33 identifiers/11 distinct customers and profiles, contact/date fields, unknown versus zero, declared-data preservation and authenticated/tenant-scoped reads. Twenty-four browser cases include same-screen display and S07–S13 regression. [Latest evidence](CUSTOMER_PROFILE_RESULTS_20261105.md). No source-test IDs or later business requirements changed.

**5 November 2026 — latest S04/S06 follow-up:** one-input Enter lookup now displays the profile on the same screen, gates continuation on successful loading, clears on edit and guards duplicate/stale asynchronous responses. LOOKUP01–08, 2 normalization units and 20 Chromium/WebKit cases cover identity consistency, errors/races, tenant/CSRF denial and downstream S07–S13 regression. [Current evidence](CUSTOMER_LOOKUP_ASYNC_RESULTS_20261105.md). Earlier T01–T40 IDs and evidence are preserved; not all were rerun.

**5 November 2026 — customer lookup repair:** New Application and Customer now use one Mobile/Aadhaar/PAN lookup against the local simulated database. Scenario selection, profile role-play, demo-code and identity buttons are removed from these screens. The later recipient permissions and document/submission controls remain. See [current lookup results and tester steps](CUSTOMER_LOOKUP_RESULTS_20261105.md); earlier full-suite claims below remain historical.

**5 November 2026 — named sample downloads/recovery:** the API now sends the correct document-type/DM-reference filename, including for existing links. Checklist/preflight explain swapped samples and safe files still awaiting review. Two complete Chromium/WebKit download-to-delivery journeys and four date regressions passed; [evidence and resume steps](SAMPLE_DOWNLOAD_RESULTS_20261105.md). The user's saved lead was inspected only, not approved or submitted.

**5 November 2026 — document date selection:** S10 now has a required calendar/date picker, preserved date prefill and clearer validation. Four Chromium/WebKit document journeys passed on desktop/narrow layouts; exact selected dates persisted and original extraction/hash stayed unchanged. [Results and steps](DOCUMENT_DATE_RESULTS_20261105.md). Earlier full-suite results were not rerun for this change.

**5 November 2026 — dashboard/access usability:** four dashboard totals now open their matching purchase lists; Resume/View guidance added. Nine isolated staff-access checks and eight Chromium/WebKit browser checks passed. [Current results](DASHBOARD_ACCESS_RESULTS_20261105.md) and [tester steps](TESTING_LOGIN_AND_DASHBOARD.md). Earlier candidate/full-suite evidence below is historical and was not wholly rerun.

**23 October 2026 — account/customer naming update:** current logins are `riya` and `boundary`. Customer display/current record names omit the former trailing “Demo”; synthetic labels remain. See [naming update verification](NAME_UPDATE_20261023.md). Earlier candidate hashes/full-suite results below describe the pre-rename build; only the affected checks listed in the new report were rerun.

Section 13 delivery, 23 October: [handover index](HANDOVER.md) maps every requested artifact to its actual location. H13 access/API/private-file checks supplement, without renumbering or replacing, T01–T40. No criterion is closed by packaging alone; T30/T31 and performance limits remain explicit.

Authority: the approved Phase 1 prompt, the 29-page screen pack, the 50-page technical specification and the original relational model. D01–D12 resolutions are in DECISIONS.md. This is the new brand-neutral salesperson demo, not the retired runtime.

Section 3 structure update: the former flat domain files now re-export implementations from `api/src/modules/{identity,customer,catalogue,eligibility,application,document,outbound,simulation,audit}`. Existing S/SC/T identifiers and their business assertions are retained. ARCH01–ARCH04 additionally cover the acyclic module graph, exactly five services, exact pins, browser/server separation and preservation of the 45 API method/path combinations. See `APPLICATION_STRUCTURE.md` and `STRUCTURE_VALIDATION_20261022.md` for this candidate's changed files and rerun evidence. Prior JSON evidence is retained under `test-results/before-structure-20261022/`.

## Screen families

| Source | Delivered behavior | Evidence |
|---|---|---|
| S01 | Named login, current active branch choices, explicit multi-branch selection/switch with session rotation, expiry/logout. Primary account has one showroom. | modules/identity; SCREEN-API-01/02; branches.spec.ts; API/deep |
| S02 | Persisted branch counts, recent work and New application. | search.ts; browser dashboard; acceptance T33 |
| S03 | Server search by reference/name/exact demo contact, status/bank/vehicle/date filters, pagination and server-masked contact rows. | search.ts; acceptance T33; SCREEN-API-03; browser |
| S04 | Single Mobile/Aadhaar/PAN sample lookup; tenant/branch match, reusable customer, one draft per request key. Latest owner-requested repair. | LOOKUP01–05; customer-lookup.spec.ts |
| S05 | Visible onboarding code/role-play step superseded by owner request on 5 Nov. Legacy endpoints retained; no verification/consent fabricated by lookup. | LOOKUP01/06; legacy API T04/T05/T03 |
| S06 | Retrieved/declared profile versions, address/employment, aggregate financial fields, reason/history. | acceptance T06/T12; browser declared-profile/XSS-text test |
| S07 | Branch-enabled fictional brand/model/variant/colour and frozen quotation components. | finance.ts/journey.ts; unit/deep/acceptance |
| S08 | Exact loan invariant, Decimal schedule, all three bank outcomes, explicit selection, permanent reference/checklist. | golden fixture; API T10–T14; full costs at five sizes |
| S09 | Private bytes; same-reservation UI retry after lost response; concurrent finalize; ClamAV; vehicle/quote-bound watermarked samples; camera/file fallback. | S7-01/02/03, S7-UI1/2, API/deep/lifecycle; physical camera NOT_RUN |
| S10 | Portrait tabs / landscape split, safe raster, immutable exact-hash fixture/manual provenance, original extraction separated from corrections and named review history; wrong-type/purchase blocked. | S7-03/04/05/06, browser; T18–T20 |
| S11 | Current preflight, independent permissions, seeded leaf-field/document allowlists, exact-version worker check, immutable snapshot/outbox. | S7-07/08, API T21/T22; lifecycle replacement/withdrawal |
| S12 | Independent local CRM/bank receipts, bounded retry, acceptance-timeout reconciliation. | SC05/SC05B/SC06; worker crash/exhaustion |
| S13 | Reopen reference, hash-verified frozen summary and exact document version/recipient/hash/download, attempts and internal timeline. | browser refresh and snapshot assertions; prior recovery evidence separately dated |

## Scenarios

Dataset **PHASE1/v1**, seeded once per demo tenant. SC01, SC02, SC03, SC04, SC05, SC06, SC07, SC08 and SC09 have executable API coverage. SC01 also has full browser coverage. SC05B adds the required inverse failure. SC10 isolates unknown fees. SC09 uses the separate boundary account/tenant fixtures; selecting its label alone does not grant elevated access. Actual test functions and assertions, rather than scenario labels, are the evidence.

## Acceptance index

PASS below means the listed local assertions passed. It is not provider certification, an exhaustive security review, a production policy approval or a percentage. JSON evidence retains individual assertions and command exits. T30 remains BLOCKED for the requested Firefox engine; T31 remains NOT_RUN.

Evidence keys: **U** unit.test.ts; **A** api-results.json; **D** deep-results.json; **L** lifecycle-results.json; **C** acceptance-results.json; **B** browser-results.json/screenshots; **R** recovery-results.json/restore-results.json; **P** password-reset-results.json. All JSON paths are under `test-results/`.

| ID | Status | Tested assertion / evidence |
|---|---|---|
| T01 | PASS | Active login; current assignment revocation; wrong branch denied; named reset revokes sessions. A/D/P |
| T02 | PASS | Cross-tenant purchase/file inaccessible, unauthorized branch rejected; runtime is non-owner/non-bypass, RLS and pooled tenant contexts. A/D |
| T03 | PASS | Explicit refusal blocks retrieval; queued withdrawal blocks unsent sharing. A/L |
| T04 | PASS | Correct/invalid/expired/locked challenge, SC02 failure; persisted attempt/cooldown metadata. A/D/B |
| T05 | PASS | Consumed and superseded codes cannot verify; contact success does not imply identity/profile. A/D |
| T06 | PASS | Retrieved versus declared version; unknown optional money remains null; original scenario source unchanged. C/B |
| T07 | PASS | Same customer has separate purchase IDs, quote/evaluation bindings and permanent references. A/C/L |
| T08 | PASS | Disabled brand/variant, foreign price and expired source rejected. C/D |
| T09 | PASS | Exact components/discount boundary, immutable quote versions, expiry and stale row guard. U/A/D |
| T10 | PASS | Principal/down-payment invariant, decimal precision, negative/overflow and fractional-tenure boundaries. U/A/D |
| T11 | PASS | Golden fixture, zero interest, final payoff, fee null distinct from zero and unknown-fee selection blocked. U/A |
| T12 | PASS | Quote/profile changes stale the comparison; another purchase's profile update cannot reuse old selection. A/C |
| T13 | PASS | All participating outcomes remain visible; SC03 has no selectable lender; SC10 incomplete fee remains explicit. A/C/B |
| T14 | PASS | Repeated/concurrent selection preserves one current selection/reference/checklist. A/C |
| T15 | PASS | Persisted bytes; interrupted finalize denied, repeat finalize returns the same version; version survives reload. A/D/B |
| T16 | PASS | Actual ClamAV benign/EICAR engine test; MIME/traversal/malformed/size/page limits; unsafe upload quarantined. D |
| T17 | PASS | Unknown/stale definitions and scanner outage fail closed; unsafe file has no OCR, preview or submission readiness. D |
| T18 | PASS | SHA-bound fixture provenance; confidence/regions stay null; original field retained after attempted correction, reviewer/time/reason recorded. A/L |
| T19 | PASS | Wrong purchase reference remains blocked even if edited to the target; exact-version/customer/reference/amount confirmation. A/L |
| T20 | PASS | Replacement supersedes prior match and granted sharing; new evidence cannot use old readiness. L |
| T21 | PASS | Missing/unsafe evidence blocks final freeze, actionable preflight blockers; scope-bound separate sharing required. A/D/L/B |
| T22 | PASS | Concurrent repeated submit produces one snapshot/event and two destinations; browser refresh remains saved. A/B |
| T23 | PASS | CRM failure leaves bank success untouched; inverse scenario independently retries bank. A |
| T24 | PASS | Acceptance then lost acknowledgment uses saved receipt; duplicate replay preserves receipt and attempt count. A/L |
| T25 | PASS | Local transport outcomes stay separate from lending decisions; no callback/sanction/disbursement route or screen. A/B and bounded route inventory |
| T26 | PASS | Post-submission edits denied; frozen object hashes verified after restart/restore. A/R |
| T27 | PASS | Cross-tenant preview denied; authenticated resolver uses the same current assignment/session controls as protected API actions. A/D |
| T28 | PASS | CSRF/origin denial, immediate logout/reset revocation, empty browser storage, reopened protected route requires login; markup remains inert profile text. A/D/C/B/P |
| T29 | PASS | Saved state after refresh; stale version conflict; offline click creates no submission and does not silently resend. D/B |
| T30 | BLOCKED | Full desktop/portrait/landscape journeys pass Chromium and WebKit; five-size cost layouts and keyboard focus tested. Current Firefox probe fails before page launch (`spawn UNKNOWN`). B; firefox-probe.json and PHASE1_ACCEPTANCE_20261023.md; earlier launch evidence retained. |
| T31 | NOT_RUN | No named physical Android/iPad/camera hardware was available. Emulation is not device acceptance. |
| T32 | PASS | Normal stop/start and consistent DB+object backup; isolated restore checks hashes, previews, references and receipt state with outbound workers disabled. R |
| T33 | PASS | Persisted branch cohort counts/search/pagination; no injected query broadens results; no raw income in list. C/B |
| T34 | PASS | Production/live-provider flags rejected; disabled/mismatched demo dataset fails closed; endpoints restricted to seeded local simulator routes. D plus server guards |
| T35 | PASS | Real worker termination/lease recovery; receipt reconciliation; exhausted three-attempt job cannot issue a fourth request or reset successful peer. L/C |
| T36 | PASS | Canary and credential/key absence in service logs; audit excludes OTP/password values. D/C |
| T37 | PASS | Safe seed reapplication preserves source counts and all user-created purchase IDs/evidence. R |
| T38 | PASS | Withdraw while worker paused; both unsent destinations become BLOCKED without receipts. L |
| T39 | PASS | Structured userMessage/code/correlationId, visible saved-state errors, expired session and current assignment checks. A/D/C/B |
| T40 | PASS | Start script waits for database/migrations/scanner/all five services and API/frontend, uses one explicit loopback URL and preserves work. S10-U1/U2/I1–I5; R/diagnostics |

## Limits of this evidence

- Firefox needs a working Windows runtime before that engine's journey can be accepted. The failed launch is retained rather than renamed a pass.
- Physical camera stream lifecycle is implemented, but hardware permission/orientation/capture/interruption acceptance is not performed.
- No load, uptime, independent penetration-test, formal accessibility certification or live-provider acceptance is claimed.
- Whole-file upload retries are implemented; byte-range/chunk resume is not part of this phase.
- No destructive retention execution, bank amendment or production release is included. This follows the approved demo boundary.

## Section 4 validation update

See SCREEN_VALIDATION_20261022.md for the historical 59-group evidence. SCREEN-API-01–04 extend S01/S03/S06/S08; the route fixture deliberately adds POST /session/branch while preserving the prior 45. Ten full browser journeys cover S01–S13 at all five sizes across Chromium/WebKit, plus two branch/expiry checks. T30 remains BLOCKED for Firefox and T31 NOT_RUN for physical devices. The earlier P/R password/isolated-restore evidence is retained as historical, not rerun in this change.

## Section 5 validation update

Current candidate: DATABASE_AND_SIMULATION_20261022.md; source `3d1c663157e8a3c01533d9693d4a3799b075c943ed78962346ef984ee58a8aa8`. SEED01–12 extend S04/S06/S07/S08/S12, D03/D04/D08/D09 and T07/T11/T12/T23/T24/T34/T37. All prior S/SC/T criteria remain; no denominator was changed. The 71 executable groups and a separate recovery check passed. The current recovery report reruns T32/T37/T40 after migrations 004/005. T30 remains BLOCKED for Firefox and T31 NOT_RUN for physical devices. Latest exact test/screenshot hashes: test-results/seed-handover-summary.json.

## Section 6 — 2026-10-22T11:26:22.625Z

S04/S05/S06, T03–T07: S6-01/06/07 prove session/current-permission binding, separate contact/identity, existing-customer handoff and preflight denial. S08, T09–T14/T29: independent BigInt oracle plus S6-02/03/04/05 prove exact costs, one persisted evaluation, one permanent lead under concurrent repeat, current-input guards and no dispatch. Browser journeys at all five sizes cover code hiding and unsaved-input blocking. Source cae2fac9975a3dd0a8ce71a40255e21ab5ab968eae0ccf474a12ee7c189d7eae; 79 groups/14 stages pass. See CUSTOMER_FINANCE_VALIDATION_20261022.md. Prior restoration and physical/provider limits remain separately stated.

## Section 7 current evidence

2026-10-22T13:05:43.092Z: S09/S10/S11 and T15–T22/T27/T32/T35/T37/T40 were rerun on 1a5f5ee2a5c80795181c2d451797ea0f4a75e4b8cc385506d00ecac554e4d671. S7-01–09 add fixture/vehicle provenance, concurrent finalize, immutable evidence, unknown/manual extraction, wrong-type/purchase rejection, replacement permission invalidation, recipient projections, original hash corruption and changed-checklist/quote regression. S7-UI1 passed in both engines; S7-UI2 synthetic media cleanup passed in Chromium and is explicitly skipped in WebKit. Normal restart and isolated encrypted restoration are fresh. [Full evidence and limits](DOCUMENT_VALIDATION_20261022.md).

## Section 8

S11: S8-01–04, S8-11 and S8-UI2 cover prepared scope, current preflight, atomic freeze and linked recovery. S12: S8-05–10 cover independent delivery, exact evidence, leases, withdrawal, pending/unknown receipts and bounded backoff. S13: S8-UI1 and existing snapshot/download tests cover reopening the same immutable purchase after response loss. Canonical verification route regression: S8-12. [Submission validation](SUBMISSION_VALIDATION_20261022.md) records actual commands and current candidate results.

## Section 9 — security boundaries

S9-01–08, S9-H1–H4 and S9-UI1–UI3 extend T01/T02/T04/T05/T27/T28/T29/T34/T36/T37/T40 without replacing their earlier requirements. See SECURITY_VALIDATION_20261022.md. All 43 protected REST method/path combinations receive an anonymous denial check; cross-tenant and role denial checks cover business aggregates and originals/previews. Worker permissions and pooled commit/rollback contexts are exercised independently. Initial regression evidence is retained; only the final candidate's completed runs establish acceptance.

## Section 10 — local startup and recovery

T32/T37/T40: S10-U1/U3, S10-I1/I2/I5 and S10-B1–B4 cover ordered prerequisite failure, normal restart with unchanged keys/seeds/work, stopped-worker readiness, overlap exclusion, authenticated backup failures and exact database/object/mapping/receipt recovery. T28/T34/T40: S10-U2/I3/I4 prove explicit port selection, old-origin/CSRF denial, private deployment validation and a real listener conflict without killing it or creating a second application. T26/T32: isolated restore checks frozen snapshots, original hashes, all previews and the encrypted recovery inventory; its workers never run. Existing security and selected browser regressions are rerun as recorded in STARTUP_RECOVERY_VALIDATION_20261023.md. No S/SC/T denominator changed; physical LAN/HTTPS, off-device/PITR and destructive reset are not executed.

## Section 11 — implementation sequence and current acceptance

The six increments are recorded in IMPLEMENTATION_PLAN.md. S11-C1–C4 extend the internal request-contract and T01/T03/T09/T10/T14/T21/T22/T28 checks: all existing routes, valid decimal-string inputs, current consent, idempotency, stale-version denial and no premature dispatch. Request schemas do not replace backend transaction validation. S11-R1–R3 reject missing/failed/stale/reordered acceptance stages and changed source/test fingerprints. The stage manifest preserves earlier requirements while adding these checks and final restart/isolated restoration. No denominator or business scope is reduced. PHASE1_ACCEPTANCE_20261023.md records the actual completed run; T30 Firefox and T31 physical-device gates retain their honest status. Prior status/history and JSON evidence are retained.

## Section 12 — source-exact test register

[TEST_REGISTER_20261023.md](TEST_REGISTER_20261023.md) is the historical per-test authority for run `6a66ef9b-42b0-4483-9e64-f4634567a840`. It preserves all forty assertions from technical pages 27–30 and links commands, actual outcomes, exact source/image/migration/seed identities and archived evidence. Source PDF checksum and unchanged IDs are in `tests/contracts/source-acceptance.json`. Older section reports remain historical.

S12-DB1/DB2 test migrations 006/007's immutable evidence, document ownership uniqueness, exactly two destinations, valid states/budgets and unique attempts in an isolated database. S12-DEMO1–4 test SC01 reopen and SC05/SC05B affected-destination retry, then preservation after restart/restore. S12-COHORT compares complete branch pagination and dashboard status counts with PostgreSQL; S12-SC09 exercises the named boundary scenario. S12-R1–R4 reject absent/unknown result states and preserve skipped/unperformed outcomes. These extend T01–T40 rather than renumbering them.

All SC01–SC09 have linked local assertions; SC05B adds the inverse failure and SC10 retains missing fees. Current source-test outcomes: 38 PASS, T30 BLOCKED because Firefox fails before launch, and T31 NOT_RUN without a named actual device. The functional suite does not measure the specification's five-session/100-application p95 performance workload. No live-provider or physical-device result is inferred from local simulation or desktop emulation.
