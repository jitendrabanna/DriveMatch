# S01–S13 screen implementation and validation — 22 October 2026

Recorded 2026-10-22T10:15:25.939Z. **PASS for the listed local demo assertions: 59 executable groups, including 12 browser checks.** This is the current salesperson demo at http://localhost:7180 in D:\DriveMatch. No live integration, physical-device or production acceptance is implied.

## What changed

- S01: current active branch choices, explicit multi-branch sign-in and workspace switching. The server checks membership, scope and CSRF, rotates the session and preserves absolute expiry. Future, expired, disabled and unassigned choices are rejected. The normal account still has one branch. Sign-out no longer triggers a misleading expiry message; first-time visitors are not told their session expired.
- S02/S03: retained persisted dashboard, filters and pagination; search rows now include a server-masked contact with no clear alias/ciphertext in the response.
- S04–S08: preserved the saved synthetic customer, role-play consent/code and quote/comparison flow. Added stable accessible input names and field-level profile/finance errors, recovery explanations, visible aggregate amounts and principal disclosure. Unknown fees and unavailable lenders remain visible. Generic unconditional success messages were removed.
- S09/S10: retained real uploads, ClamAV and exact-purchase review. Camera capture waits for a frame, file-picker fallback is explicit, portrait starts on Original, toggle state is accessible, and the latest reviewed value is distinct from original extraction. Review submission is disabled while pending.
- S11–S13: exact file hashes/recipients appear during review; submission explains its blockers. The saved lead reads its hash-checked frozen summary and exact document version bindings with authenticated downloads. Success and retry-unavailable reasons are destination-specific. Visiting history before submission no longer claims a submitted snapshot exists.
- Shared UI: persistent reference/save bar, 16px form inputs, at least 44px visible control targets under test, focus/error styling, responsive branch context, full narrow-layout financial disclosures. No new operations queue, admin module or second application.

## Screen evidence

| Family | Executed local coverage |
|---|---|
| S01 | Password entry/keyboard order, current branch display, separate two-branch fixture, switch, rotation, session expiry, logout/protected reopening. |
| S02 | Saved branch counts, recent work and New application. |
| S03 | Server filters/pagination via T33, visible masked contacts, opening saved work. |
| S04 | Scenario selection and persisted draft; API existing-customer/two-purchase and duplicate-key checks retained. |
| S05 | Separate profile consent, usable code, verify then identity; API expiry/cooldown/attempt/reuse cases. Captures mask the code. |
| S06 | Declared correction, original-source preservation, profile history, aggregate fields and inert markup. |
| S07 | Branch quote and frozen components, source expiry/disabled catalogue checks. |
| S08 | Field-linked invariant errors, complete costs at all five sizes, all three participating outcomes and explicit selection. |
| S09 | Three private PDF uploads per full journey, scan/review readiness, simulated camera refusal or unavailable API, file fallback. |
| S10 | Portrait Original/Review controls, landscape split, actual preview, corrected fields/reason and exact-version confirmation. |
| S11 | Preflight and separate recipient choices; offline click does not submit or auto-resend. |
| S12 | Two independent simulator receipts; acceptance-timeout, exhaustion and worker-crash tests retained. |
| S13 | Reopened frozen summary and exact document/hash binding, recipient downloads, attempt history and timeline. |

Chromium and WebKit each completed the whole persisted journey at **390×844, 768×1024, 1024×768, 1440×900 and 1920×1080**. The other two browser cases exercise multi-branch selection/switch and expired-session recovery. These are desktop browser viewport tests, not physical tablet tests. 140 current PNG evidence files are indexed with hashes in test-results/screen-evidence-manifest.json. No PDF illustrations are embedded as application screens.

## Tests and commands

| Suite | Passing executable groups | Evidence |
|---|---:|---|
| Decimal unit tests | 3 | tests/unit.test.ts |
| Persisted API | 15 | test-results/api-results.json |
| Frozen snapshot downloads | 1 | test-results/snapshot-download-results.json |
| Screen/API boundary | 4 | test-results/screens-api-results.json |
| Architecture/routes | 4 | test-results/structure-results.json |
| Security/scanner | 9 | test-results/deep-results.json |
| Document/worker lifecycle | 3 | test-results/lifecycle-results.json |
| Synthetic acceptance | 8 | test-results/acceptance-results.json |
| Browser journeys and branch recovery | 12 | test-results/browser-results.json |

The initial nine-stage command run exited 1 at its browser stage (10/12 passed). Earlier stages all exited 0. The final browser rerun exited 0 (12/12, no flaky/skipped cases); the final TypeScript command and canonical builds exited 0. Current command evidence is test-results/screen-command-results.json. The failed initial run remains in test-results/commands-first-screens-run.json and browser-first-full-screens-run.json.

SCREEN-API-05 additionally downloaded all three submitted originals, matched their SHA-256 to the frozen snapshot, and denied anonymous, foreign-tenant and logged-out access. Command `npx.cmd tsx tests/snapshot-download.ts` exited 0.

Failures were investigated rather than removed from the register: a decimal-error handler dropped field details (fixed); error text changed an input's accessible name (fixed); the harness initially used an incorrect Leads locator and read a pre-rotation test cookie (fixed); an idempotent GET immediately after offline mode hit ECONNRESET (one transport-only GET retry, submission still never retried automatically); WebKit did not expose mediaDevices (the test now asserts the actual unavailable-camera fallback). Assertions for permissions, offline non-submission, files and receipts remain intact. Failure evidence is redacted by scripts/redact-browser-evidence.mjs; the failed test session exposed in a transport trace was individually revoked.

## Candidate, persistence and limits

- Source SHA-256: 8bd638948bc417fcbbdcddb01cd101feda1d57d4ecf9cefe02f734b84d90c788.
- API/worker image: sha256:bea164549138cfa80f9384db47001b366f5c24ca7b296cb51ea9ff5214ed42bc.
- Web image: sha256:8e8c4e7d31058f9e8854c0c41dcd33d5241bbcfa3fe1747904a7c3791038bc40.
- Full API/worker/web bundled source matches the checkout. Final image alignment changed no executed API JavaScript: test-results/screens-restart-results.json records every compiled hash before/after. Focused API and structure checks passed again after restart.
- PostgreSQL 18.6; existing migrations 001–003 unchanged; no reset/re-import. Five running services under drivematch. Local synthetic dataset PHASE1/v1; host Windows/Node v24.18.0.
- Git 79f9780bb2c432376c785bc70672eba86afe3b29 is the earlier dependency-only baseline, not a full application commit. Full source/image hashes identify this candidate. No remote push, MSOL change or live provider activation occurred.
- Source and previous reports were preserved under .local/screens-before-20261022 and docs/history; previous JSON is in test-results/before-screens-20261022.

Firefox remains BLOCKED by its previously observed Windows launch/runtime problem and was not rerun here. Physical Android/iPad camera, rotation, trusted HTTPS and memory/interruption acceptance remain NOT_RUN. Camera refusal/no-frame code paths and viewport layouts are not device certification. Full generated OpenAPI request schemas remain incomplete (the new branch route has its schema). A comprehensive assistive-technology/contrast audit, live provider tests and production/load claims are not asserted.

The earlier encrypted isolated restore and password-reset passes are preserved as historical evidence; they were not rerun in this screen-focused change. Fresh checks cover restart/source identity, saved-state reopening, current permissions and frozen object integrity. See STRUCTURE_VALIDATION_20261022.md for the earlier recovery environment and limits. Next physical-device/Firefox work requires that specific acceptance environment; other modules remain outside this section.
