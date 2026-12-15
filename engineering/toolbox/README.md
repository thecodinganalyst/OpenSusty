# Toolbox register
| Capability | Candidate tool | Status |
|---|---|---|
| Version control and PR | Git/GitHub | direct GitHub connector verified; local CLI not required |
| Build and dependency management | Maven and npm in GitHub Actions | available |
| Unit/integration/browser testing | stack-specific | pending |
| Database migrations | stack-specific | pending |
| Security and secret scanning | CI-compatible tools | pending |
| Infrastructure and deployment | ADR-selected | pending |
| Coding agents | direct GitHub implementation | available |
For each adopted tool record version, purpose, install/run commands, inputs/outputs, permissions, failure handling and verification date. Use only available authorized tools; never fabricate execution. Destructive commands and production changes require explicit approval. Keep secrets out of examples.

## Command contracts (verify applicability against current CI)
| Working directory | Command | Purpose |
|---|---|---|
| backend | `./mvnw clean verify` | build and integration gates |
| backend | `./mvnw test` | unit tests |
| frontend | `npm ci` | locked dependencies |
| frontend | `npm run dev` | local development |
| frontend | `npm run lint` | lint |
| frontend | `npm run typecheck` | types |
| frontend | `npm run test` | noninteractive tests |
| frontend | `npm run build` | production bundle |
| frontend | `npm run test:e2e` | Playwright |
| infra/terraform | `terraform fmt -check -recursive` | formatting |
| infra/terraform | `terraform validate` | configuration |
| infra/terraform | `terraform plan` | authorized read-only plan |
Verify exact versions and scripts during scaffolding; Maven Windows wrapper equivalent supported. Docker/Testcontainers required for DB integration. Terraform initialization and cloud credentials require authorized environment; never apply implicitly.

## Direct GitHub implementation
Approved direct implementation tools may read files and refs, create focused branches, commit scoped changes, open or update PRs, inspect exact-head CI and merge under the direct development operating model. Verify effective permissions and branch and PR ownership before use; stop on denied operations. Do not claim unexecuted checks or bypass merge protections.
