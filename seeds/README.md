# Phase 1 seed contract

## Customer lookup additions — 5 November 2026

`customer-lookup-v1.json` supplies three fictional lookup strings for each of the eleven original profiles. `customer-lookup-v2.json` adds four different profiles (Neha, Omar, Priya, Ravi) with three identifiers each. The normal startup validates and installs both packs atomically under the existing bootstrap lock. Total: 15 profiles and 45 identifier rows per authorized demo workspace; primary and boundary tenants have independent records.

The v2 importer validates allowed fields, dates, exact decimal strings, score bounds, synthetic identifier formats and collisions before database connection. Each new profile has its own persisted version and normal simulator behavior. Its checksum ledger makes reapplication a no-op; edited installed files fail closed. There is no UPDATE/DELETE of existing source or business rows, no applied-migration change, no key regeneration, and no date extension. Runtime writes to these masters remain denied. Existing financial corrections and source versions stay intact. The original PHASE1/v1 and CUSTOMER_LOOKUP/v1 files are unchanged.

Names and financial summaries come from PostgreSQL; no UI profile constants or scenario picker are needed. Unknown values remain NULL. These fixtures do not represent official identity, income or credit verification. Normal lookup saves nothing; Continue saves the application. [Presenter identifiers and values](../docs/DEMO_CUSTOMER_LOOKUP.md) · [Verification](../docs/PRESENTER_SEED_RESULTS_20261105.md).

## Original source pack

`phase1-v1.json` is the reviewed, fictional PHASE1/v1 source: 109 relational master rows per demo tenant. It contains no users' passwords, encryption keys, customer work, documents or real identifiers. Stable row keys preserve the existing installation's IDs. `@id:` references resolve only inside the tenant being installed. The server's strict `seed-schema.ts` table/column allowlist rejects arbitrary tables, columns, URLs and executable configuration.

Validate before import:

```powershell
npx tsx api/src/validate-seed.ts
npx tsx --test tests/seed-validation.test.ts
```

Ordinary `Start-DriveMatch.ps1` runs the validated bootstrap. Do not edit an already installed v1 file: its SHA-256 is recorded in `seed_installations`; a changed checksum fails closed. Publishing a new master version requires a reviewed seed/schema change and forward migration/activation plan. This phase deliberately has no configuration management screen or general-purpose import endpoint. It does not auto-upgrade saved quotations or applications to a later master.

Dates are bounded offsets from the recorded installation anchor. A fresh installation uses its installation time; adoption of the pre-ledger installation uses its original dataset creation time and preserves every existing row's actual dates. Negative offsets support intentional expired fixtures. A matching seed receipt makes reapplication a no-op; it never extends notices, prices or offers, reopens a revoked account, resets references, changes keys or replaces a successful submission. Do not rotate expired fixture dates by restarting: a later reviewed dataset is needed.

Scenario profiles are immutable sources. The first retrieved customer profile is copied from that customer's source profile. Later declared corrections create separate versions and audit events. A purchase's chosen scenario controls simulated outcomes, so choosing another scenario for an existing customer does not silently replace that customer's source income. Unknown amounts are `null`, not zero. Two purchases have separate applications and transaction references.

`simulation_datasets` versions the set; profiles and simulated offers have explicit version fields; branch `simulation_settings` has version uniqueness and one active row. Dataset/setting content is protected against in-place changes; enabled/active remains an explicit operating switch. `simulation_scenario_behaviors` records missing-fee and local transport outcomes per profile/version. New evaluation rows and simulator receipts reference that exact behavior. Historical results/receipts retain unknown provenance (`NULL`) instead of receiving invented retrospective metadata.

