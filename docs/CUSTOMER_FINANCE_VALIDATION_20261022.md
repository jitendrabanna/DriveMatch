# Section 6 — customer handoff, financing and lead creation

Verified 2026-10-22T11:26:22.625Z in D:\DriveMatch at http://localhost:7180. Mode: **DEMO / LOCAL_SIMULATOR**. The five existing DriveMatch services are retained. No live service, database reset, migration replacement or unrelated Docker project was used.

## What changed

- A code reveal returns its challenge ID and expiry; the UI keeps it only in memory and hides it on use, expiry, changed permission/session, navigation or **Return to staff · hide demo code**. That button focuses the staff identity/profile section. Another signed-in session cannot reveal or verify it. API responses remain no-store; the database contains a nonce and keyed digest, not a plaintext OTP. Screenshots mask codes and code-entry fields.
- Current customer permission, contact verification and separate identity simulation are checked per purchase. An existing customer's older profile or earlier permission does not satisfy the new purchase handoff. Current preflight also blocks that bypass. Contact success alone creates neither an identity result nor dealer/bank sharing consent.
- Saving identical normalized inputs reuses the current unexpired comparison and existing result IDs. Application/customer locks serialize concurrent saves. It does not create another comparison, clear selection or supersede sharing. A new profile/quote or expired comparison requires a new evaluation; genuinely changed inputs check the row version before writing.
- Unsaved finance fields disable selection until Save inputs & compare succeeds. All three outcomes remain visible, including unavailable/review-required reasons and unknown fees. Cards show principal, tenure, fixed monthly reducing-balance basis, EMI, final instalment, fee, illustrative tax, scheduled total, cash outflow excluding down payment, source, terms and validity.
- Selection rechecks current quote/profile, the saved input hash, principal/tenure, comparison expiry and participating-offer availability. Exact current selection retries return the same reference without mutation. A different selection must pass the row-version guard. Selection, race-safe sequence allocation, checklist and history remain one database transaction. No outbound event/job is created here. Explicit final Submit remains separate.
- Original quotations, prior selections, evidence and submitted snapshots are preserved. No schema migration was needed. Existing server money strings remain exact; UI currency formatting no longer converts money to binary floating point.

## Independent golden calculation

The production implementation uses decimal.js with half-up monthly interest/payment rounding. The test independently uses integer paise, BigInt powers and rational half-up division; it compares every one of the 60 schedule rows as well as the totals. Expected values are assertions, not production branches.

| Value | Independently reproduced result |
|---|---:|
| On-road quotation | ₹820,000.00 |
| Down payment | ₹170,000.00 |
| Principal / term / nominal fixed rate | ₹650,000.00 / 60 months / 8.20% |
| Regular EMI | ₹13,241.96 |
| Final instalment | ₹13,241.97 |
| Total scheduled payments | ₹794,517.61 |
| Upfront fee + illustrative tax | ₹2,000.00 + ₹360.00 |
| Loan cash outflow, excluding down payment | ₹796,877.61 |
| Closing balance | ₹0.00 |

No discrepancy was found. Separate tests cover zero-interest fractional final payment, half-paise tax rounding, invalid precision/rates/taxes and unknown fee versus zero fee.

## Actual verification

All **14 pipeline commands exited 0**, covering **79 executable test groups**: 7 seed/decimal unit groups, 60 persisted/API/database/structure groups and 12 browser tests. A group can contain multiple assertions; this is not an application-completion percentage.

| Section 6 ID | Evidence |
|---|---|
| S6-01 | PASS — Visible code is session/permission bound; contact does not imply identity/sharing |
| S6-02 | PASS — Concurrent finance saves persist one comparison and one set of outcomes |
| S6-03 | PASS — Changed stale inputs denied; concurrent selection is one atomic permanent lead |
| S6-04 | PASS — Separate purchases keep separate references; stale comparison cannot select |
| S6-05 | PASS — Expired result and changed stored input cannot create a selection |
| S6-06 | PASS — New permission cannot reuse an older contact verification |
| S6-07 | PASS — Existing profiles cannot bypass this purchase handoff or current permission |

The full regression also covers cross-tenant/branch/session/CSRF denial, source/version preservation, real ClamAV, immutable upload/review, destination-specific failure, acceptance-then-timeout reconciliation, worker termination/recovery, current preflight and concurrent final submission. Browser journeys ran in Chromium and WebKit at 390×844, 768×1024, 1024×768, 1440×900 and 1920×1080. They explicitly exercised return-to-staff code hiding, clearing code after verification, unsaved-input selection blocking, complete finance cards, actual file review and two independent deliveries.

Commands: npm run typecheck; npm test; docker compose build api web; docker compose up -d --no-deps api worker web; .\scripts\test-phase1.ps1; node scripts/candidate-manifest.mjs. The pipeline records each exact command, UTC times and exit code in test-results/command-results.json. New dedicated test: tests/finance.mjs, run in a temporary --rm API container with new boundary-tenant synthetic purchases only. Fault injection alters only those newly created fixtures. It does not change existing customer work or source masters.

## Candidate and evidence

- Executable source SHA-256: cae2fac9975a3dd0a8ce71a40255e21ab5ab968eae0ccf474a12ee7c189d7eae
- API/worker image: sha256:af956b2a9d827c9f1e8399dc0fedb37fbe2e426707ddaade84dcea6deca5f59d
- Web image: sha256:c5b179399db71fdb491383423b93931456fa20f36da06af8ad50958893e45c19
- Git HEAD: 79f9780bb2c432376c785bc70672eba86afe3b29; the checkout's application source remains untracked. The full source manifest identifies the tested worktree; HEAD alone does not.
- API, worker and web executable source hashes match the checkout. Migrations 001–005 are unchanged.
- Evidence index and test/source hashes: test-results/finance-handover-summary.json.
- Detailed results: command-results.json, finance-results.json, finance-runtime-results.json, api-results.json, snapshot-download-results.json, screens-api-results.json, structure-results.json, deep-results.json, lifecycle-results.json, acceptance-results.json, seed-database-results.json, seed-journey-results.json, browser-results.json, candidate-manifest.json in test-results/.
- Dated screenshots: test-results/screenshots/screens-20261022/ and test-results/screenshots/*-finance-*.png. Finance captures are scrolled to the top before full-page screenshots.
- Earlier Section 5 evidence: test-results/before-finance-20261022/. Intermediate Section 6 candidate: test-results/finance-before-assurance-20261022/. Those passes are historical and do not replace the final run.

## Limits and restart point

Firefox runtime acceptance remains BLOCKED and physical devices NOT_RUN. The previous normal restart/encrypted isolated restore passed in Section 5; those full recovery commands were not rerun for this code-only change. Worker-crash/reconciliation tests did run again. No live provider, independent security, capacity, physical camera or production acceptance is claimed. The flow is a same-device customer role-play, not real SMS delivery or identity verification.

Open a fresh SC01 application and follow DEMO_GUIDE.md. Existing work and credentials remain in place. Continue only the next requested Phase 1 section; no additional modules or production activation were introduced.
