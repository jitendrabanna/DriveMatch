# Local API handover

Same-origin base: `http://localhost:7180/api/v1`. Swagger route catalogue: `/api/docs`; OpenAPI JSON: `/api/docs-json`. This is the application's REST API, not a fictional bank API.

Staff session is an HttpOnly SameSite cookie. Mutations require the canonical Origin and `X-CSRF-Token` from the non-HttpOnly CSRF cookie. No tenant/role from a payload grants access. POST responses normally use Nest's 201 unless explicitly returned otherwise; GET/PUT/PATCH use 200. Validation/conflict/authorization/session statuses are 400/409/403/401; inaccessible purchases/files are 404. Errors include `userMessage`, `code`, `fieldErrors` and a correlation ID. FieldErrors may be empty for a cross-field workflow constraint; the userMessage names the required correction.

| Resource | Method and body / behavior |
|---|---|
| `/session`, `/session/login` | POST `{username,password,branchId?}`; server validates active assignment. |
| `/me`, `/session` | GET current staff and authorized branch metadata. |
| `/session/branch` | POST `{branchId}`; current active assignment and CSRF required. Atomically revokes the old session and rotates both cookies, preserving the original absolute expiry. No assignment is created by this action. |
| `/session`, `/session/logout` | DELETE session or POST logout; immediate revocation. |
| `/dashboard`, `/applications` | GET persisted scope. Application filters: q, status, bank, vehicle, from/to ISO dates (Asia/Kolkata day), zero-based page. |
| `/catalogue`, `/masters` | GET seeded fictional scenarios/catalogue/participating banks/demo notices. No editor. |
| `/applications` | POST `{key,scenarioId,customerId?}`; stable key may be supplied as Idempotency-Key. Same key with different inputs rejected. |
| `/applications/:id` | GET authoritative saved state/history; PATCH profile uses the same guarded profile action and optional If-Match version. |
| `/applications/:id/actions/profile-consent` | POST `{accept:boolean}`; separate from verification and sharing. |
| `/applications/:id/actions/challenge` | POST `{}`; current staff-session-bound demo challenge, cooldown/expiry. |
| `/applications/:id/actions/code` | POST `{version?}`; explicit demo-only reveal returns `{code,challengeId,expiresAt}` under no-store headers. Only the owning active staff session/current profile permission can reveal an unused, unexpired, unlocked challenge. Never SMS delivery. |
| `/applications/:id/actions/verify` | POST `{code}`; invalid attempts persist. |
| `/applications/:id/profile-retrieval` | POST `{}`; contact verification and explicit profile permission required. Alias: actions/retrieve. |
| `/applications/:id/actions/profile` | POST address, city/state, employment_type, employer, occupation, net_income/other_income/total_existing_emi/other_obligations as decimal strings, reason, optional version. Blank optional money remains unknown. |
| `/applications/:id/quotes` | POST `{priceId,version?}`; frozen branch source; no price overrides. Alias: actions/quote. |
| `/applications/:id/evaluations` | POST `{principal,downPayment,tenure,version?,context?}`; exact decimal strings and integer months. The automatic Finance UI sends `context:{applicationId,customerId,profileId,quoteId,quoteVersion,onRoadTotal}` plus a required positive integer `version` (application row revision). The server verifies context under purchase/customer locks. Returns `{checkId,reused}`. Exact normalized inputs with the same current profile/quote and unexpired comparison/active results reuse saved results without invalidating selection. New writes check the revision before mutation; delayed older writes return 409. Known UNAVAILABLE outcomes do not cause an expiry-refresh loop. New comparison expiry is capped by active result expiry. Legacy callers without context retain their optional-version contract. Alias: actions/evaluate. Loan-requirements PUT uses this controlled evaluation action. |
| `/applications/:id/selection` | POST `{resultId,version?}`; checks current profile/quote, saved input hash, result/participation expiry and availability. Exact repeat of the current selection returns the existing reference without mutation; any different selection checks the row version. One permanent reference/checklist/history transaction, no dispatch. Alias: actions/select. |
| `/applications/:id/samples` | POST `{}` creates watermarked customer/vehicle/current-quote/reference specimens and records fixture version/hash/actor/expected fields; GET `/samples/:id` downloads privately. Does not review/upload them automatically. |
| `/applications/:id/uploads` | POST `{typeId,name,size,mime,sha256,key}`; opaque reservation. A repeated key must match all original metadata. |
| `/uploads/:id/content` | PUT actual bytes as application/octet-stream; `/bytes` alias. Hash/size verified before idempotent acknowledgment. |
| `/uploads/:id/finalize` | POST `{}`; one immutable document version per reservation, including concurrent/lost-response retries. Rechecks current checklist and resolves the single purchase/type document under the application lock. Safety runs asynchronously. |
| `/document-versions/:id/preview` | GET safe raster through fresh authentication; `/documents/:id/original` downloads the clean original. No public or long-lived bearer URL. |
| `/document-versions/:id/reviews` | POST `{fields:{reference,customer,amount,date},reason}`. Routine review and exact match are one governed transaction. A known fixture's wrong purchase/type/quote/reference/customer/amount cannot be overridden. Unknown bytes require manual values; no invented extraction. ISO calendar date and reason are validated. Alias: `/documents/:id/review`. |
| `/documents/:id/rescan` | POST `{}` only for blocked/unknown processing. Infected files require replacement. |
| `/applications/:id/preflight` | GET linked blockers, current scopeHash, exact recipient document summary, applicationId/applicationVersion and earliest evidence validUntil (nullable when unavailable). Read-only; final submit revalidates. |
| `/applications/:id/sharing` | Legacy POST `{purpose:'DEALER_SHARE'|'BANK_SHARE',accept,scopeHash}` remains supported and server-bound. The current local Review UI does not call it or require these choices. |
| `/applications/:id/submissions` | POST `{key,scopeHash,version?}`; immutable snapshot/outbox/two destinations/history atomically. `/submit` alias. Returns persisted `{applicationId,snapshot,reference,status,submittedAt,applicationVersion,repeated,deliveries}`. Each delivery has `id,target,state,attempt_count,next_retry_at,receipt_reference,last_error`. A new commit returns QUEUED, not delivered. A repeated request reuses the snapshot and reads current destination states after current staff/branch authorization. Stale unsent revision or evidence hash returns 409; nothing is automatically refreshed or replaced. |
| `/applications/:id/timeline` | GET internal saved history. |
| `/deliveries/:id/retry` | POST `{}`; only the waiting destination, within the existing budget. |
| `/applications/:id/withdraw` | POST `{}`; blocks unsent sharing without recalling completed copies. |

