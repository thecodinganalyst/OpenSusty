---
name: implement-business-scenario
description: Convert business acceptance specifications to tests. Use for OpenSusty implementation tasks of this type.
---
# Convert business acceptance specifications to tests
## Prerequisites and inputs
Read root AGENTS.md, engineering playbook, applicable accepted ADRs and business feature/scenario IDs. Inspect current implementation and available tools. Resolve conflicting or missing requirements with owner.
## Procedure
1. Locate exact scenario and feature IDs
2. Preserve given/when/then and expected outcomes
3. Map test path in traceability
4. Use synthetic factors
5. Test lineage and authorization where applicable
6. Flag deferred or ambiguous requirements.
## Prohibited practices
No changing expected business outcome to fit implementation or claiming full framework compliance.
## Verification and completion
Use applicable CHK-07, CHK-09 from engineering/checks/README.md and command contracts in engineering/toolbox/README.md. Record exact commands, results, skipped checks and blockers. Link feature/scenario IDs and changed files in PR. Do not claim planned commands are executable. Human review required.
