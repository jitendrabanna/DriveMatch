# Section 7 — Documents, fixture extraction and review

Verified 2026-10-22T13:05:43.092Z in D:\DriveMatch, http://localhost:7180, DEMO / LOCAL_SIMULATOR. This extends the current salesperson application; it does not restore the retired runtime or enable external financial services.

## Changes delivered

- Exact uploaded bytes remain private. Reservation retries now verify filename/MIME as well as type/hash/size. Concurrent finalization resolves one document per purchase/type; each reservation creates at most one immutable version. S09 can retry a lost response using the same reservation without another version. Retry files/keys stay only in the open screen's memory; navigation/logout clear them.
- Actual ClamAV scans the exact original before content parsing, preview or extraction. Engine/signature/time/hash/verdict are retained; failed validation keeps scanner provenance. Allowed MIME/magic/size/page/pixel limits and parser timeout remain. A safe raster preview is generated only after checks; incomplete temporary preview files are removed. No fixture can bypass scanning.
- Generated booking/token/application PDFs visibly identify the fictional customer, vehicle, quote version/total and actual DM reference. The fixture stores actor, quote, version, SHA and expected fields. Generation creates neither an upload, review nor permission. Rendered sample visually inspected: test-results/section7-sample-preview.png.
- New extraction runs record input SHA and exact fixture ID/version. A known filename with different bytes remains unknown/manual. Unknown machine text is NULL in storage; confidence/regions remain NULL, and manual page is NULL. Original extraction is immutable and human corrections remain separate.
- S10 exposes reviewer/time/reason history and extraction provenance. Known wrong-purchase/type/quote/reference/customer/amount cannot be corrected into approval. A valid calendar date and meaningful reason are required. Replacement preserves original bytes and supersedes readiness/permissions. A regenerated checklist requires a current confirmation; changed-quote specimens must be regenerated/uploaded/reviewed. Name alone never creates/merges a customer or purchase.
- Separate immutable recipient policies are seeded in document-recipients-v2.json and frozen into permission scope. Explicit leaf fields prevent newly added private fields from leaking through object copies. CRM receives BOOKING/TOKEN and permitted basic/vehicle/loan/selected-bank data. BANK receives APPLICATION and permitted customer/dealer/vehicle/loan/terms/aggregate financial summary. Worker delivery rechecks exact review/match/file identity and frozen policy projection. Existing v1 snapshots/receipts are retained unchanged; completed destination acceptance is reconciled before any new send.
- Camera tracks stop at capture, cancel, navigation and logout. A late encoding callback after cancellation cannot initiate upload. File-picker fallback and secure-context/permission explanation remain. Page-one raster previews explicitly instruct review of remaining PDF pages through the safe original download.

## Evidence

| Executable group | Passed |
|---|---:|
| Validated seed | 3 |
| Decimal unit | 4 |
| Fresh database / seed | 5 |
| Handoff / finance | 7 |
| Documents / recipients | 9 |
| Persisted API | 15 |
| Snapshot access | 1 |
| Screen API | 4 |
| Structure | 4 |
| Security / scanner | 9 |
| Lifecycle / worker recovery | 3 |
| Other acceptance | 8 |
| Scenario / draft | 4 |
| Chromium / WebKit browser | 15 |
| Total | 91 |

All 15 pipeline command stages exited 0. Browser result: 15 passed, 1 intentionally skipped, no failures/flaky tests. Full persisted Chromium/WebKit journeys passed at 390×844, 768×1024, 1024×768, 1440×900 and 1920×1080. Both engines passed lost-finalize-response recovery. Chromium additionally exercised synthetic canvas media tracks; the corresponding WebKit lifecycle test is explicitly skipped, not accepted as physical-camera evidence.

| New test | Result |
|---|---|
| S7-01 | PASS — Generated samples bind actual customer, vehicle, quote and reference; no review bypass |
| S7-02 | PASS — Interrupted/repeated/concurrent finalize makes one version per reservation in one document |
| S7-03 | PASS — Exact-hash OCR provenance, scan signatures and immutable originals/reviews |
| S7-04 | PASS — Unknown hash with a fixture filename requires manual transcription; corrections remain separate |
| S7-05 | PASS — Wrong document type or second purchase cannot override known critical source mismatch |
| S7-06 | PASS — Replacement preserves earlier bytes and invalidates exact-version review and sharing permission |
| S7-07 | PASS — Separate recipient grants; exact field/document projections include dealer only where allowed |
| S7-09 | PASS — Regenerated checklist and changed quotation cannot silently reuse old confirmation |
| S7-08 | PASS — Changed stored hash fails access and preflight; originals restored after isolated corruption check |

