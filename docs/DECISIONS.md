# Phase 1 decisions — 22 October 2026

## 28 November 2026 — Review and immutable Delivery & history

The approved Review/History repair carries the optional zero-or-one general attachment flow into the saved summary and final submission. Review readiness is tied to the application row version plus a hash of the displayed customer, vehicle, bank, financial profile and attachment revision. It settles without periodic readiness polling; relevant changes, expiry or explicit error recovery cause a new check. Final server validation remains authoritative. The one Submit to Dealer CRM action still commits both configured local destinations, with the existing independent retries and recipient allowlists; it is authenticated staff submission intent, not fabricated customer approval.

New phase1-v5 snapshots freeze missing display/configuration fields, exact original file metadata and a private archived copy of the reviewed vehicle image. A source/hash/object-write failure blocks freeze. History reads frozen values and preserves all older documents and audit events; missing historical facts are not inferred from current masters. Delivery progress uses a separate bounded refresh mechanism, with terminal states stopping updates. No new SQL migration, seed, integration, earlier-screen redesign or live-provider change. [Implementation and evidence](REVIEW_HISTORY_LAYOUT_20261128.md).

## 10 November 2026 — Screen 5 Review repair

The requested one-action Review replaces separate role-play sharing choices for the local synthetic demonstration. Preserve the existing independent CRM and selected-bank delivery mechanism, with both recipients stated next to **Submit to Dealer CRM**. Do not infer bank acceptance or create customer-consent grants from this click. New hash-protected phase1-v3 snapshots record server-authenticated staff intent; historical snapshots are not rewritten and retain their original permission checks. Required clean originals, exact reviews/matches, current quotation/offer/profile, staff authorization and environment guards remain mandatory. No Customer/Vehicle/Finance/Document redesign, migration, seed or external integration.

## 5 November 2026 — immediately testable lookup records (current section 9)

Keep all eleven original scenario masters and saved customer corrections unchanged. They have distinct names/identifiers but identical financial source values. Add CUSTOMER_LOOKUP/v2 as a separate checksum-ledgered seed: Neha, Omar, Priya and Ravi have distinct financial summaries and Mobile/Aadhaar/PAN values. Reuse existing profile, behavior and identifier tables; no schema migration is required. These values are deliberately fictional, including leading-zero numbers and DEMO-prefixed PAN samples. Missing values remain NULL and a real zero remains zero. Codes resolve internally; the presenter does not select a scenario. No provider integration, consent or identity verification is implied. [Identifier guide](DEMO_CUSTOMER_LOOKUP.md) and [evidence](PRESENTER_SEED_RESULTS_20261105.md).

Current section 8 behavior remains authoritative over historical save-on-lookup notes below: searching is read-only; **Continue to Vehicle** saves one draft. Final DM allocation and all later steps remain unchanged.

**Current state-preservation amendment, 5 November 2026:** section 8 supersedes the earlier save-on-lookup behavior. Both lookup routes are read-only for business records. Only Continue to Vehicle commits customer/profile/draft and selection receipt. A signed ten-minute selection binds the displayed profile fingerprint to staff session, tenant, branch and optional purchase/version. No raw identifier is embedded in the token. Saving rechecks the bindings; a stable operation key recovers an already committed save after response loss. Intentional new purchases remain separate; existing purchases cannot switch customers. Reopening restores the selected identifier in the input while Aadhaar/PAN summaries remain masked. DM reference allocation still occurs at bank selection. Earlier dated behavior below is historical. [Evidence](CUSTOMER_STATE_RESULTS_20261105.md).

**Customer errors/privacy amendment, 5 November 2026:** validate the shared identifier format before requesting a lookup; retain server validation and scoped matching. No match uses the owner's exact wording. The server examines at most two authorized matches and refuses ambiguity before writes, in addition to existing database uniqueness. Operational lookup failures return a safe retryable error. Profile responses expose masked Aadhaar/PAN only. Clearing/editing/search failures must hide previous data and continuation. No migrations, customer masters or live-provider settings changed. [Evidence](CUSTOMER_ERROR_RESULTS_20261105.md).

