# Schema refinements

## Review and history snapshot extension — 28 November 2026

No SQL migration or seed change. All 14 applied migration checksums remain unchanged. New submissions use **phase1-v5** in the existing immutable snapshot storage, extending the JSON summary with frozen vehicle configuration, selected rate type and original attachment metadata. The reviewed presentation fingerprint is included in evidence scope; archived local vehicle artwork is stored privately with its SHA-256 and MIME type. Existing transaction/outbox/submission tables and two destination rows are reused. Old snapshots and original objects remain unchanged.

Application details/preflight expose `reviewRevision`; the authenticated `GET /api/v1/applications/:id/snapshot-vehicle` resolves only that submitted image after authorization and hash checks. Private storage keys are stripped from API presentation responses and remain excluded from destination payloads. Existing allowlist-v3 still sends the optional general file only to CRM and structured permitted financial data to the selected bank. [Files, verification and compatibility](REVIEW_HISTORY_LAYOUT_20261128.md).

## Bank display names — 10 November 2026

No schema migration: BANK_DISPLAY_NAMES/v1 updates only `banks.name` on the existing source-matched demo A/B/C records. Existing `seed_installations` provides tenant/version/hash provenance. IDs, codes, row relationships, offer terms and immutable submissions remain unchanged. [Behavior and preservation evidence](BANK_DISPLAY_NAMES_20261110.md).

## Customer handoff installation boundary — current acceptance review

The complete lookup repair uses additive migrations **009_customer_lookup.sql** (tenant/branch identifier mappings, lookup provenance and canonical source association) and **010_customer_draft_commits.sql** (actor/operation-key uniqueness, tenant-safe foreign keys and protected Continue receipts). Both are already applied on the current machine. Searching does not insert these business rows; only explicit Continue persists the selected association. The source/profile fingerprint and membership checks are evaluated again when saving. Final DM allocation remains at bank selection.

The existing `Start-DriveMatch.ps1 -Build -NoBrowser` command applies missing reviewed migrations and checksum-versioned seeds. No manual reset, down-volume operation, reimport or further migration is required for section 10. CUSTOMER_LOOKUP/v1 and v2 preserve earlier applications and source records; current seeds contain 15 source profiles / 45 lookup identifiers per demo workspace.

**5 November 2026 — CUSTOMER_LOOKUP/v2:** no new migration or table is needed. Four immutable source profiles, four normal behavior records and twelve scoped identifier mappings are inserted per demo tenant through the existing seed ledger. All have distinct financial source tuples; nullable fields preserve unknown versus zero. Identifier mappings bind each type to the same tenant/branch/profile. Previous migrations 001–010, original masters and saved applications remain unchanged. Validation precedes connection; the bootstrap transaction and existing advisory lock protect installation. Checksum-matched reapplication does nothing. [Preservation/reapplication evidence](PRESENTER_SEED_RESULTS_20261105.md).

**5 November 2026 — read-only preview / explicit draft commit:** additive migration `010_customer_draft_commits.sql` adds append-only receipts, unique per tenant/actor/operation key, with tenant-safe application/customer/branch, identifier/source and financial-profile references; FORCE RLS; runtime UPDATE/DELETE revoked. Existing lookup proofs retain the first retrieval; latest commit receipt restores the selected identifier, with original-proof fallback for older drafts. No existing migration or business record was replaced.

Lookup returns a profile projection without invented persisted IDs plus a ten-minute signed selection. New `/customer-lookups/continue` and `/applications/{id}/customer-lookup/continue` POST contracts explicitly save. Private application details add `savedSelection` for restoring the input. Synthetic identifiers remain out of URLs, audit messages and browser storage. Pure normalization/masking is shared through local `#customer-identifier`, with no browser import from server-domain code.

The baseline 61 domain tables are explicit relational tables in `migrations/001_initial.sql`. Common ownership/version/time columns, composite tenant foreign keys, current-version indexes, PostgreSQL RLS and immutable-history triggers are included. Migration 006 brings the total to **70 domain/support tables**, plus the `schema_migrations` ledger (71 total public tables).

