---
name: implement-scim-endpoint
description: Implement OpenSusty implement scim endpoint tasks securely.
---
# implement-scim-endpoint
Read AGENTS.md, docs/iam/README.md, relevant IAM contracts, ADR-0016 and acceptance IDs before implementation.
## Procedure
Implement RFC 7643/7644 contract, credential-bound connection, atomic PATCH, filters, pagination, discovery and SCIM errors; test Entra sandbox.
## Guardrails
No email-only linking, cross-tenant access, unapproved privilege grants, secrets in logs, or paid provider upgrades. Preserve historical actor references. Escalate ambiguous requirements.
## Verification
Run applicable CHK-03, CHK-06 and CHK-13; record commands, results, gaps and scenario IDs. No unverified compatibility claims.
