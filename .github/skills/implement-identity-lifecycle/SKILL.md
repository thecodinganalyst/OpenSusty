---
name: implement-identity-lifecycle
description: Implement OpenSusty implement identity lifecycle tasks securely.
---
# implement-identity-lifecycle
Read AGENTS.md, docs/iam/README.md, relevant IAM contracts, ADR-0016 and acceptance IDs before implementation.
## Procedure
Implement stable identity linking, source-owned grants, join/move/leave/rejoin, atomic deactivation and preserved audit; test stale tokens and concurrent changes.
## Guardrails
No email-only linking, cross-tenant access, unapproved privilege grants, secrets in logs, or paid provider upgrades. Preserve historical actor references. Escalate ambiguous requirements.
## Verification
Run applicable CHK-03, CHK-06 and CHK-13; record commands, results, gaps and scenario IDs. No unverified compatibility claims.
