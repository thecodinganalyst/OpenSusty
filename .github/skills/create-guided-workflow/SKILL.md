---
name: create-guided-workflow
description: Implement guided reporting workflows. Use for OpenSusty implementation tasks of this type.
---
# Implement guided reporting workflows
## Prerequisites and inputs
Read root AGENTS.md, engineering playbook, applicable accepted ADRs and business feature/scenario IDs. Inspect current implementation and available tools. Resolve conflicting or missing requirements with owner.
## Procedure
1. Map playbook steps and exit criteria
2. Use plain language, progressive disclosure, save/resume and explicit unknown states
3. Display validation and provenance
4. Test back navigation, mobile and failure recovery.
## Prohibited practices
No forced guesses, silent zero, hidden unsupported requirements or inaccessible controls.
## Verification and completion
Use applicable CHK-07, CHK-08 from engineering/checks/README.md and command contracts in engineering/toolbox/README.md. Record exact commands, results, skipped checks and blockers. Link feature/scenario IDs and changed files in PR. Do not claim planned commands are executable. Human review required.
