# Schema refinements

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
