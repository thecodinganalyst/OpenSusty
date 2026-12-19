# UX-09 — Review, approval and evidence lineage (S06, S07a, S09)

Issue #117. F14/F15, PB-08; DC-15–19/25; GHG-14–17; IAM-07/22/23. Production backlog #67/#68 remains separate. Refer to [data collection scenarios](../../../playbook/examples/data-collection-acceptance.md), [GHG acceptance](../../../playbook/examples/ghg-acceptance.md), [IAM acceptance](../../iam/acceptance.md), [UX-07](ux-07-data-collection.md), [UX-08](ux-08-emissions.md) and [role journeys](../journeys/role-journeys.md).

## Screen flow and wireframes

- **S06 Review queue:** assigned December record, exact revision, quantity/basis, evidence clearance and metadata; fixed sample finding selector. Approve or return for correction; approved data can be revoked with a finding. Contributor sees reason and resubmits a fresh revision; old approval snapshot and audit event remain.
- **S07a Calculation approvals:** coordinator submits the latest successful, current, selected-factor run as a pinned packet. Reviewer inspects manifest and gaps, acknowledges limitations and accepts or returns a finding. Management separately accepts the exact reviewed packet, returns it, or revokes a current approval. A returned/revoked packet requires changed context or a new calculation; prior packet remains visible. Scope 2 methods stay separate.
- **S09 Evidence & audit:** assurance-only read view of submitted packet revisions, result formula, exact factor, input revision, period, basis, evidence metadata, boundary and ordered actions. No real file or download. Expired, revoked or other-tenant scenario hides record details and blocks emissions navigation for that persona. Viewer, platform and tenant admin have no access.

## Mock guards / states

| Scenario | Expected UX |
|---|---|
| DC-15 / IAM-07 own submission | Separate identities by default, simulated own submission disables approval and return; model denies mutation. |
| DC-16 reviewer returns | Reason recorded, contributor can correct, new submitted input revision or calculation packet retains older lineage. |
| DC-17 stale / repeated decision | Exact latest revision and expected stage required; one valid transition; old actions rejected. |
| DC-18 / GHG-17 input or plan changed | Active packet invalidated when data, latest run, plan/profile context or screening changes. Prior manifest and approval event preserved. A new run is needed when calculation inputs stale. Plan revision is contextual only; calculations remain seeded boundary v1. |
| DC-19 / GHG-15 new factor | Merely selecting a candidate does not invalidate historical approval; a new run invalidates current packet. |
| GHG-14/16 | Missing months remain incomplete, never zero; duplicate/overlap remains blocked during collection. A failed/missing factor run cannot be submitted; limitations acknowledged for sample-only review. |
| IAM-22 revoked assignment | Guard at decision time denies mutation; no packet/evidence rendered for revoked or other-tenant assignment. |
| IAM-23 expired assurance | Evidence index and emissions denied, assignment scenario can be reset. |
| DC-25 lineage | Pinned inputs, methods, factors, boundary, context revisions and ordered events visible; historical approval preserved separately from active state. |

A sample management approval is not regulatory, methodological or publication approval. A partial run may be acknowledged for design demonstration; no release is produced, UX-10 addresses report-specific release guards. Fixed finding choices and simulated access are intentionally limited to synthetic UX; no production authorization, concurrency, durable immutable storage, assurance export, audit security, real-time grant change or real evidence. UI role switching is not security; actions recheck role, access, stage, and revision in the mock model. Narrow screens stack with locally scrollable lineage tables, accessible labels and native disclosure controls. Tests cover denial, correction, approval sequencing, dependent invalidation, reset and history.
