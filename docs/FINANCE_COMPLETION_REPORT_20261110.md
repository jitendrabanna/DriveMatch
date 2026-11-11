# Screen 3 Finance — completion handover

**Workspace:** `D:\DriveMatch`  
**Verified URL:** http://localhost:7180  
**Date:** 10 November 2026  
**Scope:** existing local salesperson demonstration, Screen 3 Finance only.

The Finance repairs are implemented and running. All A–L acceptance checks passed in the local Chromium/WebKit environment. No known blocker remains for automatic comparison, the standard third-bank offer or explicit lead selection. Firefox cannot launch in this environment; physical-device testing is not performed.

This report consolidates the final implementation across the Screen 3 repair steps. Earlier dated reports remain historical evidence. Their initial 600 ms debounce and Finance-only bank aliases were superseded: the final debounce is **500 ms**, and names come from the **bank master**.

## 1. Implemented behaviour and files

| Files changed during the Finance repairs | Final behaviour |
|---|---|
| `web/app/finance-step.tsx` | Existing loan/down-payment/tenure fields auto-save and compare after 500 ms of valid settled input. One coordinated request at a time; old/failed/expired results cannot be selected. Current comparisons are reused. Failure retains inputs and exposes Retry comparison only as recovery. The standalone Save inputs & compare button is removed. Explicit selection/continuation actions remain. |
| `web/app/finance-inputs.ts` | Exact paise parsing and total validation, including valid zero down payment; normalized input/context keys; current-result and expiry checks; two-decimal annual-rate labels without changing calculator inputs. |
| `web/app/workspace.tsx` | Send the captured application/customer/profile/quote ID/version/total and inputs to the existing backend. Verify the authoritative saved result before updating the screen. Ignore replies for an abandoned purchase or session. Use the same rate formatter in the existing selected/frozen summary rows; no Documents/Review workflow or layout redesign. |
| `web/app/globals.css` | Finance input layout adapts to desktop, tablet and narrow widths. Existing offer layout/disclosures remain. |
| `api/src/modules/eligibility/service.ts` | Save inputs and comparison results transactionally. Check expected context/revision under purchase/customer locks. Reuse exact current results. Refresh expired active results, cap comparison validity appropriately, and select the exact SC01 third-bank fixture without changing generic exception fixtures. |
| `api/src/shared/purchase-transaction.ts` | Allow exact evaluate/select retries to reach their reuse checks under existing locks; new writes still check revisions. Existing membership, branch, customer assurance and submitted/withdrawn safeguards remain. |
| `api/src/modules/application/service.ts` | Recheck exact current offer/input/quote/profile/expiry before explicit selection. Preserve reference allocation/idempotency. Reconfirmation retires only the active selection, preserving older replacement timestamps, and appends accurate history saying the existing reference was retained. Removed the obsolete instruction to click Save inputs and compare. |
| `api/src/shared/openapi.ts` | Document the existing evaluation operation's expected context and revision requirements. No external endpoint added. |
| `api/src/finance-seed.ts`, `seeds/finance-offers-v1.json`, `migrations/011_finance_scenario_offer.sql` | Add the tenant-safe scenario relationship and versioned, checksum-checked SC01 third-offer configuration. Reuse that bank's existing rates, fees and validity. |
| `api/src/bank-display-seed.ts`, `seeds/bank-display-names-v1.json`, `api/src/bootstrap.ts` | Apply validated bank-master names and the SC01 fixture through existing startup. Reapplication is idempotent and does not reset purchases. |

The underlying decimal EMI, final-payment, fee/tax, LTV and currency calculations are unchanged. Quoted/Valid until dates and terms versions remain authoritative. The requested SIMULATED suffix and Source: versioned local simulation phrase are removed from Finance cards; source metadata remains in stored records. The application-wide demo indicator remains.

Automatic comparison creates no customer, application, final DM reference, document or outbound event. A final reference is allocated only by the explicit **Confirm selection & create lead** operation. Repeated confirmations reuse the result/reference. **Continue with selected offer** keeps the established handoff. An input/quote/term change or expiry can require explicit reconfirmation; it does not silently choose a new bank. Submitted purchases remain read-only.

