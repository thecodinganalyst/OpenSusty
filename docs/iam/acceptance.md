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
| IAM-13 | SCIM active=false for sole assignment with valid old token | Subsequent access denied |
| IAM-14 | DELETE user | SCIM absent, historical audit retained |
| IAM-15 | Rejoin stable identity | Current grants only |
| IAM-16 | Deprovision tenant A | Tenant B membership unchanged |
| IAM-17 | Credential A accesses connection B | Denied |
| IAM-18 | Rotated/revoked credential | Old token denied after overlap |
| IAM-19 | Invalid PATCH/filter | SCIM error, no partial mutation |
| IAM-20 | Pagination and discovery | Accurate bounded response and capabilities |
| IAM-21 | Concurrent group and disable events | Disabled source cannot gain access |
| IAM-22 | Revocation during report approval | Commit-sensitive authorization recheck |
| IAM-23 | External auditor expired assignment | Denied |
| IAM-24 | Last admin removal | Controlled recovery policy, no silent lockout |
| IAM-25 | Provisioning audit | Correlation and actor, no secrets |
| IAM-26 | Entra sandbox join/move/leave/group | Interoperability verified with evidence |
| IAM-27 | Two OIDC providers in same tenant | Both independently configured and validated |
| IAM-28 | Same externalId in two SCIM connections | Distinct source records; no automatic link |
| IAM-29 | Connection A accesses B resource in same tenant | Denied |
| IAM-30 | Linked user loses source A, retains approved B | A access denied; B scoped access retained |
| IAM-31 | Last active source revoked | Membership deprovisioned |
| IAM-32 | Tenant-wide suspension with multiple sources | All access denied |
| IAM-33 | Login A attempts use of B-only role | Denied |
| IAM-34 | Manual invitation and SCIM coexist | Explicit verified bindings; no bypass |
| IAM-35 | Disable one authentication connection | Other approved connection unaffected |
| IAM-36 | Entity A contributor accesses sibling entity B | Denied |
| IAM-37 | Entity reviewer attempts consolidated report release | Denied without explicit report scope |
| IAM-38 | Concurrent source revocation and group update | Revoked source cannot regain access |
