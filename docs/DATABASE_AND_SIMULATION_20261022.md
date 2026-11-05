# Database, seeds and simulation — 22 October 2026

The authorized Phase 1 application remains a local salesperson demonstration at `http://localhost:7180`. This change covers Section 5 in the existing `D:\DriveMatch` checkout. It does not restore the retired application or enable a live provider.

## Implementation

- Preserved the 61 business tables and existing support records. Added forward-only migrations 004 and 005; migrations 001–003 were not edited. There are now 70 public tables including the schema and seed ledgers.
- Extracted 109 master rows per tenant to `seeds/phase1-v1.json`: permissions, scenario profiles, vehicle/pricing masters, offers/rules, notices, checklist/OCR metadata, local endpoint mappings and status configuration. Passwords, keys and business records are absent. Strict server validation happens before database connection.
- Added immutable seed installation receipts with source SHA-256, version and effective-date anchor. Same-version content changes fail closed. Repeat imports return without rewriting rows. Existing fixture dates are preserved on adoption; newly installed relative dates are fixed once. Expired fixtures remain expired.
- Made missing-fee, transport-failure and acceptance-timeout scenarios persisted behavior rows. New comparison results and simulator receipts point to the exact behavior/version. Older records retain unknown provenance rather than receiving fabricated metadata. No scenario-name switch controls those runtime outcomes now.
- Added master/version uniqueness, one active setting per branch and current employment/address constraints. Dataset/setting content cannot be edited in place; enabled/active is a separate switch. Source profiles and simulated offers are immutable, tenant scoped and not writable by the runtime role.
- Scoped the onboarding selector to the active branch dataset. Disabled/mismatched configuration blocks actions without fallback. Added stable catalogue ordering so indexes/restarts cannot change the default vehicle order.
- Preserved idempotent draft creation after explicit scenario context. Existing-customer purchases remain separate applications. Initial retrieval uses the customer's original fixture source; concurrent corrections serialize on that customer and append auditable versions. Unknown financial values remain NULL.
- Kept five Compose services, the responsive S01–S13 workflow and existing private files. Simulators remain database-backed adapters inside the application.

The scenario/data guide is [seeds/README.md](../seeds/README.md); relational refinements are in [SCHEMA_DELTAS.md](SCHEMA_DELTAS.md). No master-management screens or generic executable configuration importer were introduced.

## Verification record

Final result: **71 executable groups passed**, with a separate successful normal restart, seed reapplication, encrypted backup and isolated restoration. The 13-stage pipeline exited 0. A subsequent browser rerun refreshed all screen evidence using explicit screen-ready assertions; all 12 checks passed without skips or flaky results. Date: 2026-10-22T10:56:12.318Z.

The first isolated test run found an incomplete test tenant (missing its required name); the test setup was corrected and the full isolated suite rerun. The first API regression exposed nondeterministic catalogue ordering after the new index. The query now specifies brand/model/variant/version/ID order; no financial assertion was weakened. Both initial failures remain in `test-results/seed-database-initial-fixture-failure.json` and `seed-api-initial-order-failure.json` / `seed-command-initial-order-failure.json`.

The migration-004 inventory compared 21 table projections, the DM sequence and all 1,185 private objects. Those initial projections excluded version/behavior columns and are retained as `seed-upgrade-projection-before.json` / `after.json`. Migration 005 plus reapplication then compared complete rows for the same 21 tables, including business versions, and the same private object bytes; `seed-preservation-before.json` / `after.json` match. These are hash/count records, without original bytes or credentials.

Runtime fingerprints cover executable source, SQL, configuration, lockfiles and seed JSON. The seed README is prose documentation and is excluded, consistently with other docs. A diagnostic mismatch was confined to that README; executable files and JSON matched. Git HEAD covers the prior dependency commit only, so the full source/image manifest identifies this working candidate.

## Remaining boundaries

