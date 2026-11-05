# Phase 1 decisions — 22 October 2026

Section 13 handover decision, 23 October: deliver the tested local salesperson candidate and stop. Source archive excludes private credentials/keys and runtime data; actual credentials stay in the gitignored local handover file. Documentation/package checks do not replace browser/device or provider acceptance. No additional role, administration UI or live integration is started.

Authority: the current implementation request and its complete attached Phase 1 prompt. Source PDFs: `D:\DriveMatch-Design-Review-20261021\output\pdf`. The original relationship model is the attachment `230f745e-be5c-4f36-8d46-fa6f763a6db7`. The checkout was empty; no retired code/runtime is restored.

| ID | Authorized local demonstration decision |
|---|---|
| D01 | S01–S13 salesperson journey, dashboard and search only; outbound CRM/bank simulators; no underwriting, callbacks, administration, production or money movement. |
| D02 | Named demo staff, server assignments; 30-minute idle/8-hour absolute sessions. Explicit same-device customer role-play with separate choices and current challenge code. OTP: 120 seconds, 30-second resend cooldown, five attempts. No SMS or real authentication claim. |
| D03 | Versioned aggregate financial summary only; no individual loan accounts or credit report. |
| D04 | Fictional customers, configurable fictional vehicles, Demo Banks A/B/C; isolated access fixtures. SC01 has two complete offers; missing fees is an alternate scenario. |
| D05 | Exact INR decimals, half-up monthly amortization, fixed nominal annual rate, upfront fees/tax, quote total is LTV basis. Unknown required fee makes that offer unselectable. |
| D06 | Separate English profile/dealer/bank notices and version-bound scope. CRM excludes income/score. Booking and token documents to CRM; application form to selected bank. |
| D07 | Routine exact-match salesperson review permitted. Critical reference/customer/amount mismatch cannot be self-approved; replace with correct evidence. |
| D08 | Pre-submit changes preserve reference and invalidate affected comparisons/permissions. Quote: min(source expiry,24h). Evaluation: min(offer,quote expiry,30m). Submitted evidence is immutable. Withdrawal blocks unsent delivery. |
| D09 | Retain the 61 business tables; document narrow support entities. No generic JSON replacement of the domain model. |
| D10 | Actual private files and ClamAV. PDF/JPEG/PNG,10MiB,20 pages,25MP. Unknown/stale/unavailable scanning blocks. No automatic deletion. |
| D11 | Five services under `drivematch`; canonical same-origin `http://localhost:7180`, loopback only. Physical HTTPS/device acceptance separate. |
| D12 | Preserve SC01–SC09 and T01–T40. Record actual results. No provider/production claims. |

## Resolved discrepancies

- Earlier PDF “wait before coding” is superseded for this local phase.
- Illustrated Bank B missing fee is not SC01; successful comparison uses two complete offers.
- Illustrated DM number is a sample; database sequence assigns each real demo purchase.
- Older Maruti-only/retired application requirements do not replace this authorized brand-neutral baseline.
- Reference illustrations are visual guidance, not application content or execution evidence.

## Implementation sequence

Foundation and schema → customer/quote → finance/selection → safe documents/review → atomic outbound/recovery → API/browser/restart/restore verification. External provider and physical-device acceptance remain outside local results.

## Section 11 continuation — 23 October 2026

The authorized sequence continues in the existing implementation; no re-scaffolding is required. D01–D12 and the Section 10 explicit-port/private-recovery decisions remain in force. The concise execution plan is [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md). The current gaps selected for coding are internal OpenAPI request-contract coverage and a stale handover generator that still expects seven stages instead of the existing eighteen. Correcting these does not introduce external partner contracts or change the customer/business workflow. Earlier status and test JSON are preserved before edits. Physical devices, live providers and unrelated system configuration remain outside this run.

## D01–D12 confirmation — 22 October 2026, 07:19 UTC

The user's subsequent attachment `cdd1a4f0-df6b-4dda-b373-a68d1fdd4fe4/Pasted text.txt` explicitly confirms the same twelve demo decisions above. Its SHA-256 is `eeb550a8d1584d5d1233af77eeb1199963577037a7ef2665cb8f65c40c0d5edb`. No conflicting decision or additional module was introduced. These instructions remain demo-only; they do not approve production policies or integration access.

Reviewed the existing identity, calculation, consent, document, outbound, seed and traceability implementation. No runtime source or business data needed changing for this confirmation. API, worker and web source files match the prior tested candidate, fingerprint `d1f32c02d814fd60b8192ae492cdbb03743ea21cd8e4243e1720131d13d787ff`.

Fresh checks: `npm test` (three passing calculation tests), `npm run typecheck`, and `Diagnostics-DriveMatch.ps1` all exited 0; the browser entry returned HTTP 200. Five DriveMatch services are running; API mode is DEMO/LOCAL_SIMULATOR and ClamAV reports 1.5.4/signatures 28160. Evidence: `test-results/decision-review-20261022.json`.

The earlier full journey, browser and restore results remain historical evidence for that unchanged candidate; they were not rerun in this confirmation. Firefox remains BLOCKED, physical-device acceptance NOT_RUN, and full generated OpenAPI request schemas incomplete. See IMPLEMENTATION_STATUS.md and TRACEABILITY.md for the detailed limits. The stopping point remains S01–S13.

## Customer and login names — 23 October 2026

The owner requested `riya`/`boundary` and a chosen shared local demonstration password. Passwords remain only in private local configuration, never in migrations, seed files or this document. Migration 008 renames only the identified local presenter accounts and source-matched existing synthetic customers, preserving IDs, branches, purchases, references and immutable evidence. New draft creation and scenario display apply customer-name-v1 (remove a terminal ` Demo`). The checksum-bound PHASE1/v1 master stays unchanged; it records the original fixture source. Existing submitted snapshots and original files keep their historical names. Synthetic workspace/document labels are retained. Ordinary startup must preserve the selected credentials.
