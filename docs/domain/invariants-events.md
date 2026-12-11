# Invariants, transactions and domain events
Draft. Enforce invariants in owning domain and persistence where possible; UI checks are supplementary.
| ID | Invariant | Verification |
|---|---|---|
| INV-01 | Tenant and resource authorization on every access | DC-14, CHK-03 |
| INV-02 | Missing never converted to zero; estimates labelled | DC-03–06, GHG-14 |
| INV-03 | Compatible dimensions, decimal arithmetic, no double GWP | GHG-07/08/13 |
| INV-04 | Approved factor/method/boundary/input revisions pinned | GHG-15/17, DC-25 |
| INV-05 | Scope 2 methods not summed; no offsets netting | GHG-19/20, RP-02 |
| INV-06 | No duplicate/overlapping activity silently accepted | DC-08, GHG-16 |
| INV-07 | Approval exact revision, independent default, stale conflict rejected | DC-15–18 |
| INV-08 | Published snapshot immutable; correction linked | DC-24, RP-13 |
| INV-09 | Unsupported or unresolved requirements visible | DC-23, RP-04–06 |
| INV-10 | Evidence private, scan and authorization required | DC-13/14, RP-10 |
| INV-11 | Idempotent requests/import/cycle generation | DC-01/10, RP-17 |
| INV-12 | Materiality screening cannot suppress mandatory task | MAT-03 |
| INV-13 | No unauthorized release or external filing claim | RP-11/20 |
Transaction proposals: command updates owning root, expected revision and audit fact atomically; approval verifies target current revision and policy atomically; import commits validated rows and batch state atomically by default; report release verifies current dependency manifest and freezes snapshot atomically. External file rendering/storage may stage artifacts before final commit; failed staging must not expose publication. Factor publication makes complete approved release selectable atomically.
Cross-context invalidation: activity/boundary/definition changes identify affected runs, approvals and drafts. Before approving/releasing, revalidate pinned dependency versions against authoritative current state, even if asynchronous invalidation is delayed. Historical snapshots unaffected. No assumption of distributed transactions; architecture must specify locking/version checks and durable delivery.
Events (past facts): TenantProvisioned, MembershipRevoked, OrganisationRevised, ApplicabilityReviewed, BoundaryApproved, DataRequestAssigned, ActivitySubmitted, ActivityRevised, EvidenceAvailable, FactorReleasePublished, CalculationSucceeded, FindingRaised, ReviewRecorded, ApprovalInvalidated, ReportPublished, CorrectionInitiated, ImprovementVerified, CycleCreated. Envelope: event ID, tenant scope or explicit platform scope, aggregate ID/type/revision, occurredAt UTC, actor, correlation/causation, schema version; minimal payload, no sensitive evidence. Consumers idempotent; ordering per aggregate revision; replay cannot duplicate effects. Events are conceptual, not commitment to event sourcing, broker or outbox; ADR to choose reliable mechanism.
