# Phase 1 implementation status

## Latest: Section 10 local startup and recovery — 23 October 2026

The current local entry point remains **http://localhost:7180**. Ordered database/migration/scanner/application readiness, an explicit persisted alternative port, ownership checks, operation locking and existing-key preservation are implemented. Backups capture encrypted DB, objects and exact recovery inventory; isolated restoration checks mappings and successful/pending destination state with no restored workers. [Operator guide](LOCAL_STARTUP_AND_RECOVERY.md) and [dated validation](STARTUP_RECOVERY_VALIDATION_20261023.md) give commands, evidence and limits. No reset, deployment, new business module or retired runtime was introduced.

Section 10 uses affected regression checks. The 125-group Section 9 whole-suite result below is historical, not a fresh whole-suite run of the tooling change. Runtime application source matches the current candidate manifest; host-script hashes are recorded separately. Remaining Firefox, physical-device, independent-security, off-device and PITR gates are unchanged. Restore verification does not automatically promote a backup over presenter data.

## Prior Section 9 baseline

Updated 2026-10-22T16:44:20.134Z. **The local salesperson demonstration runs at http://localhost:7180 in D:\DriveMatch.** Section 9 security boundaries are implemented and verified in local simulation; no retired runtime or unrelated project was changed.

## Implemented and exercised

Named local login/current assignments; dashboard and search; new/existing fictional customer; explicit customer role-play consent and usable demo code; separate identity/profile simulation; versioned aggregate profile; catalogue/quote; exact EMI/cost comparison; one permanent reference; real private uploads and ClamAV; fixture/manual extraction and exact-version review; current preflight and separate permissions; immutable submission; independent CRM/bank jobs and receipts; bounded recovery/withdrawal; restart and encrypted isolated restore. S01–S13 use one responsive application.

125 executable groups passed across all 18 regression stages, followed by normal restart/encrypted isolated restore. This includes eight security and four host/route groups plus 25 Chromium/WebKit browser cases. One WebKit synthetic-media case is skipped; Firefox remains BLOCKED and physical devices NOT_RUN. See SECURITY_VALIDATION_20261022.md and test-results/security-handover-summary.json.

## Handover

Run Start-DriveMatch.ps1 after Docker Desktop is ready. Primary username: riya.demo. Passwords are only in the private gitignored .local/DEMO_ACCESS.txt. DEMO_GUIDE.md explains the full presenter path and recovery; API_CONTRACT.md and /api/docs describe internal routes. Stop-DriveMatch.ps1 preserves data. scripts/reset-password.mjs performs a named reset without changing keys or purchases. Five services belong to the single drivematch Compose group.

## Remaining / blocked

- Firefox runtime launch needs repair before that engine is accepted. Chromium/WebKit journeys pass.
- Real Android/iPad camera, orientation, trusted HTTPS and interruption tests were not performed.
- Full generated OpenAPI DTO body schemas are not complete; route documentation plus the detailed request table are provided.
- No load/capacity guarantee, independent security certification, off-device backup or PITR is claimed.
- Live provider approvals, real identifiers, formal bank decisions and additional operational/admin roles remain outside this authorized phase.

The stopping point is the salesperson demo. Continue other modules only on the user's next instruction.

## Latest decision confirmation

At 2026-10-22T07:19:07.551Z the newly supplied D01–D12 attachment was reconciled with DECISIONS.md: it confirms the existing authorized baseline. No application code, migrations or business data changed. The running API/worker/web source matches the previously tested candidate. Calculation tests (3/3), TypeScript checks and scoped runtime diagnostics passed again; http://localhost:7180 returned HTTP 200. This limited confirmation does not replace or extend the earlier full-suite acceptance results. Fresh evidence is in `test-results/decision-review-20261022.json`; the remaining gates above are unchanged.

## Section 3 application structure

The nine requested domains now have explicit Nest feature modules and service implementations. All 45 existing API method/path combinations are preserved. Database migrations and the five-service Compose layout are unchanged. Source SHA-256: `2b2927faa5051741110731195a728a8ae5cf94ca4d0e43c0269a190d587b3673`. See [APPLICATION_STRUCTURE.md](APPLICATION_STRUCTURE.md) for ownership and verified dependency sources, and [STRUCTURE_VALIDATION_20261022.md](STRUCTURE_VALIDATION_20261022.md) for the fresh regression, runtime and isolated recovery evidence. Local dependency-only commit: `79f9780`; remaining source is identified by the full manifest, not that commit.

## Section 4 screen families

