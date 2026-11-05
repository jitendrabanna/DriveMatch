# Section 9 — security and operational boundaries

Workspace: `D:\DriveMatch`. Origin: `http://localhost:7180`. Mode: **DEMO / LOCAL_SIMULATOR**. This report covers the new salesperson demonstration and its five-service Compose project. No retired application, live provider or unrelated project is used.

## Changes

- Every business controller resolves a server session. Tenant and selected branch come from that session and current active assignments. Business/file permissions now also lock and recheck the exact session inside the domain transaction, including expiry, revocation, user and branch. A previously authenticated actor cannot authorize a later transaction after logout. Worker permissions have a separate internal entry point constructed from persisted application ownership; an empty staff session is no longer a domain bypass.
- API authentication rechecks the resolved session under a row lock. Logout/branch rotation serialize with actions that already hold the session lock; a transaction already authorized may complete before logout commits. Subsequent requests are denied. Existing eight-hour absolute expiry and thirty-minute request-inactivity expiry remain; visible-page refreshes count as requests.
- Runtime startup checks its actual PostgreSQL role: non-owner, no superuser, BYPASSRLS, database creation or role creation. It verifies forced RLS on all tenant tables and rejects ownership/inherited ownership of application tables. Existing tenant-safe composite foreign keys and transaction-local `set_config(..., true)` are reused. No migration was necessary; the ledger remains 001–007. RLS trusts the backend to establish context; it is not a claim that someone holding database credentials cannot set a tenant context.
- Document workers reload a pending version under the tenant transaction before reading any bytes. They recheck the current assignment/permission and simulation configuration. Foreign-tenant candidate objects cannot select a file, and revoked processing is visibly blocked. Outbound workers retain their current membership/permission, exact payload/recipient and local endpoint checks.
- Purchase responses containing document extraction/review data now require `document.read`, closing the aggregate endpoint path around the existing private file check. Originals/previews/samples still require authenticated, scoped access, exact safety and hash evidence. HTTP responses use private/no-store, nosniff and same-origin resource protection.
- Audit details use a small allowlist of recipient/purpose and internal branch references. Arbitrary password/code/link/profile fields are omitted. Scanner/parser exceptions exposed as scan reasons are fixed categories instead of raw exception text. The API does not log request bodies; worker failure logs remain fixed messages.
- Runtime rejects missing/malformed key material without generating replacement keys. Initialization preserves existing key bytes, fails on partial configuration, and applies explicit Windows ACLs to the four private settings/access files (current owner, SYSTEM and Administrators). Git and Docker exclusions cover private configuration, environment files and common key bundles. Windows administrator/host-owner access remains an infrastructure trust boundary.
- Session cookies remain HttpOnly/SameSite=Strict with CSRF/origin checks for writes. Secure is enabled when the configured canonical origin is HTTPS; the authorized deployment here uses HTTP on loopback. Arbitrary remote origins are rejected. No trusted HTTPS/device acceptance is inferred.
- The browser stores no business records, OTPs or documents in localStorage, sessionStorage, IndexedDB, Cache Storage or a service worker. Reconnect reads persisted state and never queues/resends a write. Transport loss is treated as an unconfirmed result, with a visible last confirmed save and reconnect action. Uploaded files retained for an explicit retry remain only in tab memory. Logout clears in-memory data, code and camera state; a data-free BroadcastChannel message clears other same-origin tabs. A restored back/forward page reloads its server session. In-flight reads cannot repopulate cleared session state.
- Browser CSP restricts connections/resources to the app and disables object embedding, framing and service workers. Inline scripts/styles remain enabled for the existing Next application; this is not a claim of a nonce-only CSP or independent XSS certification. Existing escaping and hostile-markup regression remain required.

## Regression correction

The first full run exposed an existing concurrent-upload ordering defect: PostgreSQL transaction start timestamps can order version 1 ahead of version 2. Review correctly rejected the obsolete version, but the response/UI picked it first. Document lists now group by document and order by immutable version descending. The concurrent-finalize regression asserts `[2,1]`; original bytes and histories are unchanged. The initial failure is preserved in `test-results/security-version-order-failure/`. Tests were not relaxed to accept an old version.

An initial host ACL probe could not load the Windows PowerShell security module. It was replaced with the Windows filesystem ACL API, checking all four files and exactly three approved access principals. The failed probe is retained in `test-results/security-host-initial-failure.json`.

The browser run also caught the refresh effect clearing the session-expired explanation after redirecting to login. The effect now preserves that explanation when there is no active session. Interrupted-upload recovery intentionally requires a read-only reconnect before an explicit retry: the retry control explains this and is disabled while disconnected. Its regression now verifies that reconnect sends no write, then that the explicit retry retains the exact previously finalized version. The earlier browser failures are preserved in `test-results/security-browser-recovery-failure/`.

