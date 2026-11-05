# Phase 1 salesperson demo handover

**23 October 2026 — account/customer naming update:** current logins are `riya` and `boundary`. Customer display/current record names omit the former trailing “Demo”; synthetic labels remain. See [naming update verification](NAME_UPDATE_20261023.md). Earlier candidate hashes/full-suite results below describe the pre-rename build; only the affected checks listed in the new report were rerun.

Delivered 23 October 2026 in **D:\DriveMatch on this Windows computer**. Verified address: **http://localhost:7180**. All five services in the `drivematch` project are running. Port 56604 is retired.

This is the stopping point for the authorized synthetic salesperson demonstration. No live provider, administration UI, other role screen or production deployment has been enabled.

## Start and sign in

Start Docker Desktop in Linux-container mode, then use PowerShell:

```powershell
Set-Location -LiteralPath D:\DriveMatch
.\Start-DriveMatch.ps1
```

Read **D:\DriveMatch\.local\DEMO_ACCESS.txt** for actual passwords. Both accounts were verified against the running application during handover:

| Account | Purpose |
|---|---|
| `riya` | Main salesperson/presenter; use for SC01. |
| `boundary` | Isolated test tenant; cannot open Riya's purchases. |

The access file is private, gitignored and untracked. Passwords are excluded from documentation and the source archive. To rotate one account, run `node scripts/reset-password.mjs riya` (or `boundary`), then read the replacement in that file. This revokes that account's sessions while preserving purchases, documents and keys. No password was rotated during this handover.

## Delivered files

