# IAM acceptance specifications
Draft synthetic scenarios, not executable yet. Map F01, INV-01/07/10/13 and CHK-03/06/13.
| ID | Scenario | Expected outcome |
|---|---|---|
| IAM-01 | Valid OIDC token, active membership | Scoped access |
| IAM-02 | Wrong issuer/audience or expired token | Denied |
| IAM-03 | Same email different issuer | No automatic link |
| IAM-04 | Tenant A token requests B resource | Denied |
| IAM-05 | Platform admin requests tenant evidence | Denied absent explicit scoped grant |
| IAM-06 | Contributor requests unassigned record | Denied |
| IAM-07 | Contributor also reviewer, own submission | Denied by default |
| IAM-08 | SCIM create user | Stable ID, pending verified link |
| IAM-09 | Duplicate create/retry | Conflict or lookup recovery, no duplicate |
| IAM-10 | PATCH attributes | Atomic update, stable identity |
| IAM-11 | Group membership add/remove | Mapped grants recomputed |
| IAM-12 | Group maps to platform admin | Rejected |
| IAM-13 | SCIM active=false with valid old token | Subsequent access denied |
| IAM-14 | DELETE user | SCIM absent, historical audit retained |
| IAM-15 | Rejoin stable identity | Current grants only |
| IAM-16 | Deprovision tenant A | Tenant B membership unchanged |
| IAM-17 | Credential A accesses connection B | Denied |
| IAM-18 | Rotated/revoked credential | Old token denied after overlap |
| IAM-19 | Invalid PATCH/filter | SCIM error, no partial mutation |
| IAM-20 | Pagination and discovery | Accurate bounded response and capabilities |
| IAM-21 | Concurrent group and disable events | Disabled membership cannot gain access |
| IAM-22 | Revocation during report approval | Commit-sensitive authorization recheck |
| IAM-23 | External auditor expired assignment | Denied |
| IAM-24 | Last admin removal | Controlled recovery policy, no silent lockout |
| IAM-25 | Provisioning audit | Correlation and actor, no secrets |
| IAM-26 | Entra sandbox join/move/leave/group | Interoperability verified with evidence |
