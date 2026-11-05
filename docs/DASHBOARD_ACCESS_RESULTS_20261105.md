# Dashboard drill-down and staff access testing — 5 November 2026

Completed in D:\DriveMatch. Current URL: http://localhost:7180. Environment: DEMO/LOCAL_SIMULATOR. Five project-owned services remain running; no other projects were changed.

## Delivered behavior

- All four dashboard cards are accessible links to the matching branch-scoped purchase list. Saved purchases opens all statuses; the other three cards select their current status. Counts retain their existing definitions. Clicking a total clears unrelated search/bank/vehicle/date/page state. Status filters are encoded in the URL, so reload/back navigation retains the appropriate view.
- Current work has Resume; submitted/withdrawn work has View. In-screen guidance explains reopening the same reference after signing in. Latest-request checks prevent an older in-flight list response from overwriting a more recent filter result.
- Test-DriveMatch-StaffAccess.ps1 provides repeatable owner-run checks using the actual login/session/membership APIs and one newly created synthetic boundary identity. No staff-management UI or role selector was added. Riya/boundary accounts, credentials and assignments were compared before/after and remained unchanged. The test identity and assignment are disabled afterward; all its sessions are revoked.
- See [tester instructions](TESTING_LOGIN_AND_DASHBOARD.md) for the manual steps, expected results and one-command security test.

## Executed checks

| Command / check | Actual result | Evidence |
|---|---|---|
| npm run typecheck | PASS, exit 0 | API and web TypeScript checks. |
| Node syntax checks for the two staff-access scripts | PASS, exit 0 | node --check tests/staff-access.mjs; node --check scripts/test-staff-access.mjs. |
| Start-DriveMatch.ps1 -Build -NoBrowser | Images built; initial startup FAIL at stale scanner gate | Existing signature 28161 was dated 22 October. Writers stayed stopped; no bypass or data reset. |
| Scanner update/reload; Start-DriveMatch.ps1 -NoBrowser | PASS, exit 0 | Definitions 28173 dated 3 November loaded; normal readiness passed. |
| Test-DriveMatch-StaffAccess.ps1 | PASS, exit 0; ACCESS01–ACCESS09 all pass | test-results/staff-access-2026-11-05T03-24-36-868Z/results.json and run.json |
| npx playwright test tests/browser/dashboard.spec.ts --project=chromium --project=webkit --output=test-results/dashboard-20261105/browser-artifacts-rerun | PASS, exit 0; 8 pass, 0 fail/skip/flaky | test-results/dashboard-20261105/browser-results.json |
| npm run test:structure | PASS, exit 0; ARCH01–ARCH04 | test-results/dashboard-20261105/structure-results.json |
| node scripts/candidate-manifest.mjs | PASS, exit 0; API/worker/web match checkout | test-results/dashboard-20261105/candidate-manifest.json |
| Diagnostics-DriveMatch.ps1 | READY, exit 0; 8 checks pass | Five services, private/loopback configuration, PostgreSQL, eight migrations, scanner and API/web verified. |

Browser coverage: all four cards with keyboard activation, current-branch count/list equality, pagination baseline, visible current-status filters, reload, browser back, stale-search clearing, and horizontal overflow at 390×844, 768×1024 and 1440×900 in Chromium and WebKit. Both engines also save a new SC01 draft/profile permission, sign out/in, reopen the exact reference, and compare its application/customer/consent/saved-step values. Tests add synthetic drafts only; existing purchases are retained. Six screenshots are in test-results/dashboard-20261105; desktop and narrow screenshots were visually inspected.

Identity coverage: active assignment; disabled staff (old read/write and new login denied); inactive assignment; future start; past end; revoked session; forbidden branch switch; valid restoration/logout; cleanup and unchanged presenter identities. The report records expected and actual responses. This is local identity behavior, not organization SSO acceptance.

## Initial test correction and startup recovery

Three first-run dashboard tests used an overly strict getByLabel locator on a wrapping select label, while the rendered control correctly had the accessible combobox name Status. The test locator was corrected to getByRole(combobox, name=Status); all four original cases plus WebKit passed afterward without changing their expectations. The initial output and screenshots are retained under test-results/dashboard-20261105/browser-results-initial-locator-error.json and browser-artifacts/.

The antivirus updater initially held its log lock, so a second updater was not forced. Restarting the DriveMatch scanner initiated a successful signature update. Its daemon had loaded old definitions before the update notification socket was available; a RELOAD command loaded the verified new definitions. No freshness threshold was weakened.

## Exact candidate and remaining limits

Source SHA-256: e2a64261cffd9d18c1f20f070236a08d5b09c7743decc53d455d3703da9ad72d.

API/worker image: sha256:39cdc9c2e446276f9010ee7a18dae040c4ffbd4d939d117c13d7e6a7fab5c4fb.

Web image: sha256:5fb2c047c550341bd66c116088f76a03c42e03a40ce9506c2884f546f91118b2.

No migrations or applied seed files changed. Git HEAD does not represent this whole uncommitted checkout; the source/runtime manifest identifies the tested candidate. Previous manifest is preserved in the dated evidence folder.

This run covers the changed dashboard and requested access checks. The full T01–T40 suite, Firefox, physical devices, measured load and backup/restore were not rerun. Earlier evidence remains historical; no production/provider acceptance or new administration module is claimed.
