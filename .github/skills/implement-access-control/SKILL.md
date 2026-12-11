---
name: implement-access-control
description: Implement OpenSusty implement access control tasks securely.
---
# implement-access-control
Read AGENTS.md, docs/iam/README.md, relevant IAM contracts, ADR-0016 and acceptance IDs before implementation.
## Procedure
Check active membership, role permission, resource assignment and workflow policy; test cross-tenant, self-approval and platform admin denial.
## Guardrails
No email-only linking, cross-tenant access, unapproved privilege grants, secrets in logs, or paid provider upgrades. Preserve historical actor references. Escalate ambiguous requirements.
## Verification
Run applicable CHK-03, CHK-06 and CHK-13; record commands, results, gaps and scenario IDs. No unverified compatibility claims.
