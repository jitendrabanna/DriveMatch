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
| `/applications/:id/evaluations` | POST `{principal,downPayment,tenure,version?}`; exact decimal strings and integer months. Returns `{checkId,reused}`. Exact normalized inputs with the same current profile/quote and an unexpired current comparison reuse saved results without invalidating selection. A new evaluation checks the row version before writing. Alias: actions/evaluate. Loan-requirements PUT uses this controlled evaluation action. |
| `/applications/:id/selection` | POST `{resultId,version?}`; checks current profile/quote, saved input hash, result/participation expiry and availability. Exact repeat of the current selection returns the existing reference without mutation; any different selection checks the row version. One permanent reference/checklist/history transaction, no dispatch. Alias: actions/select. |
| `/applications/:id/samples` | POST `{}` creates watermarked customer/vehicle/current-quote/reference specimens and records fixture version/hash/actor/expected fields; GET `/samples/:id` downloads privately. Does not review/upload them automatically. |
| `/applications/:id/uploads` | POST `{typeId,name,size,mime,sha256,key}`; opaque reservation. A repeated key must match all original metadata. |
| `/uploads/:id/content` | PUT actual bytes as application/octet-stream; `/bytes` alias. Hash/size verified before idempotent acknowledgment. |
| `/uploads/:id/finalize` | POST `{}`; one immutable document version per reservation, including concurrent/lost-response retries. Rechecks current checklist and resolves the single purchase/type document under the application lock. Safety runs asynchronously. |
| `/document-versions/:id/preview` | GET safe raster through fresh authentication; `/documents/:id/original` downloads the clean original. No public or long-lived bearer URL. |
| `/document-versions/:id/reviews` | POST `{fields:{reference,customer,amount,date},reason}`. Routine review and exact match are one governed transaction. A known fixture's wrong purchase/type/quote/reference/customer/amount cannot be overridden. Unknown bytes require manual values; no invented extraction. ISO calendar date and reason are validated. Alias: `/documents/:id/review`. |
| `/documents/:id/rescan` | POST `{}` only for blocked/unknown processing. Infected files require replacement. |
| `/applications/:id/preflight` | GET linked blockers, current scopeHash and recipient document summary. |
| `/applications/:id/sharing` | POST `{purpose:'DEALER_SHARE'|'BANK_SHARE',accept,scopeHash}`. Recipients are server-bound. |
| `/applications/:id/submissions` | POST `{key,scopeHash}`; immutable snapshot/outbox/two destinations/history atomically. `/submit` alias. |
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

Preflight blockers now include code, message, step and href. The prepared scope includes result/cost/terms, exact files and both versioned local destination contracts. Consent needs this prepared scope, not a submitted snapshot. Missing/changed notices, recipient policies, endpoints and simulator settings block readiness. Submit conflicts include linked blockers; evidence storage failure returns 503 DEPENDENCY_UNAVAILABLE and commits nothing.

POST /submissions/{id}/retry returns retryAt and retains the existing schedule/budget/payload. It cannot resend successful, pending, blocked or exhausted destinations. Application details may return snapshotProblem with snapshot=null when frozen content cannot be verified; the saved submission/delivery state remains visible. No frozen evidence is regenerated. Internal delivery observations appear in the existing timeline.

## Section 9 — server security and reconnect contract

Protected routes resolve tenant/branch from the cookie's current server session. Client tenant, branch and role headers never grant authority. Business transactions recheck and lock the current session; workers use current persisted ownership/permissions through their internal permission entry point. Missing/expired/revoked sessions return 401; current role/branch denial returns 403. Document aggregates as well as original/preview files require document.read. API responses are private/no-store and original files remain authenticated.

No write is queued by the browser while offline. A network failure after a request is an unknown result, not proof that it failed to commit. Reconnect performs reads; the user can then explicitly retry with the same existing idempotency path. Logout clears sibling tabs via a data-free same-origin notification. Local code role-play remains DEMO-only and bound to the active challenge/session.
