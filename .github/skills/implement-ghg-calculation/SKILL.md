---
name: implement-ghg-calculation
description: Implement deterministic GHG accounting. Use for OpenSusty implementation tasks of this type.
---
# Implement deterministic GHG accounting
## Prerequisites and inputs
Read root AGENTS.md, engineering playbook, applicable accepted ADRs and business feature/scenario IDs. Inspect current implementation and available tools. Resolve conflicting or missing requirements with owner.
## Procedure
1. Read scope methodology and factor lifecycle
2. Identify approved method and scenario
3. Normalize units
4. Pin input/factor/GWP/boundary revisions
5. Use BigDecimal and explicit precision
6. Test synthetic examples, missing and incompatible data.
## Prohibited practices
No invented factors, double GWP, summing Scope 2 alternatives or offsets netting.
## Verification and completion
Use applicable CHK-02, CHK-09 from engineering/checks/README.md and command contracts in engineering/toolbox/README.md. Record exact commands, results, skipped checks and blockers. Link feature/scenario IDs and changed files in PR. Do not claim planned commands are executable. Human review required.