| Scenario | Profile / purpose | Expected demonstration outcome |
|---|---|---|
| SC01 | Asha Demo / complete path | Two selectable, fully disclosed Demo Bank A/B offers; C remains visible as unavailable. Both local destinations accept. |
| SC02 | Bela Demo / verification failure | Challenge verification deliberately fails; profile retrieval is blocked. Resend/attempt controls remain applicable. |
| SC03 | Chitra Demo / no eligible offer | A/B ineligible; C unavailable; no bank selection. |
| SC04 | Dev Demo / missing evidence | Normal profile and comparison; leave a required document absent to observe preflight blocking. This scenario does not invent an uploaded document. |
| SC05 | Esha Demo / CRM recovery | First two CRM transport attempts fail; bank acceptance remains untouched; third CRM attempt succeeds. |
| SC05B | Farah Demo / inverse recovery | First two bank transport attempts fail; CRM acceptance remains untouched. |
| SC06 | Gita Demo / ambiguous receipt | Bank accepts but its first acknowledgment times out. Receipt lookup resolves acceptance without a second creation. |
| SC07 | Hari Demo / repeat purchase | Select an existing customer and save another application. Each purchase has its own quote, permissions, documents and DM reference. |
| SC08 | Isha Demo / changed inputs | Edit the declared profile or quote after comparison. The comparison/selection/sharing becomes stale; source fixtures remain unchanged. |
| SC09 | Jai Demo / authorization boundary | Primary and boundary tenants cannot read each other's purchase or document; inactive/unassigned branches cannot create work. |
| SC10 | Kiran Demo / illustrated missing fee | Bank B's fee and total cash outflow remain unknown and unselectable. Bank A stays complete. |

All normal profiles begin with fictional monthly net income INR 80,000, additional income explicitly 0, existing EMI INR 10,000, other obligations INR 2,000 and illustrative score 760. These are supplied scenario values, not inferred unknowns. Cars, prices, lenders, identity outcomes and credit information are synthetic/indicative. There are no real phone/Aadhaar/PAN fields in the import contract and no live-provider fallback.

Bank expiry can be exercised in an isolated fixture using negative `daysFromInstallation` values. The automated database test installs one such expired source and verifies that reapplication preserves it. It does not expire the working presenter's sources.

## Document recipient policy v2

`document-recipients-v2.json` is a separate validated seed. Its `DOCUMENT_RECIPIENTS/2` install receipt is idempotent and checksum-bound; it does not modify `phase1-v1.json` or renew existing dates. Two immutable tenant-scoped policy rows allow explicit leaf fields, never arbitrary object copies or executable transforms. CRM permits customer/contact, vehicle/quote, loan request/selected-bank fields and BOOKING/TOKEN documents. BANK adds dealer and aggregate financial summary and permits only APPLICATION documents. Neither policy permits raw identifiers, OTPs, secrets or raw financial reports. New sharing scopes include the policy IDs/version/hashes. Earlier v1 snapshots/payloads remain historical evidence.
# Additive vehicle cards — VEHICLE_CARDS/1

`vehicle-cards-v1.json` adds one fictional brand, dealer mapping, model, variant and price to each of the two existing demo tenants. Together with the unchanged City and Tourer records this supplies three vehicle cards. Cross has a server-calculated on-road total of INR 1,250,000.00. The source is explicitly synthetic.

Normal `Start-DriveMatch.ps1` bootstrap imports this pack atomically after validation. The first installation anchors its 365-day validity; subsequent starts are a checksum-verified no-op and do not extend dates. Existing customer work, quotations and original seed files are not changed. No new migration or reset is required. Validate with `npx tsx --test tests/vehicle-seed.test.ts`. Do not modify an installed seed version.

## FINANCE_OFFERS/v1

`finance-offers-v1.json` is a strict, checksum-recorded additive seed applied by normal bootstrap after migration 011. It adds two rows per demo tenant: one SC01-only available C scope and its simulation offer. Existing rates, fees, validity, generic unavailable fixtures and saved comparisons are not changed. Reapplication is a no-op after matching the installation checksum. Never edit an applied seed to refresh dates or rewrite saved offers.

## BANK_DISPLAY_NAMES/v1 — current demonstration labels

`bank-display-names-v1.json` maps the existing stable master records: DEMO-A → HDFC Bank, DEMO-B → ICICI Bank, DEMO-C → State Bank of India. This supersedes the earlier Finance-only aliases. These are demonstration names, not live offers or partnerships. The original PHASE1/v1 file stays unchanged.

Normal bootstrap validates the checksum, tenant DEMO environment, stable bank ID, code and previous/desired name before changing only `banks.name`. A custom/unexpected source name blocks installation instead of being overwritten. All three names are applied in the existing bootstrap transaction; one immutable seed installation receipt records the version/hash for each tenant. Reapplication does not rename again, refresh dates or rewrite history.

No new SQL migration is needed. `Start-DriveMatch.ps1 -Build -NoBrowser` builds the importer and applies it on this checkout. Existing bank IDs/foreign keys, rates, fees, eligibility results, selections, submissions, documents and completed deliveries stay intact. Current Finance and Review names come from the same bank master. Previously frozen snapshots/payloads retain the names recorded at submission; new snapshots use the updated names.
