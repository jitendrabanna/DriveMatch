# Section 10 — local startup and recovery validation

Local date: **23 October 2026, Asia/Calcutta**. Machine-readable evidence uses UTC timestamps, including 22 October UTC. Workspace `D:\DriveMatch`; mode `DEMO / LOCAL_SIMULATOR`; default/final origin `http://localhost:7180`. Exactly five permanent Compose services belong to `drivematch`. No new migration, business module, provider connection or production deployment was introduced.

## Implemented behavior

- `Start-DriveMatch.ps1` delegates to shared local lifecycle code. Startup validates local Docker/project ownership, port ownership and private deployment configuration before changing services. It checks image migration hashes, preserves existing private keys, waits for a real application-database query, runs checksum-checked migrations/idempotent seeds, waits for fresh scanner definitions, starts all five services and verifies API plus frontend before opening a browser. Failure gates do not declare readiness.
- `-Port <number>` selects one explicit persisted port. The web binding, API/worker origin, operational scripts and private handover URL agree. No random fallback or process termination occurs. The test temporarily used 7181 and returned to 7180. Cookies remain host-scoped and CSRF/origin checked.
- Startup refuses to generate new keys when existing DriveMatch containers/volumes are found without original settings. Lifecycle commands have an exclusive operation lock. Diagnostics distinguish a responding API from a stopped worker, wrong migration ledger or unavailable scanner.
- Backup quiesces this project's writers, encrypts DB, object archive and an exact recovery inventory, records versions/hashes/image IDs, then resumes only services previously running. The encryption key is outside the artifact. No retention deletion or scheduling was added.
- Restore verification uses a uniquely named, network-disabled isolated project and the pinned PostgreSQL image. It compares exact references, document versions/hashes, mappings, snapshots, jobs/receipts, withdrawals and migrations, checks object hashes and all preview files, then removes only its own test resources. Restored workers never start. The presenter database is never a restore target.

Changed implementation files: the three root PowerShell wrappers; `compose.yaml`; `scripts/local-runtime.mjs`, `local-operations.mjs`, `backup-format.mjs`, `recovery-state.mjs`, `backup.mjs`, `verify-restore.mjs`; the canonical-URL handling in `reset-password.mjs` and `candidate-manifest.mjs`; `tests/recovery.mjs`; and three new local-operation/backup test files. Password-reset behavior was not invoked or separately revalidated in this change; its URL now resolves the saved canonical port. API/UI business source and applied migrations 001–007 were not edited.

## Actual commands and results

| Command | Result / evidence |
|---|---|
| `powershell -NoProfile -ExecutionPolicy Bypass -File Start-DriveMatch.ps1 -Build -NoBrowser` | Exit 0; both application images rebuilt; canonical readiness reached |
| `node --test tests/local-operations.test.mjs` | Exit 0; S10-U1–U3, 3 groups |
| `node tests/local-operations.mjs` | Exit 0; S10-I1–I5, 5 real Docker/HTTP groups; `local-operations-results.json` |
| `node tests/backup-operations.mjs` | Exit 0; S10-B1–B4, 4 groups; `backup-operations-results.json` |
| `npm.cmd run typecheck` | Exit 0; backend/frontend TypeScript |
| `npm.cmd run test:structure` | Exit 0 with authorized local HTTP access; ARCH01–04; `structure-results.json` |
| `powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/test-security.ps1` | Exit 0; S9-01–08, 8 API/worker/tenant/session groups; `security-results.json` |
| `node tests/security-host.mjs` | Exit 0; S9-H1–H4, 4 groups, including anonymous denial on all 43 protected method/path pairs; `security-host-results.json` |
| `npx.cmd playwright test --project=chromium --project=webkit --grep 'presenter journey (390x844\|1440x900)\|S9-UI'` | Exit 0; 10 passed, no skips/failures; `browser-results.json`. Full journeys at 390×844 and 1440×900 in both engines, plus offline/transport/session cases; each 1440 journey also checks finance layouts at all five specified sizes |
| `node tests/recovery.mjs` | Exit 0; T32/T37/T40; normal stop/start and seed reapplication, encrypted backup, isolated restore, unchanged presenter business inventory; `recovery-results.json`, `restore-results.json` |
| `node scripts/candidate-manifest.mjs` | Exit 0; runtime API/worker/web sources match checkout; `candidate-manifest.json` |

