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

### F01 manual invitation foundation (#53 / PR #85)
| Scenario | Executable coverage (partial) |
|---|---|
| IAM-03, IAM-04, IAM-17, IAM-34 | InvitationServiceTest, InvitationRepositoryTest, VerifiedLoginServiceTest: explicit identity and tenant binding; no email matching. SCIM coexistence remains future work. |
| IAM-25 | InvitationServiceTest, InvitationRepositoryTest: acceptance audit and actor binding; full provisioning audit remains future work. |
| IAM-32, IAM-35 | InvitationServiceTest, VerifiedLoginServiceTest: inactive membership and connection checks; full multi-source lifecycle remains future work. |

Issue #53 additionally covers expiry, revocation, replay and replacement. Repository tests use PostgreSQL; concurrent acceptance and actual transaction rollback coverage remain outstanding. CI results must be verified against the PR head before merge.