| Deliverable | Location / use |
|---|---|
| Source and pinned dependencies | `api/src`, `web/app`, `package.json`, `package-lock.json`, `Dockerfile`, `compose.yaml` |
| Seven migrations | `migrations/001_initial.sql` through `007_outbound_evidence.sql`; checksum-checked at startup |
| Safe seeds | `seeds/phase1-v1.json`, `seeds/document-recipients-v2.json`, [scenario guide](../seeds/README.md) |
| Watermarked samples | S09 **Get demo sample documents**, after allocating the DM reference; download booking/token/application PDFs, then upload/review them. Generation approves nothing. |
| OpenAPI | [Read-only UI](http://localhost:7180/api/docs), [live JSON](http://localhost:7180/api/docs-json), [exported JSON](handover/openapi.json), [request guide](API_CONTRACT.md); 46 route/method contracts |
| Start/stop/diagnostics/recovery | Root PowerShell scripts and [startup/backup/restore instructions](LOCAL_STARTUP_AND_RECOVERY.md) |
| Presenter walkthrough | [Demo guide](DEMO_GUIDE.md), [saved demonstration leads](SECTION12_DEMONSTRATION.md) |
| Decisions/schema | [DECISIONS](DECISIONS.md), [SCHEMA_DELTAS](SCHEMA_DELTAS.md), [application structure](APPLICATION_STRUCTURE.md) |
| Requirements/results/status | [TRACEABILITY](TRACEABILITY.md), [all T01–T40](TEST_REGISTER_20261023.md), [TEST_RESULTS](TEST_RESULTS.md), [IMPLEMENTATION_STATUS](IMPLEMENTATION_STATUS.md) |
| Source archive | `D:\DriveMatch-Handover-20261023\DriveMatch-Phase1-Source.zip`, with `SOURCE_MANIFEST.json` and `PACKAGE_VERIFICATION.json` |
| Current verification | [Handover check record](handover/VERIFICATION_20261023.md) |

The source archive includes application/test/tooling source, docs, migrations, fictional masters and exported OpenAPI. It excludes credentials, keys, `.env`, installed dependencies, images, Docker volumes, saved customer work, raw documents, backups and screenshots. It is source delivery, not a running-data backup. Existing actual evidence remains at the paths below.

## Presenter path proven locally

Sign in as Riya → New application → SC01 → accept profile retrieval in customer role-play → create/reveal/enter current demo code → separate identity simulation → vehicle quotation → compare → explicitly select bank and allocate one permanent reference. Selection does not dispatch.

Generate/download/upload matching samples; wait for actual ClamAV processing; review originals and exact fields; give separate CRM and bank sharing permissions; explicitly Submit. Observe independent local deliveries and reopen the saved history after restart. SC05 and SC05B exercise retry of only the failed destination; SC06 reconciles acceptance followed by timeout. None is a live bank sanction or partner certification.

## Rebuild and transfer

On this existing installation, preserve `.local`, volumes and saved work:

```powershell
Set-Location -LiteralPath D:\DriveMatch
.\Start-DriveMatch.ps1 -Build -NoBrowser
.\Diagnostics-DriveMatch.ps1
```

For a separate clean machine, extract into an empty `D:\DriveMatch`, install Docker Desktop/Compose and Node.js 24 with PowerShell available, then run the same command. Startup generates fresh keys/credentials only for a genuinely new installation. Never extract over existing work without reviewing conflicts or transfer only a database without its document store and original keys. A second physical computer was not tested.

`npm ci` uses the lockfile. Docker base/PostgreSQL/ClamAV images use digests and OS packages have explicit versions. A build of this candidate succeeded. Rebuilds require access to pinned package/image repositories and scanner signatures. Byte-for-byte identical image IDs across rebuilds are not claimed; source and migration hashes identify the reviewed inputs.

Developer checks after `npm ci`: `npm run typecheck`, `npm test`, `npm run test:structure`. Install the pinned browser binaries with `npx playwright install chromium firefox webkit`. The full pipeline creates additional fictional records and preserves presenter work:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/test-phase1.ps1
node scripts/write-handover.mjs
node scripts/write-test-register.mjs
```

## Candidate and evidence

Source SHA-256: `c89e9aaa2b7020e4ce8f34c67682f9ef48d4a51477f6727c259c46a94097a287`.

| Identity | Value |
|---|---|
| API / worker image | `sha256:4bc96043762a5fc5a497f7a8819b88c605161dc27d8191118d9a2181353cfdcf` |
| Web image | `sha256:0acc01936d3592fe8e62c1a25a7ef19d6b3184460f8a761663927385477f1d90` |
| Full acceptance run | `6a66ef9b-42b0-4483-9e64-f4634567a840` |
| Dataset | `PHASE1/v1`, separate document recipient policy v2 |
| Migrations | Seven applied; exact checksums in candidate manifest |

Most application files are not yet committed. Git HEAD does not identify the whole application. The source/file hashes and matching runtime identify it; this handover did not commit user work.

| Acceptance group | Result |
|---|---|
| Source T01–T40 | **38 PASS, 0 FAIL, 1 BLOCKED, 1 NOT_RUN** |
| Sequential local pipeline | **24 passed**, all exit 0 |
| Browser cases | **25 passed, 1 skipped**, no unexpected failures/flaky cases |
| Screens/scenarios | S01–S13 Chromium/WebKit; SC01–SC09 plus SC05B inverse and SC10 missing-fee checks |
| Viewports | 390×844, 768×1024, 1024×768, 1440×900, 1920×1080 |
| Restart/isolated recovery | References, snapshots, mappings, jobs/receipts and bytes preserved; 5,055 hash references and 1,325 previews checked; restored workers never started |
| Fresh handover checks | Both actual demo logins, tenant denial, CSRF denial, logout invalidation, source/runtime match and 46 API routes |

Evidence: `test-results/phase1-handover-summary.json`, `test-results/section12-summary.json`, and `test-results/phase1-acceptance-6a66ef9b-42b0-4483-9e64-f4634567a840/section12/TEST_REGISTER.json`. The archive holds 153 detailed records and 150 hashed actual-application screenshots. Stages, assertions, browser cases and requirements use different denominators; do not combine them into a completion percentage.

## Open gates

- **T30 BLOCKED:** Firefox launch fails on this host (`browserType.launch: spawn UNKNOWN`); no Firefox journey pass.
- **T31 NOT_RUN:** no named Android tablet, iPad or physical mobile browser was exercised. Trusted LAN HTTPS/camera/orientation/interruption tests remain unperformed. Desktop emulation is separate evidence.
- **Performance NOT_RUN:** proposed five-session/100-application workload and p95 targets were not measured.
- One browser case is skipped: WebKit synthetic camera injection; actual hardware capture is not inferred.
- OpenAPI request contracts are complete; exhaustive generated response DTOs are not claimed.
- Local backup/restore is verified; off-device protection, PITR and live/production acceptance are outside this demo.

The local presenter path is available with these explicit limits. Work stops at this phase; no further modules or external integrations start without the next instruction.
