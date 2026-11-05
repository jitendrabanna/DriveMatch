# Phase 1 traceability — 22 October 2026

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
| S04 | New or existing fictional customer, visible SC selector, idempotent durable draft, explicit profile choice. | journey.ts; concurrent draft and refusal tests |
| S05 | Same-device customer role-play, current demo code, expiry/cooldown/attempts and separate identity simulation. | API T04/T05; deep negative cases; browser |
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

[TEST_REGISTER_20261023.md](TEST_REGISTER_20261023.md) is the current per-test authority for run `6a66ef9b-42b0-4483-9e64-f4634567a840`. It preserves all forty assertions from technical pages 27–30 and links commands, actual outcomes, exact source/image/migration/seed identities and archived evidence. Source PDF checksum and unchanged IDs are in `tests/contracts/source-acceptance.json`. Older section reports remain historical.

S12-DB1/DB2 test migrations 006/007's immutable evidence, document ownership uniqueness, exactly two destinations, valid states/budgets and unique attempts in an isolated database. S12-DEMO1–4 test SC01 reopen and SC05/SC05B affected-destination retry, then preservation after restart/restore. S12-COHORT compares complete branch pagination and dashboard status counts with PostgreSQL; S12-SC09 exercises the named boundary scenario. S12-R1–R4 reject absent/unknown result states and preserve skipped/unperformed outcomes. These extend T01–T40 rather than renumbering them.

All SC01–SC09 have linked local assertions; SC05B adds the inverse failure and SC10 retains missing fees. Current source-test outcomes: 38 PASS, T30 BLOCKED because Firefox fails before launch, and T31 NOT_RUN without a named actual device. The functional suite does not measure the specification's five-session/100-application p95 performance workload. No live-provider or physical-device result is inferred from local simulation or desktop emulation.
