---
name: implement-iam-test
description: Implement OpenSusty implement iam test tasks securely.
---
# implement-iam-test
Read AGENTS.md, docs/iam/README.md, relevant IAM contracts, ADR-0016 and acceptance IDs before implementation.
## Procedure
Map IAM-01–26 to executable tests, use synthetic two-tenant fixtures, verify negative paths and provider interoperability; record actual evidence.
## Guardrails
No email-only linking, cross-tenant access, unapproved privilege grants, secrets in logs, or paid provider upgrades. Preserve historical actor references. Escalate ambiguous requirements.
## Verification
Run applicable CHK-03, CHK-06 and CHK-13; record commands, results, gaps and scenario IDs. No unverified compatibility claims.
