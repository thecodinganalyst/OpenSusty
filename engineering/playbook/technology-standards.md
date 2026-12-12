# Technology standards
Draft v0.2; accepted ADR directions govern, candidate libraries require validation. Java 21, latest stable compatible Spring Boot/Modulith BOM, Maven wrapper; React TypeScript/Vite/Refine/Ant Design, npm lockfile; PostgreSQL/Flyway; Terraform. Pin versions, verify compatibility before scaffolding.
## Backend
Package by bounded context (identity, organisation, reporting, knowledge, collection, accounting, governance, disclosure, improvement); public application contracts at module boundary, internal domain/application/persistence/web packages as needed. Constructor injection, explicit transaction boundaries, DTO validation, typed domain errors. BigDecimal quantities with unit and rounding policy; immutable revision references. No cross-module repositories. Verify module graph.
## Database
snake_case names, explicit PK/FK/check/unique constraints, tenant-scoped composite references, indexed tenant access paths, UTC instants and explicit reporting dates. Versioned forward migrations, no production schema auto-update. Separate migration/runtime roles; private schema and restricted grants; RLS design pending spike. Test PostgreSQL fresh and upgrade paths.
## API
/api/v1 resource nouns, explicit POST commands for submit/approve/release, OpenAPI contracts, bounded pagination, RFC 9457 errors, expected revision and idempotency where appropriate. Server-side membership and resource authorization on all paths. Never expose persistence entities or secrets.
## Frontend
Feature-oriented folders, typed API adapter, shared components and theme tokens; strict TypeScript, accessible labels and keyboard interaction, loading/empty/error states, responsive layout. Refine resources for CRUD; guided workflows for nonexpert reporters. No direct database access or frontend-only authorization.
## UI/UX
Proposed restrained teal/green accent, neutral surfaces, semantic status colors with text, consistent typography and spacing; validate contrast and keyboard navigation. Explain reporting terms, show units, source and period, distinguish missing/estimated/zero, show progress and save/resume. No invented compliance claims. Prototype before final branding.
## Operations
Structured logs with correlation IDs, no evidence contents or tokens; audit separate. Git focused branches, descriptive commits and PR with feature/scenario IDs, test evidence and limitations. Terraform plan before apply; WIF, least privilege, no secrets in state where avoidable; follow FinOps USD 20 ceiling and USD 10 evaluation threshold. No cloud apply without approval.

## Dependency management
Before adding or upgrading dependencies inspect published peer requirements, runtime compatibility and maintenance/security status. Verify the entire dependency graph with normal resolver; never bypass peer checks with --force or --legacy-peer-deps. Commit generated lockfiles and Maven wrapper (including executable mode), use npm ci and committed wrapper in CI. Remove unused adapters until a compatible version is needed. Record dependency changes and verification evidence. Lesson: PR 19, Refine Core 5 and adapter 6 conflict.

CI and container builds prefer official version-pinned toolchain images; Maven 3.9.11 with Temurin 21 is shared by CI and Docker build stages. Local development retains Maven Wrapper. Cache dependencies, not credentials; verify image digest before release. Runtime image excludes build tools.

CI packages the verified backend JAR once and passes it through a same-run artifact to the runtime-only Dockerfile. No Maven dependency resolution in the CI container packaging job. Standalone Dockerfile remains available for local builds. Never publish PR artifacts as production releases.
