---
name: implement-oidc-integration
description: Implement OpenSusty implement oidc integration tasks securely.
---
# implement-oidc-integration
Read AGENTS.md, docs/iam/README.md, relevant IAM contracts, ADR-0016 and acceptance IDs before implementation.
## Procedure
Validate issuer/audience/signature/expiry, PKCE, exact redirects and stable subject mapping; test wrong issuer and email collision.
## Guardrails
No email-only linking, cross-tenant access, unapproved privilege grants, secrets in logs, or paid provider upgrades. Preserve historical actor references. Escalate ambiguous requirements.
## Verification
Run applicable CHK-03, CHK-06 and CHK-13; record commands, results, gaps and scenario IDs. No unverified compatibility claims.
