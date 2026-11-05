# Inoficia | DriveMatch — Phase 1

Local, fictional salesperson demonstration. One application at **http://localhost:7180**; five services in the **drivematch** Docker Compose project. The retired port 56604 is not used. Other applications are untouched.

**Final Phase 1 handover:** [access, source package, API, presenter steps and acceptance limits](docs/HANDOVER.md). This is the stopping point for the salesperson demo; further modules and live providers require a new instruction.

## Start and sign in

Start Docker Desktop, then run in PowerShell:

```powershell
Set-Location D:\DriveMatch
.\Start-DriveMatch.ps1
```

For a source change use `./Start-DriveMatch.ps1 -Build`. Credentials are in the private, gitignored `.local/DEMO_ACCESS.txt`. The primary account is `riya`. Do not paste the password into source files or screenshots.

Use `Stop-DriveMatch.ps1` to stop without deleting data; `Diagnostics-DriveMatch.ps1` checks all five services, the database/migration ledger, canonical URL and scanner. Startup opens the browser only after dependencies, migrations, safe seeds and the frontend are ready. Normal startup preserves saved purchases and source expiry dates.

If 7180 belongs to another listener, startup stops with an explanation. To choose a known free alternative explicitly, use `Start-DriveMatch.ps1 -Port 7181`; that one URL is saved for subsequent starts. Nothing is killed or moved to a random port. See [local startup, port conflicts, seed/reset and recovery guide](docs/LOCAL_STARTUP_AND_RECOVERY.md).

## Presenter path

Dashboard → New application → SC01 → Accept profile retrieval → Create demo code → Show current demo code → enter code → Verify contact → separate identity simulation → vehicle quote → compare → explicitly select a bank → generate/download/upload samples → review original and exact fields → separate dealer/bank sharing → Submit → independent delivery/history.

See [demo guide](docs/DEMO_GUIDE.md), [decisions](docs/DECISIONS.md), [schema refinements](docs/SCHEMA_DELTAS.md), [API request guide](docs/API_CONTRACT.md), [traceability](docs/TRACEABILITY.md), [test results](docs/TEST_RESULTS.md) and [implementation status](docs/IMPLEMENTATION_STATUS.md).

## Development and contracts

Next.js/React/Tailwind UI; NestJS API; Kysely/PostgreSQL 18.6; decimal.js; actual ClamAV scanner; private filesystem and worker. Images and npm dependencies are pinned; `package-lock.json` is included. `npm ci`, `npm run typecheck`, `npm test`; canonical builds use Docker to avoid the Windows sandbox's Turbopack child-process restriction. `docker compose build api web` builds both application images. OpenAPI is at `/api/docs`, JSON at `/api/docs-json`.

Nine feature modules under `api/src/modules` own Identity, Customer/Consent, Catalogue/Quote, Eligibility, Application, Document, Outbound, Simulation and Audit. `app.module.ts` registers their Nest controllers/providers; the separate worker imports the same domain implementations. Existing flat entry files are compatibility exports for maintenance commands. See [application structure and dependency review](docs/APPLICATION_STRUCTURE.md). Run `npm run test:structure` for module, deployment, browser-boundary and API route checks. This remains one modular business application with API and worker processes.

Never edit an applied migration; add another. The initial domain migration contains 61 business tables plus six supporting tables. `schema_migrations` is the infrastructure ledger. No database/table count is a completion percentage.

## Backup and isolated restore verification

```powershell
node scripts/backup.mjs
node scripts/verify-restore.mjs "D:\DriveMatch\.local\backups\<exact timestamp>"
```

Backup briefly stops only DriveMatch web/API/worker for a consistent database, objects and recovery-inventory copy, encrypts them with AES-256-GCM, then resumes only previously running services. An intentionally stopped worker stays stopped. The key remains separately in `.local/settings.json`; losing it prevents recovery. Keep its recovery copy separate from the backup artifact. The verifier restores into a uniquely named, network-disabled test project and checks original/snapshot/payload hashes, previews and exact document mappings/job/receipt states. It removes only that isolated test container/volume afterward. It never restores over the presenter database and never starts outbound workers on the copy. This is same-host recovery evidence, not off-device protection or PITR. Full failure/reset guidance is in the linked recovery guide.

No automatic reset is provided. Request a separately scoped reset only after a verified backup. Never use global Docker prune or `down -v` as a startup fix.

## Boundaries

No live RBI/ULI/CIBIL/AA/lender, SMS, bank callback, sanction, disbursement, fund receipt, customer portal, administration or production service is enabled. PDFs are watermarked synthetic specimens. OCR is explicitly SHA-bound fixture extraction or manual transcription, never a fabricated real OCR result. File safety uses the actual scanner. Local role-play permissions are not real customer authentication/legal evidence.

The private database/API/worker network blocks business egress. The scanner has an update network; the web service has a loopback publishing network. This is not an air-gapped system. Local HTTP cookies use HttpOnly/SameSite and CSRF; trusted HTTPS and secure-cookie settings must be configured before physical-device testing. Originals live in a private Docker volume; volume-level encryption/host hardening is a separate deployment concern. This is not production storage acceptance.

## Screen implementation (Section 4)

