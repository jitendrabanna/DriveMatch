# Immediately testable customer lookup — 5 November 2026

Implemented in **D:\DriveMatch** and verified at **http://localhost:7180**. This report covers section 9 of the current customer onboarding repair. The runtime remains DEMO / LOCAL_SIMULATOR.

## Change and preservation

Inspection found eleven existing customers with all three lookup identifiers, but identical original financial summaries. Added four distinct profiles through `seeds/customer-lookup-v2.json` and `api/src/presenter-seed.ts`, called by the existing bootstrap transaction. There are now **15 customer source profiles and 45 lookup values per workspace**, with separate primary and boundary tenant rows (90 identifier rows total). No frontend profile constants, scenario selector or live provider was added.

Neha, Omar, Priya and Ravi have different income, commitments and illustrative scores. Ravi deliberately has unknown other income and score, but a known zero EMI. Source values and all test identifiers are in [DEMO_CUSTOMER_LOOKUP.md](DEMO_CUSTOMER_LOOKUP.md). Original scenario source records and saved declared corrections remain unchanged. Existing saved corrections may therefore differ from a fixture's original figures.

The seed uses strict validation and collision checks before database connection, exact decimal strings, deterministic IDs, existing tenant/branch references and a version/checksum installation receipt. Installation is atomic and repeatable. No new migration was needed; applied migrations **001–010** remain unchanged. Runtime cannot edit the identifier/profile masters.

Before rebuilding, the preservation test captured counts and deterministic row digests for 21 business tables, original source profiles and identifiers, the permanent-reference sequence, and SHA-256 hashes of every private storage object. The comparison passed after initial installation and after a normal repeat start. At that boundary it preserved **1,314 applications, 1,346 documents, 1,483 document versions, 365 submission snapshots, 730 destination submissions and 6,345 private objects**, with the reference sequence unchanged at 664. Later regression tests intentionally appended synthetic test purchases/documents/deliveries; they did not reset existing work.

## Candidate

- Source/runtime SHA-256: `bf53bd88a3932a35e55443bde5be6e97ddc6b3ea78d7e3ad513825dead72d02d`.
- Git base: `c6bc07db0caa373184b5fa07d1a1817b67eee15e`; checkout contains preserved modified/untracked work. No commit was created; the source manifest identifies this candidate.
- API/worker image: `sha256:8c4a6660533d3d4458081a993cb1d8a4f8b5071384e12185c71a7fc33383d236`.
- Web image: `sha256:c13a8d03cf9e6af8d38c124c4b0b9b3c8ef82d0e880fd00280d8f7dc62ab0966`.
- Windows host, Node v24.18.0, existing PostgreSQL Docker runtime, project `drivematch`, five services only.
- Sources: PHASE1/v1, CUSTOMER_LOOKUP/v1 **plus additive v2**, existing document recipient policy v2. The older regression/manifest `dataset` label names the baseline; their file hashes include the new seed, and the dedicated presenter report records both lookup versions.
- [Full source, migration and runtime manifest](../test-results/presenter-seed-20261105/candidate-manifest.json).

## Commands and actual results

Commands ran from D:\DriveMatch. Evidence directory is `test-results/presenter-seed-20261105`. API and browser runs set `DM_TEST_EVIDENCE_DIR` to this directory; Playwright additionally set `PLAYWRIGHT_JSON_OUTPUT_NAME` to its `browser-results.json`.

| Command / IDs | Result | Evidence |
|---|---|---|
| `Start-DriveMatch.ps1 -Build -NoBrowser` | Exit 0; additive seed installed and canonical URL ready | `build.log` |
| `tsx tests/presenter-seed-preservation.ts capture`, then `verify` | SEED-PRESERVE PASS; old rows and object hashes unchanged | `preserved-before.json`, `preservation.json`, `preservation-verify.log` |
| `tsx tests/presenter-seed-repeat.ts capture`; `Start-DriveMatch.ps1 -NoBrowser`; repeat `verify` and preservation `verify` | SEED-REPEAT PASS; all source rows, versions, settings and ledgers unchanged; old business/object evidence unchanged | `seed-repeat.json`, `restart.log`, `preservation-repeat.log` |
| `npm run typecheck` | Exit 0 | `typecheck.log` |
| `npx tsx --test tests/presenter-seed.test.ts tests/customer-identifier.test.ts` | 9 PASS, 0 FAIL | `unit.log` |
| `npx tsx tests/presenter-customers.ts` | SEED01–05: 5 PASS, 0 FAIL | `presenter-customers.json`, `presenter-customers.log` |
| `npx tsx tests/customer-lookup.ts` | LOOKUP01–08: 8 PASS, 0 FAIL | `lookup-regression.json`, `lookup-regression.log` |
| `npx playwright test tests/browser/presenter-customers.spec.ts --project=chromium --project=webkit` | 6 PASS, 0 FAIL, 0 skipped | `browser-results.json`, `browser.log` |
| `npm run test:structure` | ARCH01–04: 4 PASS | `structure.log` |
| `node scripts/candidate-manifest.mjs` | Exit 0; web/API/worker source matches local source | `candidate-manifest.json`, `candidate.log` |
| `git diff --check` | Exit 0; only existing CRLF/LF advisories | No whitespace errors |

SEED01–05 prove all 45 primary-workspace identifier lookups return their exact source record, all three identifiers return the same profile, distinct financial tuples persist, unknown remains separate from zero, formatted input normalizes, unknown/alias input does not default a customer, unauthenticated and forged-scope requests are denied, and the boundary tenant has different source IDs. Business row counts and the DM sequence remain unchanged during lookup.

LOOKUP01–08 exercise separate purchases, concurrent/idempotent continuation, errors without writes, CSRF/session/tenant boundaries, stale and refused records, submitted-record protection, the full safe-document/review/separate-permission/two-delivery journey, RLS and seed ledger behavior. Local simulator receipts are not partner acceptance.

The six browser cases run all four new profiles at **390×844, 768×1024 and 1440×900** in Chromium and WebKit. They verify displayed income/score, null/zero differences, no scenario selector, no save during search, one save on Continue, Vehicle navigation, and restored identifier/customer after return and refresh. Six dated screenshots are retained in the evidence directory; the 390px WebKit and 1440px Chromium captures were visually inspected. No horizontal overflow was detected.

The initial six browser executions failed because the new test called reload before the asynchronous Customer navigation committed. The test now waits for the Customer input and `step=0` URL before reloading. The same assertions then passed; no production behavior was weakened. Initial failed results remain in `browser-initial-navigation-race.json/.log`. The first structural run lacked local network access for its health check; the permitted local rerun passed all four checks. No failing product check was disabled.

## Limits and next use

Firefox, physical tablets/phones, broader historical T01–T40 suites and new load/security acceptance were **NOT_RUN in this seed-only follow-up**. Earlier dated evidence remains historical. No live Aadhaar/PAN/bureau/RBI/bank/SMS access or production approval is claimed. No outstanding blocker was found for this local seed requirement.

Open New application, enter `0000000012`, and press Enter to retrieve Neha. Compare `0000000013`, `0000000014` and `0000000015` without saving; then Continue for the desired purchase. Keep the leading zeros. [Complete test sheet](DEMO_CUSTOMER_LOOKUP.md).
