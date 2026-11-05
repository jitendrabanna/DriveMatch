# Section 3 structure validation — 22 October 2026

Recorded 2026-10-22T07:52:10.943Z. **PASS for the local module-organization and stack work.** Runtime: http://localhost:7180, DEMO/LOCAL_SIMULATOR, five services in project drivematch. This is not production or partner acceptance.

## Changes

- Separated the previously combined workflow and controller into nine explicit domain modules: Identity, Customer/Consent, Catalogue/Quote, Eligibility, Application, Document, Outbound, Simulation and Audit.
- Retained server-owned transactions and authorization, the same persisted salesperson journey, immutable references/documents/snapshots and independent CRM/bank jobs.
- Kept the worker on the same Document/Outbound implementation. Local profile/code/intake/receipt simulation is an internal adapter; the browser still uses DriveMatch's REST API and database.
- Preserved all **45 method/path combinations**, with OpenAPI tags showing domain ownership. Kept compatibility exports for existing tests and maintenance commands. No schema or migration changes.
- Verified 27 published package versions and matching lockfile integrity; installed dependency tree passed. No package/image version upgrades were required. Added a repeatable dependency-verification script and four architecture/contract checks.

## Candidate and environment

- Source SHA-256: 2b2927faa5051741110731195a728a8ae5cf94ca4d0e43c0269a190d587b3673.
- API/worker image: sha256:c2460d9edec476ab4e888be99ff93c058e38b53fa0863c9ff087be4cce6cb5ab.
- Web image: sha256:9d45d585ebb95ad1d4774439034efd63810b57c4fcc2254e3cc9e65c8ed63ba0.
- API, worker and web source hashes match the checkout after restart.
- Windows host Node 24.18.0; Linux containers Node 24.22.1; PostgreSQL 18.6; actual ClamAV 1.5.4 with signatures 28160 at the checked runtime. Fictional dataset PHASE1/v1.
- Local Git commit 79f9780bb2c432376c785bc70672eba86afe3b29 contains the dependency manifest, lockfile and ignore rules only. It does not identify all application source; the full source manifest above does. No remote push.
- SQL migration checksums are unchanged:


001_initial.sql:7387dd3ee30a11db4bfce8e02a2daa56514d3ce0d285fb5d91bf8a7cb06a805b
002_login_limits.sql:357506e3773befff6c6f02c79545f651ab49c9af9dff4cf0fb97b76f36f8be29
003_draft_idempotency.sql:4f54c506b2208c0678d0ad738e40c31bf6689927cc793d4c93a46ce58ef0f237


## Executed checks

| Check | Passing groups | Evidence under test-results/ |
|---|---:|---|
| ARCH01–ARCH04 structure and route contracts | 4 | structure-results.json |
| Decimal calculation groups | 3 | command-results.json |
| Persisted API groups | 15 | api-results.json |
| Scanner / security / boundary groups | 9 | deep-results.json |
| Document correction / worker lifecycle | 3 | lifecycle-results.json |
| Additional acceptance groups | 8 | acceptance-results.json |
| Chromium / WebKit journeys | 6 | browser-results.json |
| Named boundary-account credential reset | 1 | password-reset-results.json |
| Restart / seed / encrypted backup / isolated restore | 1 | recovery-results.json |

**50 executable groups passed.** This counts the listed checks, not a completion percentage or an exhaustive coverage measure. The eight existing regression files were hash-compared with the prior handover and are unchanged; the architecture checks were added separately. No existing assertion was weakened to make the refactor pass.

Commands exited 0: Docker image build and scoped container recreation; npm run test:structure; scripts/verify-dependencies.ps1; scripts/test-phase1.ps1 (all seven component commands in command-results.json); node tests/password-reset.mjs; node tests/recovery.mjs; node scripts/candidate-manifest.mjs. TypeScript, builds and all business/browser checks ran against this candidate. Earlier compile-time service/import name collision was fixed before the final successful build.

The actual browser journeys covered 1440x900, 768x1024 and 1024x768 in Chromium and WebKit, including the existing narrower/wider cost-layout assertions. Screenshots are under test-results/screenshots. No physical device was used.

Recovery preserved 117 purchases, 183 document versions, 48 snapshots, 84 receipts and 144 outbound document mappings. Isolated restoration checked **705 hash references across 522 distinct hashed objects** and 179 PNG previews. A wrong key was rejected; restored workers stayed disabled on a network-isolated destination. The presenter dataset was not replaced or deleted. The credential test rotated only the boundary-test account and preserved the primary login and encryption/database keys.

## Remaining limits

- Firefox remains BLOCKED by its previously recorded Windows executable problem; that engine was not rerun here.
- Physical Android/iPad camera, trusted HTTPS and device acceptance remain NOT_RUN.
- Full generated OpenAPI request DTO schemas remain incomplete; route documentation and API_CONTRACT.md describe the current requests.
- No live provider, independent security certification, off-device recovery, PITR, capacity guarantee or additional phase is accepted by these results.

The detailed evidence index is test-results/structure-handover-summary.json. Historical JSON was preserved under test-results/before-structure-20261022 before new tests ran. Source/docs/scripts before this change remain in the private .local/structure-before-20261022 backup. Domain locations and official dependency sources are in APPLICATION_STRUCTURE.md.