S01–S13 now include authorized branch selection/switching, masked lead contacts, field-specific validation, portrait document controls and a frozen submission/document summary. [Screen validation report](docs/SCREEN_VALIDATION_20261022.md) records 59 passing executable groups and full Chromium/WebKit journeys at all five requested sizes. The earlier failed browser run and its resolutions are preserved. Physical devices and Firefox remain separate pending gates.

## Database and scenario seed validation

Section 5 is implemented with versioned, validated seed files, persisted simulator behavior and additive database constraints. Existing demo records and originals are preserved. [Scenario/data guide](seeds/README.md) and [Section 5 verification report (historical)](docs/DATABASE_AND_SIMULATION_20261022.md) cover 71 passing test groups plus restart/encrypted isolated restore. Ordinary startup reuses the recorded installation; it never renews fixture dates or resets work.

## Section 6 customer handoff and finance

Section 6 validation: [customer handoff, exact finance and atomic lead creation](docs/CUSTOMER_FINANCE_VALIDATION_20261022.md). Identical saved inputs reuse one comparison; repeated selection returns the permanent reference without dispatch. Customer verification belongs to the current purchase/permission, even for an existing customer. All 79 test groups and 14 pipeline stages passed in local simulation.

## Section 7 documents and review

Historical Section 7 candidate: [document validation](docs/DOCUMENT_VALIDATION_20261022.md). Vehicle/quote-bound samples, exact-hash fixture provenance, manual unknown-file review, immutable history, safe retry and seeded CRM/bank projections are implemented. 91 local test groups and all 15 pipeline stages passed; normal restart and encrypted isolated restore were rerun. Physical camera and Firefox acceptance remain separate pending gates.

## Submission and independent outbound (Section 8)

[Section 8 validation (historical)](docs/SUBMISSION_VALIDATION_20261022.md): 107 passing executable groups / 16 stages, plus normal restart and encrypted isolated restore. Preflight returns linked current-evidence blockers; approval binds the prepared scope; one Submit freezes one snapshot and two independently recovered simulator deliveries. Response loss and withdrawal do not duplicate accepted requests. Existing data and original objects are preserved. Earlier section reports above are historical.

## Security and operational boundaries (Section 9)

[Section 9 validation](docs/SECURITY_VALIDATION_20261022.md): 18 regression stages passed on that candidate, followed by restart and encrypted isolated restore. Current server sessions and assignments control business/files; PostgreSQL runtime privileges/RLS are checked; worker records are tenant-scoped; private key bytes are preserved. Reconnect reloads saved state without replaying a write, and logout clears sibling tabs. Five services remain in the single drivematch project. This is a local demo with separate package/signature-update access, not a completely air-gapped or production-certified deployment.

## Local startup and recovery (Section 10)

The scripts now enforce ordered dependency/migration readiness, one explicit persisted port, local-project ownership, operation locking and preservation of existing keys. Backup metadata includes exact document mappings and delivery states. [Section 10 validation](docs/STARTUP_RECOVERY_VALIDATION_20261023.md) records the affected checks actually rerun, isolated restore evidence and limits. Prior whole-suite passes remain historical; they are not described as freshly rerun by this tooling-only change.

## Implementation sequence and acceptance (Section 11)

[Decisions](docs/DECISIONS.md) and the [concise plan](docs/IMPLEMENTATION_PLAN.md) track foundation → customer/quote → financing/selection → documents → submission/recovery → end-to-end acceptance. The [current status](docs/IMPLEMENTATION_STATUS.md) separates completed local behavior from remaining/blocked acceptance.

Run `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/test-phase1.ps1` against the running 7180 demo, then `node scripts/write-handover.mjs`. The pipeline creates additional synthetic test records; it does not reset saved work. Its versioned stage manifest, run ID, timestamps and source/test hashes prevent older passes from being reported as current. The generator refuses incomplete/failed runs. Current runtime must match the source before testing. [Acceptance report](docs/PHASE1_ACCEPTANCE_20261023.md) and `test-results/phase1-handover-summary.json` are produced only from a completed current run. The prior seven-stage reporting script is retired.

## Tests and evidence (Section 12)

After the pipeline and handover, run `node scripts/write-test-register.mjs` to produce the [T01–T40 register](docs/TEST_REGISTER_20261023.md) and its linked machine-readable results. The original source assertions are preserved in `tests/contracts/source-acceptance.json`; S12-* additions test schema refinements and evidence reporting without renumbering them. Each result records its dataset, source/image/migration identity, scenario or fixture scope, command, expected/actual, timestamp precision, status and raw evidence location.

The linked demonstration completes SC01, signs in again and reopens it, then requests retry only for the failing destination in SC05 and SC05B. The final recovery stage rechecks those same three purchases and their original bytes after restart and isolated restore. Current nested screen screenshots are archived alongside the wider finance/document/delivery captures. Firefox is probed and included in browser journeys only if it launches. A diagnostic process exiting zero does not turn an unavailable engine into a passed journey. T31 stays NOT_RUN without a named physical device; the proposed performance workload remains unmeasured.

### Test sign-in, saved work and dashboard totals

See [tester instructions](docs/TESTING_LOGIN_AND_DASHBOARD.md). Run `./Test-DriveMatch-StaffAccess.ps1` for isolated account/assignment-date checks; it preserves riya and boundary and prints its dated evidence folder. [Latest affected-test results](docs/DASHBOARD_ACCESS_RESULTS_20261105.md).
