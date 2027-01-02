# Requirements traceability
Draft baseline. Existing scenario IDs are preserved; range rows cover every ID in the source. P0/P1 both belong to MVP; X means cross-cutting release gate; P2 deferred. Scenario specifications are not executed tests.

| Source / IDs | Features | Classification | Planned test layer |
|---|---|---|---|
| [Onboarding](../playbook/examples/onboarding-acceptance.md), all 14 scenarios in source order | F02/F03/F05/F06/F16 | P0 | decision-table unit + journey integration |
| GHG-01–10 | F05/F10/F11/F12 | P0 | calculation unit + integration |
| GHG-11–12 | F20 | P2 | future calculation unit |
| GHG-13–14 | F10/F14 | P0 | unit + integration |
| GHG-15–17 | F05/F10/F14/F15 | X | revision integration |
| GHG-18–20 | F11/F12/F13/F16 | P0 | unit + report integration |
| DC-01–08 | F07/F14 | P0 | workflow integration |
| DC-09–12 | F09 | P1 | import integration |
| DC-13–19 | F01/F08/F14/F15 | X | security/concurrency integration |
| DC-20 | F07 | P0 | time-based unit |
| DC-21 | F07 | P1 | reminder integration |
| DC-22–23 | F07/F16 | P0 | workflow integration |
| DC-24–26 | F06/F15/F18 | X | lineage/report integration |
| RP-01–07 | F16 | P0 | report integration |
| RP-08 | F21/F14 | X invariant: approved metric mutation forbidden; AI-specific path P2 | authorization integration |
| RP-09–15 | F17/F18 | X | export/security/revision integration |
| RP-16–19 | F19 | P1 | next-cycle integration |
| RP-20 | F17 | P0 | publication integration |
| MAT-01–06 | F04/F03/F16 | P0 | screening integration |

Sources: [GHG](../playbook/examples/ghg-acceptance.md), [data collection](../playbook/examples/data-collection-acceptance.md), [reporting](../playbook/examples/reporting-acceptance.md), [materiality](../playbook/03-materiality-assessment/materiality-screening.md).

Totals: 80 existing + 6 new = 86 specifications. 2 existing scenarios explicitly deferred; RP-08 AI-specific path deferred but invariant retained. All others planned MVP or cross-cutting; no execution claim. Before coding, expand onboarding row into exact IDs and link each implementation issue and automated test path; verify coverage in CI. A test may cover multiple requirements; never mark a requirement implemented solely because a document exists.

## IAM extension (proposed)
F01: [IAM-01–38](iam/acceptance.md), CHK-13; core IAM P0, enterprise SCIM/federation P1. Adds 38 draft scenarios to existing 86 (124 total); executable mapping pending.

### F01 manual invitation lifecycle (#53 / PR #85)
| Scenario | Executable coverage (bounded invitation slice) |
|---|---|
| IAM-01, IAM-02, IAM-03, IAM-04, IAM-17, IAM-33, IAM-34 | InvitationLifecycleIntegrationTest, InvitationRepositoryTest, VerifiedLoginServiceTest: verified signature, issuer/subject and tenant/connection binding; wrong identity, audience or key, expired token, cross-tenant rejection, no email matching, no implicit grants. SCIM coexistence remains future work. |
| IAM-25 | InvitationLifecycleIntegrationTest: exact-once issuance, acceptance, revocation and expiry replacement audit; actor binding; full provisioning audit remains future work. |
| IAM-32, IAM-35 | InvitationLifecycleIntegrationTest, VerifiedLoginServiceTest: suspended membership, disabled connection and revoked grant checks; full multi-source lifecycle remains future work. |