Focused test files added/extended include `tests/finance-inputs.test.ts`, `finance-step.ts`, `finance-snapshot.ts`, `finance-races.ts`, `finance-state.ts`, `bank-display.ts`, `bank-display-seed.mjs`, `bank-display-preservation.mjs`, `independent-finance.ts`, `unit.test.ts`, and the Finance browser suites. Existing Customer/Vehicle/full-journey tests were updated where they formerly depended on the removed Finance save button, and rerun as compatibility checks. The acceptance report records exactly which suites ran against the final candidate; earlier seed/preservation test runs are separate historical evidence.

This handover updates `IMPLEMENTATION_STATUS.md`, `TEST_RESULTS.md` and `TRACEABILITY.md`. The checkout also contains prior Customer/Vehicle and other user changes; its entire Git diff is not attributed to Screen 3.

## 2. Minimal seed and configuration changes

| Versioned change | Installed effect |
|---|---|
| `BANK_DISPLAY_NAMES/v1` | Existing `DEMO-A` → **HDFC Bank**; `DEMO-B` → **ICICI Bank**; `DEMO-C` → **State Bank of India**. Internal IDs/codes and foreign-key relationships remain. New/current labels use these masters; old frozen evidence is not rewritten. |
| Migration `011_finance_scenario_offer.sql` | Add nullable `scenario_profile_id` to the existing simulation offer table with a tenant-safe foreign key. Existing rows are preserved. |
| `FINANCE_OFFERS/v1` | Add one exact SC01 scope and available fixture for bank C per local demo tenant. Reuse the existing C offer/participation, 9.0000% rate, INR 2,000 fee, 18% illustrative fee tax, source dates and calculation rules. Generic unavailable/missing-fee/ineligible scenarios remain separate. |

Read-only handover verification found both v1 seeds installed for both existing local demo tenants. The bank master contains the requested names and unchanged sample terms: A 8.2000% / fee 2000.00; B 8.6000% / fee 1500.00; C 9.0000% / fee 2000.00; illustrative tax 18.0000%.

**Already applied on this installation.** No additional manual SQL or reset is needed. To start/rebuild this checkout on the same installation, use the existing command:

```powershell
Set-Location D:\DriveMatch
.\Start-DriveMatch.ps1 -Build -NoBrowser
```

The command applies only unapplied migrations and missing versioned seeds, waits for readiness and retains saved work. For normal startup after this build, `./Start-DriveMatch.ps1` is sufficient. Do not edit the contents of an already installed seed version; checksum conflicts correctly fail rather than silently replacing configuration. No dependency, cloud account, live provider or extra Compose project was introduced for Finance.

## 3. Verified customer and input combination

Use the existing `riya` account and its assigned **Central demonstration showroom** branch. Credentials remain in the existing local handover file; none are copied into this report.

| Field | Verified synthetic value |
|---|---|
| Customer | **Asha** |
| Mobile lookup | `0000000001` — keep the leading zeros |
| Alternative Aadhaar / PAN lookups | `000000000001` / `DEMOA0001A` — synthetic test strings only |
| Scenario resolved internally | SC01; no scenario selection is required in the Customer screen |
| Vehicle | Existing Aurora City, Comfort, Blue catalogue option |
| Saved on-road quotation | **INR 820,000.00** |
| Requested loan | **650000** |
| Down payment | **170000** |
| Tenure | **60 months** |

Expected current sample results, verified from the persisted API/UI:

| Bank | Annual rate shown | Monthly EMI | Processing fee | Outcome |
|---|---:|---:|---:|---|
| HDFC Bank | 8.20% | INR 13,241.96 | INR 2,000.00 | Indicative match |
| ICICI Bank | 8.60% | INR 13,367.09 | INR 1,500.00 | Indicative match |
| State Bank of India | 9.00% | INR 13,492.93 | INR 2,000.00 | Indicative match |

These remain local demonstration terms, not a bank connection or commercial offer. For the third bank, an independent BigInt/rational oracle verified final instalment **13,493.02**, scheduled payments **809,575.89**, fee tax **360.00** and loan cash outflow **811,935.89**, excluding down payment.

Simple presenter check:

