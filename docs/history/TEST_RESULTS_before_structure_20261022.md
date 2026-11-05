# Test results — Phase 1

Recorded 2026-10-22T04:21:16.016Z. Workspace: D:\DriveMatch. Canonical URL: http://localhost:7180. Local Docker/Windows environment; fictional PHASE1/v1 data only.

## Executed results

46 executable groups passed. One Firefox journey is BLOCKED before page launch; the physical-device matrix is NOT_RUN. Counts are executable groups, **not 40 requirement IDs, individual assertions, completion percentages or production acceptance**.

| Suite | Groups | Status | Command / evidence |
|---|---:|---|---|
| Decimal unit groups | 3 | PASS | npm test; command-results.json |
| Persisted API groups | 15 | PASS | npm run test:api; api-results.json |
| Safety/security/data-boundary groups | 9 | PASS | Scoped compose test runner; deep-results.json |
| Document and worker lifecycle groups | 3 | PASS | npx tsx tests/lifecycle.ts; lifecycle-results.json |
| Additional acceptance groups | 8 | PASS | npx tsx tests/acceptance.ts; acceptance-results.json |
| Full browser journeys | 6 | PASS | Chromium/WebKit; browser-results.json |
| Credential reset group | 1 | PASS | node tests/password-reset.mjs; password-reset-results.json |
| Restart/seed/backup/restore group | 1 | PASS | node tests/recovery.mjs; recovery-results.json |
| Firefox launch/journey | 1 | BLOCKED | Runner exit 1 before page launch; firefox-blocked.json |
| Physical-device matrix | 1 | NOT_RUN | No named hardware available |

The Firefox runner records a failed process launch (exit 1, spawn UNKNOWN). Direct executable investigation reported a Windows side-by-side runtime problem. This is classified as an environment blocker, not a browser pass. Chromium and WebKit each completed 1440x900, 768x1024 and 1024x768 journeys; finance disclosure checks additionally covered 390x844 and 1920x1080. Emulated dimensions are not actual tablets. Screenshot files are in test-results/screenshots/.

## Candidate and reproducibility

- Runtime source fingerprint: d1f32c02d814fd60b8192ae492cdbb03743ea21cd8e4243e1720131d13d787ff
- API/worker image: sha256:ae4beb271fc743e6bc4595c942cf79198a0668a37c0ea4e3324d0317ec69b806
- Web image: sha256:5d876e982d01665f3c770afe669cb243fce82f2e1e1a9ffd3e6258f218c45a7e
- Host Node: v24.18.0; PostgreSQL 18.6; pinned Node 24/ClamAV 1.5.4 images and npm lockfile.
- Migrations: 001_initial.sql, 002_login_limits.sql, 003_draft_idempotency.sql. Applied checksums are in candidate-manifest.json.
- The manifest compares source-file hashes inside both running images with the delivered workspace. No Git commit is invented.
- test-phase1.ps1 records all seven command start/end times and zero exits in command-results.json. Docker builds also completed with exit 0.
- npm audit found zero reported dependency vulnerabilities in this run (dependency-audit.json); this is not an independent security assessment or an image-vulnerability scan.

Rerun: ./scripts/test-phase1.ps1. It creates additional synthetic purchases and retains them. It deliberately does not erase presenter data. Test code uses privileged fixture changes only for named synthetic boundary cases and restores shared settings in finally blocks. The ordinary application uses the restricted runtime role.

## Recovery evidence

Normal Stop/Start and safe seed reapplication preserved purchase IDs, permanent references, object keys/hashes, submitted snapshots, destination states, receipt IDs and attempts by deep equality. The encrypted backup contains a consistent database dump and private object archive while API/web/worker are stopped.

Isolated restore verified 528 hash references (390 distinct hashed objects) and 135 PNG previews. Duplicate references can refer to the same immutable object; they are not additional documents. Wrong-key decryption was rejected. Restored counts and the original-state digest are in recovery-results.json.

The verifier used a new network-disabled PostgreSQL container, then removed only that test container and its own anonymous volume. Restored outbound workers were never started. Withdrawal/suppression decisions and completed receipts remained in the restored database. Existing application data was never restored over or deleted. This is same-host backup/restore, not PITR or off-device/key-recovery acceptance.

## Corrections made during verification

Fixed PDF preview fonts, safe browser port publication, draft operation idempotency, stale selection validation, parser-preview failure handling, exhausted-receipt reconciliation and disabled/mismatched dataset enforcement. Normal API, document/recovery, negative boundary and browser checks were rerun after the business-code changes. Early harness issues (route-announcer selection, repeated-version counting and session-create 201 expectation) were corrected without weakening business assertions.

## Remaining acceptance

Firefox host runtime repair and a rerun; named physical-device/camera/HTTPS tests; performance/load measurement if later required. Full machine-readable request DTO schemas for every OpenAPI route remain a documentation refinement; current route catalogue and API_CONTRACT.md describe the implemented requests. No live financial/identity/SMS provider, sanction/disbursement, admin or production deployment is part of this local phase.