Evidence files above live under `test-results/`. Final diagnostic results, exact command exits, host-script hashes and backup/restore counts are indexed in `test-results/startup-handover-summary.json`. This is an affected regression set, not a fresh rerun of the prior 125-group suite. Whole-suite Section 9 JSON is preserved under `test-results/before-startup-20261023/`.

## Acceptance assertions

| IDs | Verified behavior |
|---|---|
| S10-U1 | Each dependency/migration/scanner/service/HTTP failure stops subsequent startup stages; bounded readiness timeout |
| S10-U2 | Invalid ports, remote Docker, production mode, non-loopback publishing, internal-service host ports and mismatched canonical origin rejected |
| S10-U3 | AES round trip; wrong/malformed/missing key and altered ciphertext reject without echoing a secret canary |
| S10-I1/I2 | Overlap refused; all five services cold-stop/start with original key bytes, installation dates, business references, files and receipt states unchanged |
| S10-I3 | Explicit 7181 origin, login/session and cookies work; old origin and wrong CSRF fail; previous 7180 binding is absent |
| S10-I4 | A real harmless test listener owns 7180; startup refuses, leaves the listener and 7181 app intact, then explicitly returns to 7180 after test-listener closure |
| S10-I5 | Stopped worker yields diagnostics NOT_READY despite API 200; restoring it returns READY |
| S10-B1/B2 | Backup overlap refused; intentionally stopped worker remains stopped; only encrypted archives and a redacted manifest are emitted |
| S10-B3/B4 | Corrupted/incomplete copied artifacts fail before any restore container is created; original backup and presenter state untouched |
| T26/T32/T37/T40 | Restored originals/fixtures/payloads/snapshots and previews exist; exact document mappings, current withdrawals, accepted and pending destinations/receipts match; no outbound replay or reference reset |

The tests add new fictional purchases/identities through the existing test paths. They do not erase presenter work. Diagnostic and backup negatives use scoped temporary listeners, locks and copied encrypted artifacts. Restore test containers are ownership-checked before removal; no global cleanup is used.

## Candidate and retained failures

Final recovery finished at `2026-10-22T23:22:21.874Z`: **4,089 object/hash references (3,006 distinct hashed objects) and 1,069 previews verified**. The presenter inventory remained unchanged across restart, backup and isolated verification: 650 purchases, 1,083 document versions, 266 snapshots, 483 simulator receipts, 798 document mappings and 18 withdrawn purchases. Exact encrypted recovery inventory matched. Final diagnostics reported **READY**, five running services, canonical 7180, seven matching migrations and fresh scanner definitions. No isolated restore test container remained. The dated evidence archive contains 22 current screenshot files.

Host lifecycle/test-file fingerprint: `b5403052d72480d84ae0ca6d7cc6fe003e11ce80aae657803d34c3f0cc0124dc`. The handover JSON records each constituent file hash; private key bytes are not included.

Application/deployment source SHA-256: `3e6002d15e9577bb636ebf9bbedbb7e58f0ade09d2d1635d17e31438903807f8`. The manifest records image IDs and migration hashes. Host lifecycle scripts are outside that application fingerprint and have separate hashes in the handover summary. Git HEAD `79f9780bb2c432376c785bc70672eba86afe3b29` covers only part of the checkout; it is not presented as a fully committed release candidate. Existing unrelated/uncommitted work was preserved.

The first local-operation probe used an incorrect `seed_installations.id` ordering; that table uses its tenant/code/version keys. Only the read-only test query was corrected. The failed run is retained in `local-operations-initial-query-failure.json`; no data/schema or acceptance condition was changed. The first structure invocation inside the restricted sandbox passed ARCH01–03 but could not fetch the local HTTP endpoint. Its evidence is retained in `startup-structure-sandbox-failure.json`. The identical command passed with authorized local access; no code workaround or relaxed check was introduced.

## Limits and next use

Use [LOCAL_STARTUP_AND_RECOVERY.md](LOCAL_STARTUP_AND_RECOVERY.md) for startup, explicit alternative port, safe seeds, lock/key failure recovery and backup commands. Startup does not install a Windows scheduled task. Backup verification is real isolated restoration, but does not automatically replace/promote presenter data. Same-host backups are not off-device protection; no PITR, approved recovery SLA or automated retention schedule is claimed.

No firewall/router/public exposure was changed. Physical tablet/iPad/LAN HTTPS remains NOT_RUN; Firefox remains blocked by its earlier host-runtime problem and was not rerun here. Prior all-size UI, document-safety and finance-suite results remain separately dated; the affected browser subset does not claim every earlier test ran again. Independent security acceptance, production storage and live-provider approval remain outside this local demonstration.
