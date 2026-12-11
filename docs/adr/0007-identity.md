# ADR-0007: Authentication and authorization
Status: Accepted (direction; validation gates remain)
Date: 2026-12-11
Decision owner: project owner
## Context
Avoid password management and support future enterprise SSO.
## Options considered
Local passwords; managed OIDC; self-hosted identity.
## Proposed decision
OIDC via managed provider, backend Spring Security resource server validates issuer/audience/signature/expiry. Browser authorization code + PKCE; no client secret in SPA; prefer in-memory tokens and assess BFF if needed. Membership and roles authoritative in app DB; tenant selection verified per request.
## Consequences and tradeoffs
Provider not yet selected; enterprise federation and invitation lifecycle require evaluation. Platform admin distinct from tenant admin.
## Verification and rollout
Test revoked membership, wrong issuer/audience, horizontal access, invitation abuse; no public self-provisioning by default.
## Open questions
Owner accepted architectural direction 2026-12-11. Candidate components and validation gates remain open; no cloud provisioning authorized.
