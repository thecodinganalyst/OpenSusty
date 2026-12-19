# UX-11 — Administration and identity (F01, #119)

Synthetic design, not production IAM acceptance. No credentials, network identity integration, email or real records.

| Walkthrough | Requirement evidence |
|---|---|
| Platform creates a sample tenant and queues initial admin invitation; duplicates denied | IAM-09,25 |
| Tenant issues, expires and reissues a sample invitation; only simulated verified acceptance activates a membership | IAM-02,03,34 |
| Source-specific provider grants; revoke Workforce without revoking approved Partner access | IAM-27,30,33,35 |
| Last-admin removal blocked; platform recovery logged without restoring access automatically | IAM-24,25 |
| Both admins denied unassigned evidence and cross-tenant operations | IAM-04,05,29 |
| SCIM P1 only: stage source-specific group mappings, deprovision events and reconciliation. No live controls or credentials. | IAM-08–21,26,28,31–32,38 |

See [IAM specifications](../../iam/acceptance.md). Production IAM controls and independent evidence remain required. Unit and browser checks exercise the on-screen guardrails; actual federation and SCIM interoperability are out of scope.
