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

## Research evidence links (interim, 2026-12-18)

The following research case families supplement the existing specifications; none is an executable test or canonical ID. They are not implementation status or coverage claims.

| Research evidence | Existing scenario references | Feature/issues and gate |
|---|---|---|
| [ER-01/v1 and ER-T01–06 rights worksheet](../knowledge/emission-factors/source-rights-review-v1.md) | GHG-08/09/13–15/17 | F10 #62; GAP-04 |
| [PRAC-01–09 practitioner pack](../knowledge/validation/scope-1-2-practitioner-review-pack-v1.md) | GHG-01–10/13–17/19/20 | F05/F11/F12 #59/#65/#66; GAP-03/08 and #91 |
| [FR-R01/02/v1 and FR-T01–06 generic reuse](../knowledge/frameworks/framework-rights-and-reuse-review-v1.md) | MAT-01/02/06, RP-01/02/04–06/09/12–14, DC-26 | F04/F06/F16 #58/#60/#69; GAP-02/06 |
| [RES-10 interim reconciliation](../knowledge/validation/interim-research-reconciliation.md) | All applicable IDs as mapped in the evidence | #102/#3; final source, reviewer and canonical coverage unresolved |

Counts remain 86 business + 38 IAM = 124 draft specifications. Preserve existing IAM evidence and scope without modification. 

## Acquisition and reporting-cycle research references

| Research evidence | Existing scenario references | Gate |
|---|---|---|
| [ACQ-01/v1, ACQ-T01–06](../knowledge/emission-factors/factor-acquisition-and-versioning-v1.md) | GHG-13/14/15/17, RP-09/11/13/14, DC-14/15 | #96/#62, GAP-04, data rights and steward approval |
| [Meridian first cycle](../knowledge/validation/meridian-first-cycle-review-v1.md) | ON, MAT, GHG, DC, RP families (stage-specific pointers in evidence) | #91/#101/#102, independent review and application tests remain pending |

No new canonical scenario IDs or executed test coverage claim.

## Actual historical factor acquisition evidence (2026-12-18)

[EMA-EV-T01–05 / historical evaluation record v1](../knowledge/emission-factors/ema-historical-evaluation-decision-v1.md): #96/#62/#98; F10, GHG-13/14/15/17, RP-09/11/13/14, GAP-04. Exact private artifact bytes and structural checks observed; desk cases are synthetic, no approved factor or production test coverage. No new canonical IDs; 124 draft specs unchanged.

[SG-CAT-R01/02 and T01–06](../knowledge/emission-factors/singapore-first-catalogue-v1.md) (PR #136): F10/PB-07, GHG-13/14/15/17, #96/#62/#98 and GAP-04. Purpose-specific rights, tenant isolation and explicit provisional period policy; desk cases only, not new canonical IDs or executable coverage.

## Prototype-only fixture evidence (2026-12-19)

[Meridian fixture v1](../knowledge/emission-factors/prototype-fixtures/README.md) (#138) reuses GHG-01/05/07–10/13–20, RP-04/13/14, DC-14/15; F10–13/#96/#62/#116. 88 fixture consistency and desk arithmetic checks; no application negative-path coverage, production validation or canonical acceptance count change.

## Private open-factor intake evidence (2026-12-19)

[RES-04 intake v1](../knowledge/emission-factors/open-factor-evaluation-intake-v1.md) (merged #140): F10/PB-07, #96/#62/#98, GHG-13/14/15/17, GAP-04. Three exact original artifact digests; 63 EMA and 8,740 UK source IDs staged, including 1,705 missing values. Offline integrity, FK and repeat-count checks are not executable application scenario coverage. No new canonical IDs; 124 draft specifications unchanged.

## Singapore activity and series reconciliation evidence (2026-12-20)

[EF-MAP/v1](../knowledge/emission-factors/supplementary-source-mapping-v1.md), [SG-COV/v1](../knowledge/emission-factors/singapore-activity-coverage-v1.md), [EMA-REC/v1 / PRAC-SG/v1](../knowledge/emission-factors/ema-series-reconciliation-v1.md) (merged #143): F10/F11/F12/PB-07; #96/#62/#97/#98/#91; GHG-01/05/07–10/13–17/18; GAP-03/04/08. Seven EF-MAP, six SG-COV and six EMA-REC supplemental desk cases; private structural checks do not establish executable application coverage. No change to 124 canonical draft specifications or production gates.
