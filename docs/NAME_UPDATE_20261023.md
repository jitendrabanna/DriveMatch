# Customer names and local account update — 23 October 2026

Completed in `D:\DriveMatch`; verified at http://localhost:7180 in DEMO/LOCAL_SIMULATOR mode. The current usernames are `riya` and `boundary`. Both use the password explicitly requested by the owner, stored in the private gitignored `.local/DEMO_ACCESS.txt` and bootstrap configuration. Passwords are not recorded here. Previous sessions were revoked; sign in again.

## Changes

- Migration `008_presenter_names.sql` removes the trailing ` Demo` from existing customers whose names still match their synthetic source profile. Existing customer IDs and purchase bindings are preserved, with a redacted audit entry for each renamed record. It renames only the identified primary/boundary LOCAL_DEMO accounts, retaining their IDs and assignments; conflicting usernames fail the migration transaction.
- `api/src/modules/simulation/customer-name.ts` applies the same presentation policy to scenario choices and new customers through catalogue/application services. Names now appear as Asha, Bela, Chitra, Dev, Esha, Farah, Gita, Hari, Isha, Jai and Kiran. The original checksum-bound PHASE1/v1 fixture remains unchanged.
- Existing original files, OCR results, submitted snapshots, receipts and financial data remain unchanged. A historically submitted document can still say “Asha Demo”; its original bytes are preserved. New samples use the current customer name. Synthetic-data labels remain visible.
- Bootstrap, initializer, reset helper, active documentation and test logins now use the new usernames. The reset helper accepts `--stdin` for an explicitly chosen local password, without printing it; omitting that option generates a new password. Normal startup preserves the selected passwords and encryption keys.
- The previously delivered training viewer displays an access-update note. Its video/PDF and archived ZIP predate this change; use the current access file when following those materials.

## Verification

Evidence root: `D:\DriveMatch\test-results\name-update-20261023`.

| Check / command | Result | Evidence |
|---|---|---|
| `npm run typecheck` | PASS, exit 0 | Executed against changed API and web sources; no type errors. |
| `npm test` | PASS, exit 0; 4 calculation tests | Golden EMI, zero interest/unknown fees, invalid inputs and rounding boundaries. |
| `Start-DriveMatch.ps1 -Build -NoBrowser` | PASS, exit 0 | Eight migrations applied/verified; five services ready. |
| Named password reset using private stdin, for each account | PASS, exit 0 | Subsequent real login checks, private access file, no secrets logged. |
| Existing evidence preservation | PASS | `preservation-results.json`; 18 unchanged table inventories, 5,763 unchanged private objects, same reference sequence and keys; customer/account counts preserved; two prior sessions rejected. |
| `node tests/presenter-names.mjs` | PASS, exit 0; NAME01–NAME06 | `api-results.json`: both new logins, old usernames denied, scenario/existing names, idempotent new draft, separate second purchase, cross-tenant 404 and authenticated CSRF 403. |
| `npx playwright test tests/browser/journey.spec.ts --project=chromium --grep '390x844\|1440x900' --output=test-results/name-update-20261023/browser-artifacts` | PASS, exit 0; 2 full journeys, 0 skipped/failing/flaky | `browser-results.json`; S01–S13, real uploads/scanning/review, separate sharing, two simulated deliveries, reload and logout. Synthetic test purchases were added without deleting saved work. |
| `Start-DriveMatch.ps1 -NoBrowser` plus before/after inventory | PASS, exit 0 | `restart/seed-preservation-before.json` and `restart/seed-preservation-after.json`: all 21 table inventories and 5,789 objects unchanged across normal restart/safe seed reapplication. |
| Both new logins after restart | PASS, exit 0 | `restart-login-results.json`; current passwords accepted, Asha scenario persists, successful logout. |
| `npm run test:structure` | PASS, exit 0; ARCH01–ARCH04 | `structure-results.json`. |
| `Diagnostics-DriveMatch.ps1` | READY, exit 0; 8 checks pass | Five running services, loopback/private configuration, PostgreSQL, eight migration checksums, scanner freshness, web/API. |
| `node scripts/candidate-manifest.mjs` | PASS, exit 0 | `candidate-manifest.json`; API/worker/web source identities match the checkout. |

The initial additive API test referred to `customer.full_name`, while the existing detail contract uses `customer.name`. That test assertion was corrected, without changing the API contract; the first failed assertion output is retained in `api-results-first-assertion-error.json`. The corrected six checks passed. A first local HTTP probe was sandbox-blocked and was rerun with authorized local access; it is not counted as an application failure or pass.

## Candidate and limits

Source SHA-256: `79b5c160735b730feb40d17030283241080a76cda1ff0f1a8d5ce8683173f2ea`.

API/worker image: `sha256:54685690b1de5a5525aca3fca2e5f12af6a7c7955c0ee7f6c9fc2aeae65fb9dc`.

Web image: `sha256:1f9be5f2f22c7356120aa8c6817f861643935796269ed11db449758723ba0505`.

This is affected regression verification, not a rerun of all T01–T40 or partner acceptance. Earlier complete-suite reports identify the prior candidate and are retained. Firefox, WebKit, physical devices, performance and isolated restore were not rerun for this naming-only update. No live integrations, other projects, seed resets or original evidence modifications were introduced. No commit was made; the manifest identifies the working source rather than implying Git HEAD covers it.