## Acceptance-linked checks

| IDs | Actual assertions |
|---|---|
| S9-01 | Runtime role restrictions, forced RLS on tenant tables, composite tenant foreign keys and rejected cross-tenant relationship |
| S9-02 | 24 concurrent contexts across an eight-connection pool; commit/rollback; every returned connection has no tenant and sees no purchase rows |
| S9-03 | Client tenant/branch headers cannot expand access; unauthorized branch and foreign purchase denied; injection text treated as search data; file/aggregate document permission denial |
| S9-04 | Absolute/inactivity expiry, disabled/future assignment, disabled account, logout and stale domain actor rejection; empty session denied |
| S9-05 | Wrong origin/CSRF, other-session demo helper, expired challenge; contact role-play remains simulation |
| S9-06 | Worker foreign candidate ignored before file access; revoked owner permission blocks processing in a rolled-back synthetic probe |
| S9-07 | Actual API/worker entry points reject production/live/remote-origin flags; bad key material fails without disclosure; invalid destination/auth/retry configuration rejected |
| S9-08 | Persisted audit excludes canary password/OTP/link/financial fields while retaining allowed operational fields |
| S9-H1–H4 | Stable private key bytes/Windows ACLs; Git/image exclusions; canary absent from actual runtime logs; all 43 protected REST method/path combinations reject anonymous requests |
| S9-UI1–UI3 | Chromium/WebKit offline no-send and read-only reconnect; shared-tab logout and back navigation; no persistent private browser stores; transport outage recovery and file headers |
| S7-02/03 | Concurrent upload selects newest exact version and still enforces original/review immutability |

The tests create new synthetic purchases and a separate named test identity. That identity is disabled and its sessions revoked at the end. Worker fault probes roll back; no existing presenter staff assignment is offboarded. The full pipeline also reruns customer/finance, document safety, submission/recovery, negative permissions and responsive journeys. Final measured results and candidate hashes are appended only after completion.

## Operational boundaries

Business transfer is database-backed local simulation. There is no live bank callback/poll, OTP delivery, credit/income lookup or production fallback. API/worker configuration and endpoint contract checks must both pass. The internal API/worker/database network is private; the browser entry point is loopback-only. **This deployment is not completely air-gapped:** image/package installation and scanner signature downloads require their separate update paths. Do not confuse those updates with authorization for business egress.

This is local software validation, not partner acceptance, independent penetration testing or production approval. Firefox host-runtime repair, physical Android/iPad testing, trusted device HTTPS, load guarantees, off-device backup and PITR remain separate unaccepted gates. No new application or subsequent phase was started.

## Reference contracts

PostgreSQL's [row-security documentation](https://www.postgresql.org/docs/18/ddl-rowsecurity.html) explains owner/superuser bypass and forced policies; its [SET documentation](https://www.postgresql.org/docs/18/sql-set.html) defines transaction-local context lifetime. Browser return handling follows the [pageshow event](https://developer.mozilla.org/en-US/docs/Web/API/Window/pageshow_event), including cached back/forward restoration. These references support implementation choices; actual test results establish this candidate's local behavior.

## Final observed result — 2026-10-22T16:44:20.134Z

**PASS for Section 9 in local simulation.** The final full pipeline completed 18 stages with exit 0. It includes eight security groups, four host/route groups, and 25 passing Chromium/WebKit browser cases (one WebKit synthetic-media case skipped). Overall there are 125 passing executable groups, not a feature-completion percentage. Normal restart and encrypted isolated restore passed afterward, verifying 4032 object/hash references and 1054 previews. Restored workers remained disabled; persistent IDs, mappings, receipts, withdrawal and pending states were preserved.

Source SHA-256: 3ee5361bd6fdbdc2766e6faa13f24e1cdcc497fe943e861dd6a673d9ecfffe0e. API/worker image: sha256:f9bb9151489e599d96e4abf831a5058a35ee3119d26079cf199eb40a75cf43b1. Web image: sha256:82b29e3fbeff28c29fb7c9d023a1bd8597f1122e305a79716221ab21aff29270. API/worker/web source trees match the checkout. Git HEAD does not cover all source; use the full source manifest. No new migration: existing 001–007 remains installed. All five services run; root and health returned HTTP 200.

Commands: docker compose build api web (exit 0); docker compose up -d api worker web (exit 0); powershell -File scripts/test-phase1.ps1 (all 18 recorded stages exit 0); node tests/recovery.mjs (exit 0); node scripts/candidate-manifest.mjs (exit 0). Exact commands, timestamps and file hashes are indexed in test-results/security-handover-summary.json. Earlier targeted passes are historical; final acceptance uses the final full run after the document-ordering and browser-recovery corrections.
