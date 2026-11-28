# Functional boundaries preserved — section 8

27 November 2026 · `D:\DriveMatch` · http://localhost:7180/dashboard

This run verified the dashboard repair's scope and existing core behavior. No runtime code, database records, migrations, seed data, dependencies or business permissions were changed. Only this report, status/test entries and dated evidence were added. No new customer, purchase, reference, document or outbound submission was created by these checks.

## Source preservation evidence

Comparison against the repository's pre-dashboard Git HEAD `73e44092ac0d7e549800f3c3dd38132fd2e4d172`, normalizing line endings:

- **130 protected tracked files match:** backend services (including identity/branch authorization, customer, catalogue, eligibility, documents and outbound delivery), shared domain code, migrations, seeds, deployment/startup scripts, Compose/Docker/dependency files, and existing workflow components/styles.
- **17 shared Workspace bindings match**, including vehicle save-and-continue, finance save, uploads, final submission, branch switching, session entry, edit lock, allowed status list, KPI navigation/filter reset and review readiness.
- The complete existing JSX section from New Application through Customer, Vehicle, Finance, Documents, Review and delivery/history matches. Shell changes wrap this content rather than replacing its controls or handlers.
- The KPI count expression matches. The dashboard change formats counts and changes their presentation; it does not change their definitions or use screenshot values.
- Shared Workspace differences remain the previously documented shell/route-theme wiring and list-only loading/error/stale-response handling. The latest keyboard fix remains scoped to dashboard table focus.

[File hashes, binding hashes and comparison results](../test-results/dashboard-boundaries-20261127/scope-verification.json). Source equality is evidence of preserved code, not a substitute for an end-to-end behavior test.

## Regression checks executed in this run

| Check | Actual result |
|---|---|
| Existing calculation, identifier normalization/matching, vehicle-options, finance input/currentness, Review authorization/readiness and delivery-status unit tests | **26 PASS**, 0 fail/skipped, exit 0 |
| ARCH01–04: domain dependencies, five-service/pinned-stack architecture, browser/backend separation, actual local OpenAPI contract | **4 PASS**, exit 0 |
| Protected files/shared handlers/workflow UI/KPI expression comparison | **PASS**, exit 0 |
| `git diff --check` | **PASS**, exit 0 |

The unit assertions cover exact decimal calculations (including the independent golden fixture and third-bank schedule), invalid/incomplete inputs, matching customer/quote/profile contexts, stale/expired evidence, recipient-specific local-demo authorization, and pending/failed/receipt-confirmed delivery distinctions. No real customer approval or external delivery is inferred from these tests.

[Unit log](../test-results/dashboard-boundaries-20261127/unit.log) · [Architecture results](../test-results/dashboard-boundaries-20261127/structure-results.json) · [Scope log](../test-results/dashboard-boundaries-20261127/scope.log).

```powershell
npx tsx --test tests/unit.test.ts tests/customer-identifier.test.ts tests/customer-lookup-match.test.ts tests/vehicle-options.test.ts tests/finance-inputs.test.ts tests/review-authorization.test.ts tests/review-readiness.test.ts tests/delivery-status.test.ts
npm run test:structure
node test-results/dashboard-boundaries-20261127/check-scope.cjs
git diff --check
```

## Existing evidence and limits

Current web build remains **`DqiPdKe2VDHiszQV3fF4m`**. Section 7's 28 distinct passing Chromium/WebKit cases on this same product candidate remain applicable: they cover dynamic branch-scoped KPI data, signed-out/cross-tenant denial, Resume/View, saved-record navigation, customer lookup, responsive controls and route themes. They were **not rerun or counted as new passes** for this section. [Section 7 run history and evidence](DASHBOARD_RESPONSIVE_20261127.md).

Historical Review acceptance documents retain evidence for final Submit to Dealer CRM, immutable snapshots, exact-version documents, two independent local destinations and recipient restrictions. No new submission, document mutation, worker retry, backup/restore or complete end-to-end delivery test was performed in this preservation-only run. Their underlying backend and workflow handlers remain unchanged; this report does not claim fresh execution of those historical tests.

No rebuild/restart/migration/seed command is needed. No dedicated lint command is configured. Physical-device and live-provider acceptance remain outside this visual task. No database reset, destructive operation or new schema was introduced.
