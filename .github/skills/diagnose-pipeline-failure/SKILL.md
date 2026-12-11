---
name: diagnose-pipeline-failure
description: Investigate CI/CD failures. Use for OpenSusty implementation tasks of this type.
---
# Investigate CI/CD failures
## Prerequisites and inputs
Read root AGENTS.md, engineering playbook, applicable accepted ADRs and business feature/scenario IDs. Inspect current implementation and available tools. Resolve conflicting or missing requirements with owner.
## Procedure
1. Read failing job, first causal error and artifacts
2. Reproduce with matching versions
3. Distinguish flaky test, infrastructure and product defect
4. Fix root cause
5. Rerun affected gates
6. Record evidence and update guidance if recurring.
## Prohibited practices
No blind retries, disabling gates, leaking secrets or deploying without approval.
## Verification and completion
Use applicable CHK-01, CHK-10 from engineering/checks/README.md and command contracts in engineering/toolbox/README.md. Record exact commands, results, skipped checks and blockers. Link feature/scenario IDs and changed files in PR. Do not claim planned commands are executable. Human review required.