1. Start **New application**, enter `0000000001` and press Enter. Check Asha's profile; continue to Vehicle.
2. Choose the City/Comfort/Blue card and **Continue to Finance**. Confirm the saved on-road total is 820000.
3. Enter/keep loan `650000`, down payment `170000`, tenure `60`. Stop typing briefly. Three complete offers appear without Save, Enter or blur.
4. Select a bank explicitly. Documents opens with one permanent DM reference. Return to Finance and use **Continue with selected offer**; it retains that reference.
5. To test an edit, use loan `600000`, down payment `220000`, tenure `48`. Wait for current results, then explicitly reconfirm if needed. Until the totals agree, the inline error blocks comparison.

On old saved work, expired quotations require the existing Vehicle refresh/save process. Refreshing Finance never artificially extends source quotation validity. Existing submitted work stays read-only.

## 4. Tests and build checks actually executed

The final acceptance run is [FINANCE_ACCEPTANCE_20261110.md](FINANCE_ACCEPTANCE_20261110.md), with a complete A–L matrix and exact commands. Its machine-readable evidence is `test-results/finance-acceptance-20261110/summary.json`.

| Check on the final candidate | Actual result |
|---|---|
| Unit calculations, exact inputs/context, quotation and vehicle-option rules | **16 PASS** |
| API/database groups: FIN01–08, AUTO_API01–04, RACE_API01–07, FINSTATE01–07, four bank identity/selection groups | **30 PASS** |
| Chromium/WebKit focused browser cases | **54 PASS** |
| Complete Customer → Vehicle → Finance → documents/review → separate sharing → two local deliveries → reopen journeys | **4 PASS** |
| Architecture/OpenAPI checks ARCH01–04 | **4 PASS** |
| `npm run typecheck` | **PASS**, exit 0 |
| `./Start-DriveMatch.ps1 -Build -NoBrowser` | **PASS**, exit 0; app ready at canonical URL |
| `node scripts/candidate-manifest.mjs` | **PASS**, exit 0; running web/API/worker source matches the checkout |
| Firefox desktop Finance attempt | **BLOCKED**: Playwright exit 1, `browserType.launch: spawn UNKNOWN`; no application assertions ran |
| Physical Android/iPad/tablet checks | **NOT_RUN**; T31 remains not run |

The **58 browser cases** are 54 focused plus four complete journeys, not reruns counted twice. Finance ran in both engines at 390×844, 768×1024, 1024×768, 1440×900 and 1920×1080. Full journeys ran at 768×1024 and 1440×900 in both engines. Actual screenshots, server assertions, scan/review results and local delivery receipts are retained.

Additional checks during this completion-report step were **read-only runtime/source verification, test-source checksum comparison and installed seed/master inspection**. They passed. The 16 acceptance test source files and production candidate are unchanged, so the full suites were not redundantly rerun for a documentation-only handover. No new pass is inferred for the historical suites that were not rerun.

Current candidate SHA-256:

```text
0222d623e1a142df8d13e43a499c1094f80b6e5258634b7237bbe567375019f9
```

Evidence:

- `test-results/finance-acceptance-20261110/`: commands, actual test results, source/image/migration manifest, screenshots and document/delivery inventories.
- `test-results/finance-completion-20261110/candidate-manifest.json`: fresh runtime/source identity for this handover.
- `test-results/finance-completion-20261110/verification.json`: same accepted fingerprint and matching hashes for all 16 acceptance test source files; explicitly records that tests were not rerun during handover.
- `test-results/finance-completion-20261110/installed-seeds.json`: actual installed seed receipts, current master names and existing sample terms, without credentials.

## 5. Remaining blockers and stopping point

**No known blocker remains for automatic Finance comparison, SC01 third-bank availability or explicit lead creation/continuation in the tested local Chromium/WebKit environment.** Firefox launch remains blocked by the local browser environment. Named physical devices, live provider integration, load/release certification and a fresh whole-application backup/restore run are not claimed as tested by this Finance repair.

Screen 3 is handed over. No further Documents or Review redesign, new role screen, live integration or other screen-repair package is included. Existing downstream functionality was exercised only to verify the Finance handoff.
