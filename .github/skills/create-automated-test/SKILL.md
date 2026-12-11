---
name: create-automated-test
description: Create layered automated tests. Use for OpenSusty implementation tasks of this type.
---
# Create layered automated tests
## Prerequisites and inputs
Read root AGENTS.md, engineering playbook, applicable accepted ADRs and business feature/scenario IDs. Inspect current implementation and available tools. Resolve conflicting or missing requirements with owner.
## Procedure
1. Select domain unit, PostgreSQL integration, component or browser layer
2. Use synthetic fixtures and controlled time
3. Assert negative paths and observable outcomes
4. Run targeted then applicable full suite
5. Record commands and results.
## Prohibited practices
No weakening assertions, arbitrary sleeps, production data or claiming unexecuted tests passed.
## Verification and completion
Use applicable CHK-02, CHK-03, CHK-08 from engineering/checks/README.md and command contracts in engineering/toolbox/README.md. Record exact commands, results, skipped checks and blockers. Link feature/scenario IDs and changed files in PR. Do not claim planned commands are executable. Human review required.
