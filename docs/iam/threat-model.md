# IAM threat model
Assets: credentials, identity links, membership, role mappings, evidence and historical approvals. Boundaries: browser/IdP, provisioning client/SCIM, IAM/business modules, database/storage, operator/CI.
| Threat | Control / test |
|---|---|
| Token forgery or issuer mix-up | signature/issuer/audience/expiry and connection allowlist |
| Account takeover by email collision | stable verified subject binding; no email auto-link |
| Cross-tenant SCIM or API access | credential-bound tenant, scoped queries and composite references, negative tests |
| Stolen SCIM token | hash, rotation/revocation, rate limits, audit, provisioning-only scope |
| Group privilege escalation | allowlisted roles, privileged mapping approval, no platform role |
| Stale access after leaver | authoritative membership check, session revocation, commit-sensitive recheck |
| Replay/concurrent updates | unique constraints, atomic PATCH, optimistic version or locking, retry tests |
| Discovery SSRF | approved issuer metadata endpoints, restricted outbound requests |
| Self-approval | resource and workflow checks independent of roles |
| Admin lockout | controlled recovery and last-admin policy |
| Audit/PII leakage | minimal sanitized logs, retention and scoped access |
| Resource exhaustion | bounded pagination/filter/payload/rate, FinOps limits |
Residual risks: upstream provisioning delay, already delivered data and short-lived signed URL window, provider outages, recovery credential misuse. Review before release; no claim of completed security assessment.

Additional threats: cross-connection access within same tenant (credential and reference isolation); privilege union across linked identities (login-bound active grants); deprovisioning bypass via manual or second source (explicit independently approved binding, tenant suspension override); entity scope leakage (negative tests for sibling entities, facilities and consolidated reports).
