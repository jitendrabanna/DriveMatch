# Screen 5 — one final submission action, 11 November 2026

Review now has a **Final submission** section with one primary button: **Submit to Dealer CRM**. The short helper names the dealer CRM and selected bank; it does not instruct the presenter to approve recipients or click through delivery steps. The existing application-wide synthetic-demo badge and no-loan-approval wording remain.

The button uses the existing final-submission operation. It waits for the server's saved snapshot/reference before opening the result. The backend still validates current evidence and creates one immutable snapshot with two independent local destinations. There is no new confirmation, bank-submit button, customer-approval event or client-only success status.

The button is disabled for incomplete/failed/expired checks, locked purchases, offline state and submission in progress. Background refresh now marks evidence as checking immediately, so an earlier ready result cannot enable submission while a new check is pending. Current blockers remain linked in **Submission checks**; **Recheck current evidence** is optional and secondary.

## Scope

- `web/app/workspace.tsx`: the Review section heading/helper and one line marking pending evidence reads. The final-submit handler, other screen markup, backend validation and worker code are unchanged.
- `tests/browser/review-gates.spec.ts`: the existing failure/recovery case now also holds a preflight response pending and verifies that submission and green readiness are unavailable during the wait.
- This report and current presenter/status/test/traceability notes.

No migration, seed, dependency, credential or provider change. Saved data is preserved. The existing five-service DriveMatch project was rebuilt at **http://localhost:7180**.

## Presenter action

Refresh the browser and open the saved purchase's Review step. Resolve any listed checks. When they pass, use **Final submission → Submit to Dealer CRM** once. Both local destination results appear through the existing workflow.

## Evidence

Evidence directory: `test-results/review-final-action-20261111/`. The initial heading-only run is retained separately from final-candidate evidence; it is not counted again. No live-provider or physical-device acceptance is implied.


| Verification | Result | Evidence |
|---|---|---|
| `npm run typecheck` | PASS, exit 0 | `typecheck.log` |
| `./Start-DriveMatch.ps1 -Build -NoBrowser` | PASS, exit 0 | `build-final.log` |
| Existing focused Chromium/WebKit browser checks | 12 PASS, 0 FAIL, exit 0 | `browser-final/results.json`, `browser-final.log` |
| Exact installed-source match | PASS, exit 0 | `candidate-manifest.json`, `manifest.log` |
| Only permitted source changes | PASS | `preservation.json`, `review-changes.diff` |

Browser command (with evidence-specific `DM_TEST_EVIDENCE_DIR` and `PLAYWRIGHT_JSON_OUTPUT_NAME`):

```powershell
npx playwright test tests/browser/review-step.spec.ts tests/browser/review-gates.spec.ts --grep '390x844|768x1024|1440x900|REVIEW-UI-02|REVIEW-UI-03|RG-UI-02' --project=chromium --project=webkit
```

Coverage: pending preflight disables the button and green readiness; failed check/recovery; linked missing-document blockers; one real submit request despite double clicks; submission stays on Review until the server receipt; failure/retry; one persisted snapshot and two independently recorded local deliveries; refresh preserves the same saved snapshot. Ready-state layout, focus and horizontal fit were checked at 390×844, 768×1024 and 1440×900. Actual narrow and desktop screenshots were visually inspected under `browser-final/screenshots/`.

No additional unit/full API suites, Firefox, physical-device or live-provider acceptance was run for this narrow change. Earlier runs remain historical. No remaining blocker was observed for the final action.

Final source fingerprint: `7e844de7191154d064e046be631105d54aa45b84275113e3bd22aeec3b4b9889`. The manifest records image IDs and migration checksums.