Historical Section 4 report: [SCREEN_VALIDATION_20261022.md](SCREEN_VALIDATION_20261022.md). Authorized branch switching, masked search contacts, stable accessible field errors, explicit availability/recovery, original-first portrait review and exact frozen submission evidence are implemented. The original 45 routes remain, with one additional session/branch route. Historical Section 4 source fingerprint: `8bd638948bc417fcbbdcddb01cd101feda1d57d4ecf9cefe02f734b84d90c788`. The Section 3 fingerprint above is historical; the current runtime/source comparison is in test-results/candidate-manifest.json. No database migration was needed.

## Section 5 database and simulator behavior

Versioned validated relational seed, immutable seed receipt, installation-relative dates, persisted scenario behaviors and exact receipt provenance are implemented. Forward migrations 004/005 preserve existing work and add master/current-version constraints. The selector uses the active branch dataset; concurrent profile edits append versions; original fixture masters remain separate. Source SHA-256: `3d1c663157e8a3c01533d9693d4a3799b075c943ed78962346ef984ee58a8aa8`. [Current validation](DATABASE_AND_SIMULATION_20261022.md), [scenario guide](../seeds/README.md). No live business endpoints or additional services were enabled.


## Section 6 handoff, finance and lead creation

- A code reveal returns its challenge ID and expiry; the UI keeps it only in memory and hides it on use, expiry, changed permission/session, navigation or **Return to staff · hide demo code**. That button focuses the staff identity/profile section. Another signed-in session cannot reveal or verify it. API responses remain no-store; the database contains a nonce and keyed digest, not a plaintext OTP. Screenshots mask codes and code-entry fields.
- Current customer permission, contact verification and separate identity simulation are checked per purchase. An existing customer's older profile or earlier permission does not satisfy the new purchase handoff. Current preflight also blocks that bypass. Contact success alone creates neither an identity result nor dealer/bank sharing consent.
- Saving identical normalized inputs reuses the current unexpired comparison and existing result IDs. Application/customer locks serialize concurrent saves. It does not create another comparison, clear selection or supersede sharing. A new profile/quote or expired comparison requires a new evaluation; genuinely changed inputs check the row version before writing.
- Unsaved finance fields disable selection until Save inputs & compare succeeds. All three outcomes remain visible, including unavailable/review-required reasons and unknown fees. Cards show principal, tenure, fixed monthly reducing-balance basis, EMI, final instalment, fee, illustrative tax, scheduled total, cash outflow excluding down payment, source, terms and validity.
- Selection rechecks current quote/profile, the saved input hash, principal/tenure, comparison expiry and participating-offer availability. Exact current selection retries return the same reference without mutation. A different selection must pass the row-version guard. Selection, race-safe sequence allocation, checklist and history remain one database transaction. No outbound event/job is created here. Explicit final Submit remains separate.
- Original quotations, prior selections, evidence and submitted snapshots are preserved. No schema migration was needed. Existing server money strings remain exact; UI currency formatting no longer converts money to binary floating point.


Historical Section 6 source: cae2fac9975a3dd0a8ce71a40255e21ab5ab968eae0ccf474a12ee7c189d7eae. [Actual validation](CUSTOMER_FINANCE_VALIDATION_20261022.md).


## Section 7 documents and review

Historical Section 7 source: 1a5f5ee2a5c80795181c2d451797ea0f4a75e4b8cc385506d00ecac554e4d671. [Validation and changed files](DOCUMENT_VALIDATION_20261022.md). Migration 006 preserves existing work and strengthens exact-version provenance, review history, upload retry, checklist binding and seeded recipient policies. New sample PDFs include the actual vehicle/quote/reference. Unknown files remain manual; real ClamAV is always required. Camera cleanup is automated-test verified in Chromium, with physical acceptance still NOT_RUN.

## Section 8 submission and outbound

Historical Section 8 source: f08803d58b7faca05bcae16c19b96a90554e59013dccbb740d2cd054b613d97c. Prepared recipient/evidence scope, linked preflight, verified object writes and atomic snapshot/event/two deliveries are enforced. Independent leased delivery checks current authorization and exact evidence, preserves pending/unknown meanings and observes configured bounded retries. [Validation](SUBMISSION_VALIDATION_20261022.md).

## Section 9 security and operational boundaries

Section 9 source: 3ee5361bd6fdbdc2766e6faa13f24e1cdcc497fe943e861dd6a673d9ecfffe0e. Current session/assignment/file checks, runtime PostgreSQL privilege/RLS checks, worker tenant isolation, redacted audit details, persistent private-key permissions and explicit read-only reconnect behavior are enforced. Same-origin shared tabs clear on logout. [Section 9 validation and limits](SECURITY_VALIDATION_20261022.md).