Firefox remains blocked by its previously observed Windows launch/runtime issue; actual Android/iPad camera/device acceptance is not run. Full generated OpenAPI request-body schemas remain incomplete. This work does not establish live bank/CRM, RBI/ULI/CIBIL/AA, real messaging, lender underwriting, production identity/storage, off-device recovery, PITR, independent security acceptance or capacity guarantees. OCR remains explicitly SHA-bound fixture extraction/manual transcription. Real identifiers and live financial endpoints remain disabled.

Existing PHASE1/v1 is immutable. A future source version needs a separately reviewed version/migration/activation change; this task does not silently renew dates or upgrade historical purchases. The installation checksum identifies the seed source, not business certification or a claim that an owner has never changed other configuration directly.

## Final candidate and commands

- Source SHA-256: `3d1c663157e8a3c01533d9693d4a3799b075c943ed78962346ef984ee58a8aa8`.
- Seed SHA-256: `4bb576e6cd72fe0b274d3648e0df092218ee60b6126f40d51cb1859dee312f23` (PHASE1/v1, 109 relational rows per tenant).
- API/worker image: `sha256:ef91addd6baaab30cf619f40b78202e1ced11835872bd33516938cc203163a8e`; web: `sha256:4ea833f81e0089bb5fc03ae286dbda55ce9d33f02dfb11a6048d98b133828598`.
- Migrations 001–005 applied; PostgreSQL 18-family, local DEMO/LOCAL_SIMULATOR. Exactly five persistent services.
- `docker compose build api web`: exit 0. Additive bootstrap/migrations: exit 0. Before/after preservation checks: exit 0.
- `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/test-phase1.ps1`: exit 0; individual commands/timestamps are in `test-results/command-results.json`.
- `npx playwright test --project=chromium --project=webkit`: final evidence refresh exit 0; 12 checks, five viewport sizes per engine.
- `node tests/recovery.mjs`: exit 0; same-host encrypted DB/object recovery, no restored outbound worker. Wrong key rejected by restore verifier. Off-device/PITR remain unclaimed.
- `node scripts/candidate-manifest.mjs`: exit 0; executable source, SQL and seed JSON match API, worker and web images.

| Suite | Passing groups | Evidence |
|---|---:|---|
| Calculation + seed validation | 6 | Pipeline command output/exit records; tests/unit.test.ts, tests/seed-validation.test.ts |
| api-results | 15 | test-results/api-results.json |
| snapshot-download-results | 1 | test-results/snapshot-download-results.json |
| screens-api-results | 4 | test-results/screens-api-results.json |
| structure-results | 4 | test-results/structure-results.json |
| deep-results | 9 | test-results/deep-results.json |
| lifecycle-results | 3 | test-results/lifecycle-results.json |
| acceptance-results | 8 | test-results/acceptance-results.json |
| seed-database-results | 5 | test-results/seed-database-results.json |
| seed-journey-results | 4 | test-results/seed-journey-results.json |
| Chromium/WebKit | 12 | test-results/browser-results.json |

SEED01–03 validate files and alternatives; SEED04–08 exercise an isolated disposable database (fresh install, all-row reapplication equality, checksum refusal, constraints/RLS/immutable masters, expiry/unknown retention); SEED09–12 exercise persisted HTTP journeys and exact behavior receipts. No tests run against a live financial provider.

The first browser pass completed its journeys, but visual inspection found an S04 capture taken during loading. The helper now requires the screen-specific control and all nine required scenario options before capture. The subsequent full browser run refreshed the evidence. Test counts were not changed. Current screenshot and test hashes are indexed in `test-results/seed-handover-summary.json`; earlier JSON is retained under `before-database-20261022`.

Next safe action: use SC01 at the canonical URL for a presenter run, or continue the next explicitly requested Phase 1 section. No runtime reset or fixture reimport is needed.

Credential and encryption-key file preservation also passed: all three private settings/bootstrap/database-credential file digests were identical before and after normal startup and recovery. Evidence: test-results/seed-key-files-after.json. No credential or key value is included in this report. The restore checked 1,392 original/fixture/snapshot/payload/upload hash references; these are references, not a claim of 1,392 distinct objects.