The executed tests are precise request examples (`tests/integration.ts`, `tests/deep.mjs`, `tests/lifecycle.ts`). `/api/docs-json` now describes request bodies for every write route, including all nine workflow actions, binary uploads, decimal strings, session/CSRF requirements and supported idempotency/version headers. `api/src/shared/openapi.ts` defines these internal client schemas against the existing domain validators. They document requests; domain transactions still enforce current permissions, evidence and state. No external partner contract is implied. Exhaustive generated response DTOs are not claimed; this companion document and executable tests cover dynamic response behavior.

Swagger at `/api/docs` is read-only reference documentation. The relative server `/` follows the configured canonical origin. Use the presenter application or authenticated internal clients for mutations; no credential/token is embedded in the schema. Supply `{}` on body-taking actions with no required business fields. In particular, code/challenge/retrieval use the current session and optional row version. The `x-action-bodies` map identifies the body for each action path; a generic union does not authorize interchangeable actions.

Implementation uses the installed Nest Swagger schema types and the official [raw schema/parameter contract](https://docs.nestjs.com/openapi/types-and-parameters) and [security definitions](https://docs.nestjs.com/openapi/security). The live tests `S11-C1–C4` check all 46 method/path pairs and actual required inputs, duplicate draft keys, exact-money rejection, stale version conflict, linked preflight and permission denial.

## S01–S13 response refinements (22 October 2026)

Search rows include `masked_contact` (four trailing characters only), never contact ciphertext. Exact-contact search remains server-side. Session branch lists use the same active user/role/branch and assignment validity conditions as action authorization. There are now 46 method/path combinations: the original 45 remain, plus POST `/session/branch`.

Profile and finance validation errors may include `fieldErrors: [{field,message}]`; these remain server decisions and are shown next to the named inputs. Generic workflow errors retain an actionable summary.

An authorized application-detail response includes the hash-checked frozen submission's safe summary and document version/hash/recipient bindings. It omits storage object keys and raw financial-summary contents from that added projection. Existing document access still checks the current staff assignment, purchase branch and clean safety state on every download. This is a scoped staff response, not an outbound CRM payload. Previous machine-extracted document fields remain separate from `reviewedFields` (the latest human correction). No schema migration or old snapshot mutation was required.

## Section 8 submission refinements

All 46 existing method/path routes remain. POST /verifications returns verificationId; POST /verifications/{id}/check must name the exact active challenge. POST /applications/{id}/submissions accepts Idempotency-Key and optional numeric If-Match; body key/version aliases remain. A completed duplicate returns the same snapshot even after its original row version changes.

Preflight blockers now include code, message, step and href. The prepared scope includes result/cost/terms, exact files and both versioned local destination contracts. Current local Review uses this prepared scope at final staff submission; it does not require separate customer-sharing notices/grants. Recipient policies, endpoints, simulator settings and all current evidence remain checked. The legacy sharing endpoint still validates its notice and exact scope. Submit conflicts include linked blockers; evidence storage failure returns 503 DEPENDENCY_UNAVAILABLE and commits nothing.

POST /submissions/{id}/retry returns retryAt and retains the existing schedule/budget/payload. It cannot resend successful, pending, blocked or exhausted destinations. Application details may return snapshotProblem with snapshot=null when frozen content cannot be verified; the saved submission/delivery state remains visible. No frozen evidence is regenerated. Internal delivery observations appear in the existing timeline.

## Section 9 — server security and reconnect contract

Protected routes resolve tenant/branch from the cookie's current server session. Client tenant, branch and role headers never grant authority. Business transactions recheck and lock the current session; workers use current persisted ownership/permissions through their internal permission entry point. Missing/expired/revoked sessions return 401; current role/branch denial returns 403. Document aggregates as well as original/preview files require document.read. API responses are private/no-store and original files remain authenticated.

No write is queued by the browser while offline. A network failure after a request is an unknown result, not proof that it failed to commit. Reconnect performs reads; the user can then explicitly retry with the same existing idempotency path. Logout clears sibling tabs via a data-free same-origin notification. Local code role-play remains DEMO-only and bound to the active challenge/session.
# Vehicle repair — 10 November 2026

The authorized application-details response also includes `savedVehicle`, resolved from the saved quote's actual price/variant IDs in the current branch and active dealer-brand mapping. `available: false` marks an inactive/expired historical choice; it is not permission to save a new quotation. The original `quote` payload and snapshot/hash inputs are unchanged. This field lets the four-card view retain the saved selection without trusting an arbitrary browser-supplied price ID.

The existing catalogue response includes `valid_from`, fuel/transmission and `on_road_total`, calculated on the server using the existing decimal quotation rules. Vehicle cards use these database-backed fields. Selection now requests a fresh read-only quotation using the endpoint below. The existing quote action remains the only persistence operation; Continue awaits its success and reloads the application before entering Finance.

An authorized retry with the same current, unexpired price/colour/component values returns the existing `quoteId` and `reused: true` without invalidating the saved comparison. A different quotation still requires the current application version, creates an immutable new quote version and uses the existing downstream invalidation rules. Authentication, branch/tenant membership, CSRF and locked-application checks remain in force. Lookup and card selection allocate no permanent DM reference or outbound job.

## Read-only Vehicle quotation preview — 10 November 2026

`GET /applications/{id}/quote-preview?priceId={price UUID}` returns `price_id`, `variant_id`, `colour`, the six component decimal strings, `on_road_total`, `valid_until`, `persisted_quote_id` (null for an unsaved quote) and `preview_token`. It uses the existing current membership, purchase-write capability, tenant/branch, customer readiness, simulation boundary and unlocked-purchase checks. It creates no quotation version, history, lead reference or delivery. Price UUIDs are internal catalogue keys, not customer identifiers.

Validity is the earlier of source expiry and 24 hours; an exact matching saved quote retains its original expiry. The Vehicle screen sends `previewToken` to the existing quote save action. The signed proof binds the source values/validity to the authorized session and purchase. Altered, cross-purchase or stale proofs return 409; missing/inactive/expired source prices fail validation. All membership/price/state checks run again on save, and writes still require Origin/CSRF. The token remains in page memory and is not logged or persisted in browser storage.

`previewToken` is optional for existing internal clients, which retain the original server-current-price save path. The updated Vehicle UI always supplies it, ensuring Continue cannot silently save different terms from its displayed preview. Price fields sent by the client cannot override the catalogue. This change has no new migration or external provider.

### Vehicle handoff confirmation — 10 November 2026

The quote-save response remains `{quoteId, reused}`. The UI waits for this receipt and then reads `/applications/{id}` to obtain the authoritative quote version and values, with current preflight. It verifies receipt ID, selected price, purchase/customer, valid version/total, expiry and editable state before setting application state and navigating to Finance. A failed confirmation read is not treated as failed persistence: the UI stays on Vehicle and an explicit retry uses the existing idempotent unchanged-quote save. No new endpoint or business contract was introduced.

### Existing-lead quotation revision — 10 November 2026

A different valid quotation keeps the same application/customer and permanent reference. If a reference exists, quotation save preserves the current application status and appends its revision reason to history; without a reference it retains the existing `QUOTED` transition. It does not allocate a reference or create a bank/CRM delivery. Existing comparison/selection/checklist/sharing invalidation remains required. Submitted and withdrawn edits remain denied. Original quote values, document versions and historical purchase matches remain available; current evidence readiness is recomputed rather than inherited from an old quotation.

## Finance UI repair — 10 November 2026

No REST route was added or removed. The Finance UI automatically calls the existing `POST /api/v1/applications/{id}/actions/evaluate` after valid inputs settle, with decimal-string principal/downPayment, numeric tenure and current application version. It confirms the returned checkId against a fresh authorized application read before presenting results. Existing `/evaluations` is exercised by API tests. Selection is still an explicit separate operation. Authentication, origin/CSRF, expiry, version and tenant/branch controls remain mandatory.

## Automatic Finance context — 10 November 2026

The existing Finance/evaluate request optionally accepts context `{applicationId, customerId, profileId, quoteId, quoteVersion, onRoadTotal}`. The Finance UI always supplies it with decimal-string amounts, numeric tenure and row version. Context is checked against locked, authorized current records before reuse or mutation; a stale/mismatched context returns 400 without changing comparisons. Existing clients without context retain existing authentication/version/quotation controls. Response confirmation checks check ID, exact context, inputs and expiry. No new route was introduced.

## 10 November 2026 — single-action Review submission

`GET /applications/:id/preflight` now reports saved-record/document/selection/environment blockers without separate DEALER_SHARE/BANK_SHARE prerequisites. `POST /applications/:id/submit` retains the same key/version/scopeHash contract and two independent destinations; no browser-supplied recipient, actor or authorization can replace the server values. The one visible action is **Submit to Dealer CRM**, accompanied by explicit CRM + selected-bank delivery text.

New immutable snapshots use `phase1-v3`, server-set `created_by`, NULL legacy sharing-consent references, and a hash-covered `submissionAuthorization` (`LOCAL_DEMO_STAFF_SUBMISSION`, actor, scopeHash, exact destination set). This is local demonstration intent, not customer consent/KYC. No migration is required; existing columns support it. API/worker loopback DEMO/LOCAL_SIMULATOR guards still fail closed. Worker checks the snapshot authorization, current submitting staff membership/permission, current purchase owner permission, withdrawal, exact payload/documents/policies and endpoint contract. Historical snapshots keep their legacy grant validation. Accepted receipts reconcile before any new-send checks; they are not reissued.


## Review persistence failures, 11 November 2026

`POST /applications/:id/submit` retains its key/version/scopeHash and persisted receipt contract. Unexpected transaction/persistence failures now return HTTP 503: the client must read the same application's saved state before retrying. This response does not assert rollback, because a commit acknowledgment can be lost after acceptance. Existing HTTP validation/authorization/conflict/storage responses remain intact. A subsequent authorized request checks and returns the original snapshot/receipt before creating any work, including when it carries a different request key. No new endpoint or migration is required. See [fault and recovery evidence](REVIEW_IDEMPOTENCY_SAFETY_20261111.md).

## Review freshness, 11 November 2026

Preflight reports the saved application ID/revision and the earliest quotation, selected result, comparison, offer or participation expiry. The UI only shows ready for that application/revision before expiry. Review checks on load/entry, after saved edits and during the existing four-second visible-page refresh; expiry triggers a fresh check. A failed read invalidates readiness, and a later successful check restores it without requiring the optional Recheck action. Final submit still recomputes the exact evidence under server locks. No customer-sharing grants are written by these reads or final staff submission. Withdrawn purchases use PURCHASE_WITHDRAWN; unclassified evidence blockers use EVIDENCE_INCOMPLETE rather than the legacy sharing code.
