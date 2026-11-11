# Customer lookup test sheet

Updated 5 November 2026. Use **http://localhost:7180** and your existing `riya` login. All identifiers and financial figures below are synthetic. Keep the leading zeros when entering a number.

[Final eight-point acceptance report and test results](CUSTOMER_HANDOFF_ACCEPTANCE_20261105.md).

## Try it

1. Click **New application**.
2. Enter any one mobile, Aadhaar or PAN value from the table and press **Enter**. No identifier-type or scenario selection is required.
3. Check the customer's name and **Financial Summary — Simulated** on the same screen.
4. To compare another customer, change the input and press Enter again. Searching saves no customer, purchase, lead or outbound request.
5. Click **Continue to Vehicle** when ready to save one purchase draft. Its final DM reference is created later, when you select a bank and create the lead.

To test a different person after saving, use **New application**. A saved purchase cannot silently change its customer. Return from Vehicle or refresh a saved purchase to restore that purchase's customer and profile.

## Usable identifiers

Every row's three values retrieve the same customer and associated financial profile in your authorized workspace. Aadhaar and PAN are masked in the displayed profile. These are fictional test strings, not usable real identity numbers.

| Customer | Mobile | Aadhaar | PAN |
|---|---|---|---|
| Asha | `0000000001` | `000000000001` | `DEMOA0001A` |
| Bela | `0000000002` | `000000000002` | `DEMOA0002A` |
| Chitra | `0000000003` | `000000000003` | `DEMOA0003A` |
| Dev | `0000000004` | `000000000004` | `DEMOA0004A` |
| Esha | `0000000005` | `000000000005` | `DEMOA0005A` |
| Farah | `0000000006` | `000000000006` | `DEMOA0006A` |
| Gita | `0000000007` | `000000000007` | `DEMOA0007A` |
| Hari | `0000000008` | `000000000008` | `DEMOA0008A` |
| Isha | `0000000009` | `000000000009` | `DEMOA0009A` |
| Jai | `0000000010` | `000000000010` | `DEMOA0010A` |
| Kiran | `0000000011` | `000000000011` | `DEMOA0011A` |
| Neha | `0000000012` | `000000000012` | `DEMOA0012A` |
| Omar | `0000000013` | `000000000013` | `DEMOA0013A` |
| Priya | `0000000014` | `000000000014` | `DEMOA0014A` |
| Ravi | `0000000015` | `000000000015` | `DEMOA0015A` |

## Profiles to compare

These are source fixture values in INR per month; an existing saved customer correction remains authoritative and is not overwritten by seeding or searching.

| Customer | Employment | Net income | Other income | Other obligations | Existing EMI | Illustrative score |
|---|---|---:|---:|---:|---:|---:|
| Asha | Salaried | 80,000 | 0 | 2,000 | 10,000 | 760 |
| Neha | Salaried | 1,20,000 | 5,000 | 4,000 | 15,000 | 805 |
| Omar | Self-employed | 65,000 | 10,000 | 3,000 | 12,000 | 725 |
| Priya | Salaried | 28,000 | 0 | 5,000 | 14,000 | 640 |
| Ravi | Self-employed | 95,000 | Not supplied | 2,500 | 0 | Not supplied |

The original Asha–Kiran scenario masters retain their original common financial figures. The four additional profiles make the differences visible without changing earlier fixtures or saved purchases. Missing email, address or employer details remain **Not supplied**. Ravi's zero EMI must display as zero; his missing other income and score must not become zero. These figures do not promise an offer or real lender approval.

## Quick checks

| Enter / action | Expected result |
|---|---|
| `0000000012`, then `000000000012`, then `demoa0012a` | Neha each time, same profile; PAN case normalizes. |
| `+91 (00000)-00013` | Omar; supported pasted formatting normalizes. |
| `0000000014` | Priya, lower income and higher commitments. |
| `0000000015` | Ravi, with missing values separate from zero. |
| `0000000099` | No customer record found; no default customer or draft. |
| `DEMO-MOB-012` | Invalid format; use one of the numeric/PAN values above. |
| Change the input after a successful lookup | Old result clears; Continue is unavailable until the next lookup succeeds. |
| Search several customers without Continue | No purchase is saved. |
| Continue once, then refresh/return from Vehicle | The same saved customer/profile and draft are restored. |

## Installation and preservation

Normal `Start-DriveMatch.ps1` applies the validated additive `CUSTOMER_LOOKUP/v2` seed once. No reset command is needed. Reapplication checks the stored checksum and leaves existing rows, dates, keys, documents, references and successful submissions intact. An edited already-installed seed fails validation/checksum checks; publish a new version instead.

The boundary test account receives its own isolated source records; matching sample strings do not give it access to Riya's purchases. No external Aadhaar, PAN, bureau, RBI, SMS or bank service is called.

[Execution evidence](PRESENTER_SEED_RESULTS_20261105.md) · [Full presenter journey](DEMO_GUIDE.md)
