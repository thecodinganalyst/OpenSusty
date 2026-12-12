---
name: create-frontend-resource
description: Implement Refine resources. Use for OpenSusty implementation tasks of this type.
---
# Implement Refine resources
## Prerequisites and inputs
Read root AGENTS.md, engineering playbook, applicable accepted ADRs and business feature/scenario IDs. Inspect current implementation and available tools. Resolve conflicting or missing requirements with owner.
## Procedure
1. Inspect API contract and published peer dependency requirements before adding packages; verify normal npm resolution and commit generated lockfile. Use npm ci in CI; never bypass peer conflicts.
2. Use typed data provider and reusable Ant Design components
3. Implement loading, empty, error and permission states
4. Use server authorization
5. Test keyboard and mobile.
## Prohibited practices
No direct database access, duplicate API clients or UI-only security.
## Verification and completion
Use applicable CHK-01, CHK-08 from engineering/checks/README.md and command contracts in engineering/toolbox/README.md. Record exact commands, results, skipped checks and blockers. Link feature/scenario IDs and changed files in PR. Do not claim planned commands are executable. Human review required.
