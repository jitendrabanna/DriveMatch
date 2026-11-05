# Phase 1 seed contract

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
