---
name: manage-cloud-infrastructure
description: Implement Terraform and FinOps controls. Use for OpenSusty implementation tasks of this type.
---
# Implement Terraform and FinOps controls
## Prerequisites and inputs
Read root AGENTS.md, engineering playbook, applicable accepted ADRs and business feature/scenario IDs. Inspect current implementation and available tools. Resolve conflicting or missing requirements with owner.
## Procedure
1. Read ADR-0011/0015 and FinOps
2. Estimate costs
3. Use WIF and least privilege
4. Plan resource limits, private storage, retention and budget notifications
5. Test policy and synthetic alerts
6. Request explicit approval before apply.
## Prohibited practices
No paid upgrades, unbounded scaling, automatic billing unlink, evidence deletion or unapproved cloud apply.
## Verification and completion
Use applicable CHK-06, CHK-12 from engineering/checks/README.md and command contracts in engineering/toolbox/README.md. Record exact commands, results, skipped checks and blockers. Link feature/scenario IDs and changed files in PR. Do not claim planned commands are executable. Human review required.