Issue #53-specific criteria: bounded lifetime (1–168 hours), single use, duplicate prevention, expired replacement with retained audit, independently authorized revocation, atomic acceptance with manual assignment/login binding and no role grants. PostgreSQL integration tests exercise concurrent issuance, acceptance and revoke/accept, actual rollback on a late database constraint failure and after all acceptance writes, two-tenant identity isolation, and concurrent grant/directory revocation blocked until commit. Authorization-path locks and a fresh permission evaluation protect invitation writes from concurrent changes to the actor's membership, connection, identity, source or role. Existing active sources on an INVITED membership are rejected rather than implicitly enabled; SCIM/manual reconciliation is not delivered here. Existing inactive assignments/grants are not reactivated. No HTTP endpoints, production provider interoperability, initial tenant-admin bootstrap or full IAM scenario completion claimed. CHK-03/05/06/13 evidence requires exact-head CI.

### F01/F15 resource authorization and audit foundation (#54, first bounded increment)

See [implementation boundary](iam/resource-authorization-implementation.md). The internal `ResourceAuthorizationIntegrationTest` exercises real signed-token verification, PostgreSQL exact-scope resolution with test-only owning adapters, source locks/recheck and JPA audit persistence. Mapped partial coverage (not end-to-end business workflows):

| Scenario | Targeted test evidence |
|---|---|
| IAM-01/02/04/05 | actual tenant IAM policy, positive login, bad signature/expiry/audience, cross-tenant/unsupported resource and permission denial |
| IAM-06/07/36/37 | synthetic data-request assignment/self-review, entity/facility exact scope, sibling/foreign resource, explicit consolidated report scope |
| IAM-13/23/29/30/31/33/35 | expired/inactive source, connection-specific grants, independent second connection, inactive membership; no real SCIM or auditor lifecycle |
| IAM-22/38 | actual PostgreSQL lock timeout for role, directory, source and connection; commit recheck rejects replacement grant despite valid token; not a live report approval/group mapping |
| IAM-25 | general JPA decision audit, outcome/actor/tenant/target/scope/correlation; mutation/allow audit atomic, deny/failure after rollback, no raw token/payload |

CHK-03/06/13, INV-01/07/10/13 partial. Exact-head CI evidence required on PR; no HTTP activation, real entity/facility/report owning adapters, IAM-32 tenant-wide suspension, complete SCIM or production readiness claimed. #54 remains open for remaining integration; #55 remains gated on relevant authorization and API/login readiness.

### F01 tenant suspension enforcement (#54 / IAM-32)
[Implementation boundary](iam/tenant-suspension-implementation.md): V6 and current internal login/eligibility/resource/invitation gates; tests `ResourceAuthorizationIntegrationTest`, `InvitationLifecycleIntegrationTest`, `VerifiedLoginServiceTest`, `InvitationServiceTest`, `ProvisioningServiceTest` cover multi-source denial, unaffected tenant, stale eligibility, transaction locking and rollback. IAM-32 partial; no state-changing administrative API, future SCIM/HTTP coverage or full #54 acceptance. Exact-head CHK-03/06/13 evidence recorded in PR.

### F01/F15 scoped authorization audit read (#54)
[Implementation boundary](iam/scoped-authorization-audit-read.md): IAM-04/05/23/25/33 partial; `ResourceAuthorizationIntegrationTest` covers current report owning-context resolution, exact finite assurance grant, source/tenant isolation, excluded events, suspension and audit-of-read. No live report adapter, disclosure lineage (DC-25/#68), retention policy or HTTP activation. Exact-head CHK-03/06/13 evidence on PR.

### F02 organisation/cycle draft persistence (#56)
[Implementation boundary](domain/organisation-cycle-implementation.md): Q01/Q02/Q09, ON-10 dates and ON-12 prior history partial; INV-01/11 persistence isolation/duplicate exact periods. `OrganisationProfileIntegrationTest`, `ReportingCycleIntegrationTest` exercise draft resume, unknown facts, tenant composite references, stale/competing writes, pinned profile and explicit date range/objectives. No verified-user access, applicability, confirmed fact review, financial bases or guided UI. Exact-head CHK-02/03/04/05 evidence on PR.
