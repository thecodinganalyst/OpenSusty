# Technology-specific gate contracts
All planned; no executable jobs yet. Owners are roles, not assigned individuals. Each applicable gate fails on error or missing required evidence; never mark unimplemented checks passed.
| ID | Planned verification | Trigger / owner |
|---|---|---|
| CHK-01 | Maven verify; npm lint/typecheck/build | code PR / developer |
| CHK-02 | JUnit/AssertJ decimal and domain tests | backend PR / developer |
| CHK-03 | Testcontainers PostgreSQL, authorization and two-tenant negative tests | backend PR / security reviewer |
| CHK-04 | Modulith verification or ArchUnit; no cycles or internal imports | backend PR / architect |
| CHK-05 | Flyway fresh/upgrade, constraints and concurrency | migration PR / developer |
| CHK-06 | secret scan, dependency audit, static analysis; select tools at scaffold | PR / security reviewer |
| CHK-07 | scenario ID-to-test mapping; affected regression PR, full release | PR/release / product reviewer |
| CHK-08 | Vitest/RTL, Playwright, keyboard/contrast checks | UI PR/release / developer |
| CHK-09 | pinned revisions, stale approval race, immutable snapshot tests | relevant PR / domain reviewer |
| CHK-10 | readiness smoke, backup restore and rollback rehearsal | release / operator |
| CHK-11 | local Markdown links and skill frontmatter validation | docs PR / developer |
| CHK-12 | Terraform policy, budget simulation, cleanup and freeze verification | infra PR/release / operator |
Evidence: command, exit code, test report, commit SHA, skipped scope and reason; redact secrets. Required checks become branch protection only after workflows exist and run successfully. Exceptions follow existing register; tenant isolation and other non-waivable invariants cannot be bypassed. PR18 implements applicable local foundation checks; PR19 implements CI and infrastructure checks before provisioning; business-specific gates grow with features.

CHK-13: Spring Security integration tests, SCIM contract tests, PostgreSQL concurrency/two-tenant tests and Entra sandbox evidence; IAM PR/release, security reviewer. Provider interoperability required before claiming support; no silent skips.