**Customer presentation amendment, 5 November 2026:** New Application and saved Customer use the same Customer Profile and Financial Summary — Simulated sections. Enter submits the single identifier input; no separate Retrieve customer button or sample-number panel. Before retrieval, show a concise empty state with no default profile or Continue action. Saved purchases keep a compact reference/save time and the existing collapsed profile-edit/history form. Master data, APIs and later-stage business behavior remain unchanged. See [screen evidence](CUSTOMER_SCREEN_RESULTS_20261105.md).

**Current onboarding amendment, 5 November 2026:** the owner's lookup-only request supersedes D02/D06's visible profile-permission/code/identity sequence for this local demo. Database retrieval does not grant consent or assert real verification. Existing later dealer/bank sharing, staff authentication and local-only safeguards remain. Legacy APIs are retained for historical records/tests and explicitly check their own enabled capabilities; they are not prerequisites for database lookup. See [implementation and verification](ONBOARDING_SIMPLIFICATION_RESULTS_20261105.md).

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

## 5 November 2026 — customer lookup repair (current owner instruction)

The owner explicitly replaces the visible S04/S05 onboarding scenario picker, profile role-play permission, demo-code and identity buttons with Mobile/Aadhaar/PAN lookup in the existing local simulated database. Scope is New Application and Customer; Vehicle, Finance, Documents, Review and Dashboard business behavior is preserved. This supersedes the earlier visible S04/S05 flow only for this demo.

- Lookup is a scoped, authenticated backend operation. Only supplied fictional identifiers match. No live identity/bureau calls, SMS, external financial queries or production configuration is introduced.
- A server-created application lookup receipt records source profile/version and staff retrieval. It satisfies **demo profile readiness** without inserting GRANTED consent or SIMULATED_VERIFIED identity/contact events. The later exact-scope DEALER_SHARE and BANK_SHARE choices are still mandatory.
- New purchases use the existing SC01 ordinary transport behavior. Customer source records remain separate; entering Esha's number does not silently choose a CRM-failure transport scenario. Negative scenario APIs/fixtures remain for regression testing; no scenario picker is shown in onboarding.
- Each stable request key produces one draft. A new request creates another purchase; repeated lookup numbers reuse a canonical lookup customer within that tenant/branch. Existing historically duplicated customer records are not merged or rewritten. An older draft can retrieve only its own source customer and cannot override a recorded refusal or a submitted/withdrawn purchase.
- The supplied PHASE1/v1 master is unchanged. CUSTOMER_LOOKUP/v1 adds clearly fictional numbers: mobile 0000000001 and Aadhaar 000000000001 and PAN DEMOA0001A all identify Asha. These are not real identity identifiers. Unknown inputs are rejected without storing or echoing the supplied value. Existing declared profile versions are retained, not overwritten by repeated retrieval.
- No production identity, financial-data permission or legal acceptance is claimed from a simulated database lookup. Physical-device tests and real provider acceptance remain separate.

### Same-screen lookup continuation — 5 November 2026

The subsequent stored-profile request also exposes existing customer contact/date and related address/employment fields, with a compact Simulated profile label. Reuse stored customer birth date first and associated source birth date when absent; use the scoped configured synthetic mobile mapping. Email remains null unless stored. New retrieval must not manufacture missing address/employer/occupation values; historical saved values are preserved. Shared display components distinguish unknowns from zero and retain declared profile versions. This read-model change adds no migration or external provider access.

Enter retrieves and displays the saved customer/financial profile on Customer Details. Only Continue navigates to Vehicle. A synchronous in-flight guard prevents duplicates; editing cancels the transport and invalidates its generation so even an uncancellable late response cannot replace a newer result. Existing purchase lookup remains same-customer only. Successful lookup still saves a durable draft; transport cancellation is not database rollback. Retries reuse the screen's operation key for unchanged input. New operations create separate purchases. Identifiers remain strings and exact matching is performed server-side after formatting normalization; explicit +91 mobile prefixes are supported without treating a bare twelve-digit Aadhaar as a mobile. No live-provider contract or verification claim is introduced.
# Vehicle-only repair — 10 November 2026