Actual ClamAV benign/EICAR, stale definitions, outage, false MIME, malformed/oversized/too-many-page input and quarantine tests passed in the full regression. Current negative tests also cover cross-tenant downloads, role/session/CSRF denial, original corruption, invalid date, immutable evidence, current sharing and worker crash/ambiguous acceptance recovery.

Commands: docker compose build api web; forward bootstrap using dist/bootstrap.js; docker compose up -d --no-deps api worker web; .\scripts\test-phase1.ps1; node tests/recovery.mjs; node scripts/candidate-manifest.mjs. Pipeline command timestamps/exits are in test-results/command-results.json. The forward-migration before/after inventory preserved 21 existing table projections, the reference sequence and all 2,095 private objects; the quote_id/expected_vehicle keys were excluded from the row projections so additive fixture columns did not create false mismatches; original object byte hashes were compared without exclusions. No existing originals or business rows were rewritten.

Fresh normal restart and encrypted isolated PostgreSQL/object restore passed. The restore checked 1757 distinct original/fixture/snapshot/payload/upload objects and 610 previews, with wrong-key rejection, unchanged references/mappings/receipts/withdrawals and no replay. Restored workers remained off with network disabled. This is same-host recovery evidence, not off-device/PITR acceptance.

## Candidate and files

- Source SHA-256: 1a5f5ee2a5c80795181c2d451797ea0f4a75e4b8cc385506d00ecac554e4d671
- API/worker image: sha256:85152a0cc06ba23c986864a4cd5ecb11a55c37e71796c32628dc19d54dd92bdb
- Web image: sha256:7ecc8cf7efa57a94fe2b09680ce50cacca71a03eba73a60a80493e65af28c66d
- API/worker/web runtime source hashes match the checkout. Git HEAD 79f9780bb2c432376c785bc70672eba86afe3b29 does not identify the entire untracked application; use the manifest hashes.
- New migration: 006_document_provenance_and_recipients.sql. Applied migrations 001–005 and the original PHASE1/v1 seed were preserved. Current schema: 71 public tables including the ledger; counts do not indicate completion.
- Changed runtime files: api/src/bootstrap.ts, recipient-policy.ts, modules/application/service.ts, modules/document/service.ts, modules/outbound/service.ts; web/app/camera.tsx and workspace.tsx; new migration and recipient seed. No dependency or service-count change.
- New tests: tests/documents.mjs and tests/browser/documents.spec.ts. Seed-upgrade counts and pipeline were extended for actual new schema/policy behavior.
- Evidence index and hashes: test-results/document-handover-summary.json. Dated screens: test-results/screenshots/screens-20261022/. Upload recovery screenshots: test-results/screenshots/document-retry-*.png.
- Previous evidence: test-results/before-documents-20261022/. Intermediate browser tests exposed test sequencing defects (navigation before login and inspecting before the deliberately lost response completed); fixes wait on observable state, retaining assertions. Their outputs are in section7-browser-login-race/ and section7-browser-receipt-wait/. The interrupted intermediate regression is in section7-before-checklist-fix/; it is not substituted for the final pass.

## Limits and presenter restart point

Use Documents → Get demo sample documents → download → upload each matching file → wait for safety → Review exact version → separate sharing choices → explicit Submit. SC01 supplies the complete path. Existing credentials and work remain intact.

Firefox remains BLOCKED; physical Android/iPad capture is NOT_RUN. File selection and automated synthetic media checks are not hardware-scanner or physical-device certification. Real OCR accuracy, live bank/CRM delivery, independent security acceptance and production/private-cloud storage acceptance are not claimed. OCR in this phase deliberately means hash-bound fixture extraction or manual transcription. Review previews show page 1; original download supports inspection of additional pages. No deployment or other module was started.
