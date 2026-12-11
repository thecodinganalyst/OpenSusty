---
name: create-domain-module
description: Create or change a Spring business module. Use for OpenSusty implementation tasks of this type.
---
# Create or change a Spring business module
## Prerequisites and inputs
Read root AGENTS.md, engineering playbook, applicable accepted ADRs and business feature/scenario IDs. Inspect current implementation and available tools. Resolve conflicting or missing requirements with owner.
## Procedure
1. Identify context and feature IDs
2. Inspect context map and accepted ADRs
3. Expose a narrow application API
4. Keep domain and persistence internal
5. Use constructor injection
6. Verify dependency graph and module integration.
## Prohibited practices
No cross-module repository access, cyclic dependencies or shared mutable entities.
## Verification and completion
Use applicable CHK-04, CHK-03 from engineering/checks/README.md and command contracts in engineering/toolbox/README.md. Record exact commands, results, skipped checks and blockers. Link feature/scenario IDs and changed files in PR. Do not claim planned commands are executable. Human review required.