The requested three cards use the existing two fictional catalogue vehicles plus one additive, versioned `VEHICLE_CARDS/1` fixture (Demo Summit Cross, Red). Its five relational records per tenant are installed once; startup never overwrites existing prices, dates or saved applications. This is synthetic catalogue data, not an OEM feed. Original local SVG car illustrations avoid remote image requests and do not imply manufacturer photographs.

The separate quotation-save button is replaced by Continue to Finance. Selection previews server-calculated components without writes; Continue saves through the existing authorized quote action. Exact unchanged retries reuse the current quotation, while real changes retain existing version/invalidation behavior. Customer lookup and its source files remain unchanged. No Finance, Document, Review, header or Dashboard redesign is included.

## 10 November 2026 — Finance repair decisions

The user selected State Bank of India, HDFC Bank and ICICI Bank as Finance display names. They alias the existing local A/B/C identities only; no genuine offer, authorization, live integration or historical snapshot change is implied. Current valid comparisons are reused; material input changes still invalidate selection through the existing service. Automatic comparison uses a 600 ms debounce and serial requests with exact-input checks. Explicit bank confirmation remains required. Only SC01 gets an additive complete third offer; the existing SC10 missing-fee case remains blocked. See [implementation and test evidence](FINANCE_REPAIR_RESULTS_20261110.md).

## Detailed Finance autosave — 10 November 2026

Use 500 ms instead of the earlier 600 ms debounce and coordinate tenure edits through the same pending snapshot. Preserve raw amount strings with a decimal keyboard hint because installed Chromium/WebKit normalize a trailing decimal point in native number inputs. Reject that unfinished input without saving. Capture exact purchase/customer/profile/quote context; reuse only matching unexpired authoritative results. No changes to Decimal financial calculations, consent/selection, Customer, Vehicle or later screens. [Evidence](FINANCE_AUTOSAVE_RESULTS_20261110.md).

## Finance stale results and retry — 10 November 2026

The automatic context-backed evaluation must carry the captured application revision. Existing row locks and revision checks protect the persisted order, while exact valid retries reuse the committed comparison. A known UNAVAILABLE result remains a visible outcome and its past expiry does not trigger repeated refreshes. An active result's expiry invalidates the displayed/cached comparison; automatic refresh creates new evidence rather than extending the old expiry. Quote expiry still requires Vehicle. Failed inputs wait for the error-only Retry comparison action or a materially changed valid input; equivalent formatting is not an automatic retry. No live integration, schema, seed or calculation change. [Evidence](FINANCE_RACE_RESULTS_20261110.md).

## Current bank display names — 10 November 2026, Finance section 4

The latest explicit owner mapping supersedes the previous Finance-only aliases: A → HDFC Bank, B → ICICI Bank, C → State Bank of India. Use the existing `banks.name` master, updated by checksum-bound BANK_DISPLAY_NAMES/v1, so Finance results, selected-bank Review labels, catalogue filters and new snapshots agree. Stable IDs/codes, sample rates/fees and all existing financial evidence remain unchanged. Remove the frontend name-map function. Historical submitted objects are not relabelled; their exact recorded content/hash remains authoritative. No logo, external link, live connection, partnership claim or additional disclaimer panel is introduced. [Implementation and evidence](BANK_DISPLAY_NAMES_20261110.md).

## 28 November 2026 — approved Documents simplification

The current user prompt supersedes three mandatory typed documents and manual OCR/matching for the local demo Documents journey. Zero/one general attachment is valid after automatic real safety checks. Legacy files are retained and never auto-selected. To preserve recipient boundaries, the optional general file is sent to CRM only; bank routing and the structured bank payload are unchanged. New snapshots use phase1-v4/allowlist-v3; historical snapshots keep their original rules. No customer approvals or extraction records are manufactured. Details: [Documents report](DOCUMENTS_LAYOUT_20261128.md).