| Supporting table | Purpose | Tests |
|---|---|---|
| staff_credentials | Salted scrypt local credentials, failed attempt count and temporary lockout; no committed password. | T01/T02/T28 |
| upload_reservations | Bound application/type/hash/size, operation key, expiry and repeatable finalize. | T15/T16/T20 |
| document_scan_runs | Actual engine/definition timestamp/version, hash and verdict history. | T16/T17 |
| document_fixtures | Generated PDF SHA, exact reference/customer/amount/date; fixture OCR matches bytes, not filename. | T18/T19/T20 |
| simulator_receipts | Stable idempotency key/payload hash and separately persisted local acceptance. | T22/T23/T24/T35 |
| request_keys | Submission operation, payload-scope hash and frozen result. | T22/T26 |
| seed_installations | Immutable seed checksum, version, effective anchor, declared row count and legacy-adoption flag. Runtime has no write privilege. | SEED04–08 |
| simulation_scenario_behaviors | Tenant-bound profile/version, missing-fee bank, failed destination/attempt count and acceptance-then-timeout target. New results/receipts reference exact behavior. | SEED01/07/11, T11/T23/T24 |
| recipient_policy_versions | Immutable tenant/recipient/version definition and SHA-256; seeded closed field paths and document types. Included in sharing scope and frozen submission. Runtime read-only. | S7-07; isolated seed reapplication |

`006_document_provenance_and_recipients.sql` adds one document identity per purchase/type, exact fixture and input-hash provenance on new extraction runs, quote/vehicle/actor provenance on generated fixtures, and immutable original-identity, fixture, OCR-run and review protections. Safety/preview state may evolve; original bytes/identity cannot be overwritten. Historical missing provenance stays NULL. Existing snapshots and allowlist-v1 jobs remain unchanged; new submissions use phase1-v2 / allowlist-v2 with a frozen recipient-policy hash. Policy seed `seeds/document-recipients-v2.json` has its own checksum/install receipt; the PHASE1/v1 seed is unchanged. Existing records are not relabelled as v2.

Additional baseline columns include branch binding on customers/sessions; challenge session/nonce/resend deadline; separate consent purpose/scope hash; calculated final instalment, fee tax and cash outflow; immutable quote total; file preview key; extracted field code/unknown metadata; job lease token/deadline; explicit simulation settings; receipt/error references. These implement the technical PDF's refinement list, not a replacement domain model.

`002_login_limits.sql` adds a restricted security-definer attempt recorder. `003_draft_idempotency.sql` adds operation-key/payload-hash columns and a per-staff uniqueness constraint; existing rows remain intact. New draft creation uses an advisory transaction lock before customer insertion so a repeated operation cannot create duplicate customers or purchases.

Migration checksums reject edited applied SQL. Seed identifiers are deterministic and inserts use conflict-do-nothing. Configuration effective dates are established on first insertion, not extended on every boot. Seed data is separate from generated customers and their profile versions.

`004_seed_provenance.sql` is additive; migrations 001–003 are unchanged. It adds explicit simulator profile/offer/setting versions; dataset/profile/offer/price version uniqueness; one active setting per branch; and one current employment/address row. Composite tenant foreign keys and RLS cover both new tables and behavior references. Immutable triggers protect source profiles, simulated offers, behaviors and seed receipts; runtime cannot insert/update those masters. Missing historical behavior provenance stays NULL.

`005_master_version_constraints.sql` completes version uniqueness for eligibility rules, checklist rules (including NULL bank scope), OCR rules, endpoint configuration and consent notices. Dataset and simulation-setting content cannot be changed in place; only their enabled/active switches and audit metadata may change. The application has no master-management endpoint. Versioned rows remain available for earlier records; a new version never rewrites a saved customer profile, quote, comparison or submission.

Seed content is now in `seeds/phase1-v1.json`, checked against a strict server allowlist before database connection. Reapplication checks its stored SHA-256 and returns without resetting rows. Existing installations are adopted without modifying source dates or saved work. `seeds/README.md` documents scenarios, date semantics and the explicit new-version requirement. A generic JSON editor or arbitrary executable rule import has not been added.

