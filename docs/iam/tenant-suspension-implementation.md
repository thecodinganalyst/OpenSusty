# Tenant-wide access suspension — #54 / IAM-32

Dependency-ready internal enforcement increment. [Lifecycle](lifecycle.md) specifies tenant suspension overrides all sources; [IAM-32](acceptance.md) expects all access denied. No public suspension, resumption or recovery API is introduced.

- V6 adds a non-null tenant.suspended flag defaulting false, preserving current eligibility; no changes to memberships, source assignments or grants.
- Verified login and invitation identity verification check current tenant state in the initial connection and final identity queries. Legacy eligibility and resource grant path also deny suspended tenants. Standalone verification/evaluation is snapshot eligibility, not a commit-sensitive permission ticket.
- Resource and invitation commands obtain PostgreSQL FOR SHARE on the active tenant before connection, identity, grant and owning-context locks; a concurrent state update waits for the transaction. Resource authorization rechecks after callback and before commit, rolling back a self-invalidated decision. Denied unverified attempts remain anonymous with existing audit semantics. Internal membership invitation preparation checks and locks tenant status; internal persistence-only state lookup retains historical metadata.
- No historical data deleted. State-changing authority, audit of such changes, session/IdP revocation and recovery policy remain open. Test state updates are synthetic fixtures, not an operational runbook. No real tenant is suspended.

## Verification
ResourceAuthorizationIntegrationTest (directory and manual grants, PostgreSQL lock timeout and rollback); InvitationLifecycleIntegrationTest (issue/revoke/accept denial without mutation and concurrent suspension); VerifiedLoginServiceTest (same identity in a different active tenant and stale eligibility); InvitationServiceTest and ProvisioningServiceTest (default deny). Exact-head CI evidence belongs in the PR. IAM-32 partial for current internal paths only; future HTTP, SCIM and real owning-context paths require the same gate. #54 remains open; #55 remains gated. No cloud changes or new spend.
