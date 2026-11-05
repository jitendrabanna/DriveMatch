# Section 12 — persisted demonstration

Executed 23 October 2026, run `6a66ef9b-42b0-4483-9e64-f4634567a840`, PHASE1/v1, local synthetic mode. Sign in with the existing named demo staff account; access details remain in private `.local/DEMO_ACCESS.txt`. These links use the single canonical application.

| Scenario | Saved reference / open lead | Observed local result |
|---|---|---|
| SC01 | [DM-2026-000592](http://localhost:7180/applications/74837e90-c80f-454f-9af6-bad8cdbd16a9?step=5) | Both destinations sent; refresh, new staff session and reopen preserve the frozen summary and original file hashes. |
| SC05 | [DM-2026-000593](http://localhost:7180/applications/b570bcd1-78fb-4c16-9369-19c7a76d98bb?step=5) | CRM failed twice then succeeded on attempt 3. Its explicit retry retained the schedule; bank stayed successful with one attempt and the same receipt. |
| SC05B | [DM-2026-000594](http://localhost:7180/applications/a9cc00a3-d80e-4c58-877f-509891acfdc4?step=5) | Bank failed twice then succeeded on attempt 3. CRM stayed successful with one attempt and the same receipt. |

After the final normal restart, backup and isolated restore check, the API reopened these exact three purchases and downloaded each original to compare its SHA-256. References, quote IDs, frozen snapshot digests, document versions/hashes, destination IDs, states, attempts and receipts matched their before-restart records. Restored test workers never ran. The working database was not replaced.

Commands: `node node_modules/tsx/dist/cli.mjs tests/scenario-demonstration.ts`; final `node tests/recovery.mjs` invokes the same demonstration script with `verify`. They are included in `scripts/test-phase1.ps1`. New runs create separate fictional purchases rather than replacing these examples. The backing JSON and per-result commands/times are linked from [the test register](TEST_REGISTER_20261023.md), records R118–R122 and R151–R153.

SC01 also passed full browser journeys at 390×844, 768×1024, 1024×768, 1440×900 and 1920×1080 in Chromium/WebKit. Screenshots come from the current application. Provider outcomes are persisted simulations; these results do not establish real CRM/bank acceptance. T31 remains NOT_RUN; no physical device was used. Performance targets remain unmeasured.
