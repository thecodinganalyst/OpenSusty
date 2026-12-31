# OpenSusty Codex Cloud development environment

This is development tooling only. It does not deploy OpenSusty, provision GCP/Supabase, change CI/merge policy or require production credentials.

## Configure the environment

In [Codex Cloud](https://chatgpt.com/codex), prepare a reusable environment:

| Setting | Value |
| --- | --- |
| Name | OpenSusty Dev |
| Repository | thecodinganalyst/OpenSusty |
| Source branch | main after this PR is merged; use the PR branch for pre-merge testing if the UI permits |
| Working directory | Repository root |
| Base/runtime | Linux (Ubuntu 24.04 if offered), Bash |
| Java | JDK 21, preferably the supplied runtime |
| Node | 22 LTS |
| Maven | Existing backend/mvnw, pinned to 3.9.11 |
| Install script | `bash engineering/codex/install.sh` |
| Start script | `bash engineering/codex/start.sh` |
| Environment variables/secrets | None required |
| Network | Permit dependency downloads during preparation; restrict task network to what is needed |

If the command editor is not at the repository root, first change to the connected repository. Do not paste a guessed absolute path. If Java 21 is absent the install script attempts Ubuntu's openjdk-21-jdk package with root or passwordless sudo; if another Java remains selected, configure JAVA_HOME/PATH so both Java and the wrapper use JDK 21. Select Node 22 before preparation; the script deliberately fails on other majors rather than mutating the platform runtime.

Allow Maven Central (repo.maven.apache.org), npm (registry.npmjs.org), OS package mirrors and Playwright's documented browser/CDN download endpoints as needed for preparation. GitHub access is via the connected repository. No general internet access or production service access is required during normal tasks with cached dependencies; enable narrow download access if a task changes dependencies. Use the environment's setup/test controls and publish once verified. A published snapshot may need rebuilding after dependency/runtime changes.

The install script uses the committed Maven Wrapper, both npm lockfiles and each project's own Playwright Chromium revision. It warms the Maven cache; this is not a guarantee every Maven plugin can run offline. It installs Playwright OS dependencies (requires package-manager access). It does not run app services or application tests. The start script checks the tools and exits; it does not keep servers running or compete with Playwright's managed web servers.

## Verify the prepared workspace

Run from the repository:

```bash
bash engineering/codex/start.sh
bash engineering/codex/verify.sh prototype
bash engineering/codex/verify.sh frontend
```

For backend tests, if local Docker and Compose are available:

```bash
bash engineering/codex/start.sh --postgres
bash engineering/codex/verify.sh backend
# Or verify all three projects:
bash engineering/codex/verify.sh all
```

The optional database uses the existing root compose.yaml (PostgreSQL 17, loopback port 5432), a separate Compose project named opensusty-codex and a fixed synthetic-only password. It uses the local Unix Docker socket, not a remote daemon, and never reads the repository .env for this service. If port 5432 is occupied, resolve the conflict yourself rather than stopping unrelated services. The backend verification sets only the local JDBC URL, username and synthetic password, ignoring inherited DATABASE_* credentials.

To stop the local database without deleting its volume:

```bash
POSTGRES_PASSWORD=synthetic-codex-only docker --host unix:///var/run/docker.sock compose --env-file /dev/null -p opensusty-codex -f compose.yaml down
```

If Docker is unavailable, explicitly report backend/database checks as not run and use the existing Foundation CI workflow. A frontend or prototype verification is not a full backend pass. An all/backend request without the local database fails with diagnostic guidance. No automatic fallback to a hosted database.

For interactive previews, start the relevant Vite application when needed:
```bash
(cd prototype && npm run dev -- --host 0.0.0.0)
# Or, in a separate task:
(cd frontend && npm run dev -- --host 0.0.0.0)
```
Stop previews before running E2E tests; Playwright starts its own servers.

## Relationship to CI and existing documentation

- [Local development guide](../../docs/local-development.md) remains the standard local workflow.
- [Foundation CI](../../.github/workflows/foundation.yml) uses Maven 3.9.11 / Temurin 21, PostgreSQL 17, Node 22 and frontend lint/typecheck/test/build/E2E.
- [Prototype CI](../../.github/workflows/prototype-pages.yml) uses Node 22 and the prototype lockfile, test/build/audit/E2E.
- verify.sh runs application-level build and test commands; existing CI remains authoritative for required checks, dependency audit, bounded Maven network retries, container/security smoke tests, infrastructure checks and Pages deployment.
- Follow [AGENTS.md](../../AGENTS.md), including the UX acceptance gate and no production secrets, paid services, deployments or provisioning without approval.

Initial cloud task: run the toolchain check, prototype and frontend verification; report actual versions and results, then test the optional local database and backend if available. Do not change application code or create cloud resources. If the cloud platform cannot install packages or start Docker, capture the actual error; do not report skipped checks as passing.
