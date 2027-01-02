---
name: implement-domain-model
description: Implement aggregates and value objects. Use for OpenSusty implementation tasks of this type.
---
# Implement aggregates and value objects
## Prerequisites and inputs
Read root AGENTS.md, engineering playbook, applicable accepted ADRs and business feature/scenario IDs. Inspect current implementation and available tools. Resolve conflicting or missing requirements with owner.
## Procedure
1. Identify root, commands, invariants and revision references
2. Write negative and positive domain tests
3. Use BigDecimal and explicit units
4. Enforce transitions inside domain
5. Map persistence separately where useful
6. Test concurrency.
## Prohibited practices
No public arbitrary status setters, floating point authoritative values or mutation of submitted revisions.
## Verification and completion
Use applicable CHK-02, CHK-05, CHK-09 from engineering/checks/README.md and command contracts in engineering/toolbox/README.md. Record exact commands, results, skipped checks and blockers. Link feature/scenario IDs and changed files in PR. Do not claim planned commands are executable. Technical self-review is sufficient for approved scope under the autonomous development playbook; unresolved domain/business or security-policy semantics still require owner review before implementation.