The runtime role is non-owner, non-superuser and NOBYPASSRLS. Transactions set tenant context locally; no-context reads expose no tenant business rows. Server membership checks additionally restrict branch and action. Restricted identity resolver functions supply just enough context for login/session lookup; clients cannot supply trusted tenant/role claims. Bootstrap alone uses the separate owner credential. The normal API/worker mounts do not contain that credential.

Internal REST aliases retain the proposed PDF resources; the UI also uses explicit workflow action routes. Review and exact-match confirmation share one governed transaction in Phase 1, so `/document-versions/{id}/matches` requires the same evidence and reason as review. No endpoint accepts a loose target reference/name reassignment. `/loan-requirements` saves and evaluates together, as requested for S08.

## 007 — outbound evidence

Adds simulator_receipts.acceptance_state (ACCEPTED/PENDING), preserving previous accepted local observations. Adds attempt-number uniqueness, three-attempt/state/target constraints, immutable outbound event and document bindings, protected destination payload/endpoint/idempotency fields, and a deferred exactly-two-destinations check on new events. No table is replaced or data reset. Published migration files 001–006 are unchanged. Existing seed files are unchanged.

## 008_presenter_names.sql — requested local names

Additive data migration, no table changes. Source-matched synthetic customers receive names without the terminal Demo marker and an audit entry. Only the primary/boundary LOCAL_DEMO credentials are renamed, and their old sessions are revoked. Unique username conflicts fail the transaction. Immutable fixture masters, purchase references, snapshots and file evidence are untouched. Password changes use the named local reset helper separately and are never embedded in migrations.

## 009_customer_lookup.sql — local profile lookup

**5 November follow-up:** no further schema extension was needed for customer details. The read model reuses existing `customers.email_cipher/date_of_birth`, source birth date, scoped simulated MOBILE mapping, current address/employment fields and financial profile. Missing address/employer/occupation values are no longer invented during new profile creation. Existing records and immutable snapshots are retained. See CUSTOMER_PROFILE_RESULTS_20261105.md.

Additive tables `simulation_customer_identifiers` and `application_customer_lookups` have forced tenant RLS and composite tenant/branch/source/application bindings. The identifier master contains only seeded fictional samples plus keyed lookup digests; runtime cannot write its rows. A source/version/actor/time receipt binds each retrieved application to its customer. `customers.lookup_source_id` and its partial unique tenant/branch index serialize repeated lookups without merging existing historical records. A separate application is allocated for each new purchase key. Existing customer, consent, verification, document, quote, submission and reference rows are not rewritten; migrations 001–008 are unchanged.

`seeds/customer-lookup-v1.json` is strictly validated, checksum-ledgered and imported idempotently. It maps the eleven existing source profiles to 33 fictional identifier values per tenant. The existing private persistent key derives lookup digests; no new key is generated. New internal routes are POST `/api/v1/customer-lookups` and POST `/api/v1/applications/{id}/customer-lookup`; both retain session, CSRF and current membership checks. The latter cannot reassign a purchase to another customer.

## 10 November 2026 — Finance scenario-specific offer

Migration `011_finance_scenario_offer.sql` adds nullable `simulation_bank_offers.scenario_profile_id` with a composite tenant/profile foreign key. Existing rows remain generic. FINANCE_OFFERS/v1 adds an available C fixture/scope for SC01 only, preserving existing offer IDs, pricing/validity and all old outcomes. Existing RLS applies; evaluation selects the exact scenario fixture or the generic one, and rejects ambiguity. No table replacement or destructive seed. See [Finance report](FINANCE_REPAIR_RESULTS_20261110.md).

## 28 November 2026 — optional purchase attachment

Migrations 013–014 add a tenant-isolated single general attachment slot, compare-and-swap reservation revision and one-time bounded page-count metadata. Original bytes/identity, existing typed documents, reviews and frozen snapshots remain unchanged. Versioned recipient policy v3 permits the optional GENERAL file for CRM only; bank structured fields/routing remain unchanged. No mandatory category, OCR or manual match/review is required by the new path. See [Documents implementation](DOCUMENTS_LAYOUT_20261128.md).
