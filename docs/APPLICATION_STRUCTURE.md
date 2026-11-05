# Phase 1 application structure

Reviewed 22 October 2026 against section 3 of the implementation instruction. This is the existing salesperson demonstration, with its domain code separated into explicit modules. No database migration, new business module, extra service or live-provider activation is part of this change.

## Runtime

| Compose service | Responsibility |
|---|---|
| web | Next.js/React/TypeScript/Tailwind; same-origin `/api/*` proxy; only published entry is `http://localhost:7180` |
| api | NestJS REST/OpenAPI, authentication, authorization and persisted business transactions |
| worker | Separate Node process importing the same Document and Outbound implementations as the API |
| postgres | PostgreSQL 18-family persistent relational store, Kysely transactions and controlled SQL migrations |
| scanner | Actual ClamAV engine and persistent signature updates |

All five remain under Compose project `drivematch`. The application uses private persistent document storage. There are no separate bank, CRM, OTP or OCR service projects and no added broker or orchestration cluster.

```mermaid
flowchart LR
  Browser --> Web[web: responsive UI]
  Web -->|same-origin /api/v1| API[api: NestJS]
  API --> Domains[Nine domain modules]
  Domains --> DB[(PostgreSQL)]
  Domains --> Files[(Private files)]
  Worker[worker] --> Shared[Shared Document and Outbound code]
  Shared --> DB
  Shared --> Files
  Shared --> Scanner[scanner: ClamAV]
  Shared --> Simulator[Local simulation adapters]
  Simulator --> DB
```

## Domain ownership

`api/src/app.module.ts` registers the nine Nest feature modules. HTTP controllers receive their domain service through Nest's named provider injection. Services are ordinary TypeScript functions, so the worker and maintenance commands can reuse them without starting a second HTTP server. Cross-domain calls remain explicit function imports inside the same process; these are not independently deployable services.

| Domain folder under `api/src/modules` | Owned behavior |
|---|---|
| identity | Named local login, session authentication, current assignments and role permission checks |
| customer | Customer role-play consent/contact verification, separate profile retrieval, aggregate profile versions and declared corrections |
| catalogue | Branch catalogue and frozen vehicle quotation components |
| eligibility | Server-side decimal calculations, eligibility evaluation, costs and all participating outcomes |
| application | Draft creation, purchase identity, selection/reference/checklist, scoped search/details and workflow coordination |
| document | Private upload bytes, scan/provenance, sample documents, previews, version review and exact purchase matching |
| outbound | Preflight, separate sharing, immutable submission/outbox, destination jobs, attempts and reconciliation |
| simulation | Demo-only environment/dataset boundary, database-backed profile scenario, current demo code and local intake/receipt adapter |
| audit | Redacted, actor-bound audit writes in the caller's database transaction |

`shared/platform.ts` supplies persistence, private storage and cryptography. `shared/purchase-transaction.ts` enforces current staff permission, tenant/branch purchase access, edit/version checks, permitted simulation and profile permission before calling a customer/quote/evaluation/selection handler. This preserves one transaction across the original workflow action. Outbound and document services retain their own scoped transaction and authorization checks.

The old `core.ts`, `journey.ts`, `identity.ts`, `finance.ts`, `documents.ts`, `outbound.ts` and `search.ts` entry points are compatibility exports for existing tests and maintenance commands. Their business implementations now live in the domain folders. No duplicate implementation is maintained in those exports.

## API and provider boundary

The browser calls DriveMatch's `/api/v1` endpoints. Controllers authenticate requests, services read/write PostgreSQL, and only then do authorized domain operations invoke local simulation adapters. A simulator is not a replacement for DriveMatch's REST API or persistence.

The pre-change OpenAPI method/path inventory is recorded in `tests/contracts/phase1-routes.json`. `npm run test:structure` checks that all 45 combinations remain available and that the API is grouped by its owning domains. The generic workflow action endpoint remains for UI compatibility; explicit quote/evaluation/selection routes remain available.

OpenAPI is available at `/api/docs` and `/api/docs-json`. This change organizes routes and ownership; full generated request DTO schemas remain a separately documented incomplete item. `API_CONTRACT.md` continues to describe workflow request bodies. No bank/provider contract is implied by these internal API routes.

## Dependency verification and reproducibility

No package upgrade was needed. Every one of the 27 directly pinned dependencies/dev dependencies was checked using its exact published npm metadata; each published integrity value matched `package-lock.json`. `npm ls --all --omit=optional --json` exited 0. `scripts/verify-dependencies.ps1` repeats those checks without installing or upgrading packages.

| Component | Pinned version / review basis |
|---|---|
| Next.js / React | 16.4.2 / 19.3.1; the Next.js peer range accepts React 19. [Next.js installation](https://nextjs.org/docs/app/getting-started/installation), [React versions](https://react.dev/versions) |
| NestJS / Swagger | 12.2.0 / 12.0.2; ESM application and aligned Nest 12 packages. [Nest migration guide](https://docs.nestjs.com/migration-guide), [feature modules](https://docs.nestjs.com/modules) |
| TypeScript / Tailwind | 6.0.3 / 4.3.3; existing strict configuration and PostCSS setup. [Tailwind with Next.js](https://tailwindcss.com/docs/installation/framework-guides/nextjs) |
| Kysely / pg | 0.29.7 / 8.23.1; PostgreSQL dialect. [Kysely prerequisites](https://kysely.dev/docs/getting-started) |
| decimal.js | 10.6.0; server-side precision and explicit rounding. [Decimal API](https://mikemcl.github.io/decimal.js/) |
| PostgreSQL | Deployed 18.6, pinned by image digest. PostgreSQL lists 18 as supported. [Versioning policy](https://www.postgresql.org/support/versioning/) |
| Node.js | Container reports 24.22.1 under the existing Node 24-family digest; host tools use 24.18.0. Node 24 release support reviewed. [Node release policy](https://nodejs.org/en/about/previous-releases) |
| ClamAV | Existing 1.5.4 digest; regular-release support policy reviewed separately from signature freshness. [ClamAV support policy](https://docs.clamav.net/faq/faq-eol.html) |

Exact npm release metadata and peer ranges are in `test-results/structure-dependency-verification.json`; the installed tree is in `structure-dependency-tree.json`. Docker base/service images remain SHA-256 pinned, and builds use `npm ci --ignore-scripts`. A published version, compatible dependency tree and passing local tests do not establish production security acceptance or indefinite vendor support.

The workspace did not have a Git repository. Local dependency-baseline commit `79f9780` contains only `package.json`, `package-lock.json` and `.gitignore`, as requested for the dependency lock. No remote was configured or pushed. Other application files remain outside that commit; the candidate manifest's complete source hashes and running-container comparison identify the actual software under test. Private settings, credentials, objects and test records are excluded from Git.

## Validation

ARCH01–ARCH04 check source dependency cycles, nine registered domains, five services, exact pins, browser/server separation and live route compatibility. These checks and all existing persisted API, scanner, negative permission, document correction, retry/reconciliation, browser and isolated recovery regressions passed after rebuilding. Actual results and candidate identity are recorded in `STRUCTURE_VALIDATION_20261022.md`: 50 executable groups, with Firefox and physical-device acceptance kept separate. Earlier evidence is preserved under `test-results/before-structure-20261022/`.
