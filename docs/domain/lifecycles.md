# State transitions and commands
Draft; owning context enforces guards, actor and expected revision. Invalid transition denied and audited where relevant. Overdue and stale are derived conditions, not substitutes for workflow state.
| Aggregate | Transitions | Guards |
|---|---|---|
| Data request | DRAFT -> ASSIGNED -> IN_PROGRESS -> SUBMITTED -> IN_REVIEW -> APPROVED | owner/assignee, required fields, evidence, review authority |
| Data request changes | IN_REVIEW -> CHANGES_REQUESTED -> IN_PROGRESS; approved reopen -> IN_PROGRESS | reason, new revision, dependent invalidation |
| Data request cancellation | eligible nonapproved state -> CANCELLED | authorized reason, coverage denominator recorded |
| Evidence | QUARANTINED -> AVAILABLE or REJECTED | scan, authorization; rejected not downloadable |
| Import batch | STAGED -> VALIDATED -> COMMITTED; invalid -> REJECTED | preview confirmation, atomicity, idempotency |
| Factor release | STAGED -> IN_REVIEW -> APPROVED -> PUBLISHED; changes -> STAGED | provenance, licensing, validation; published immutable |
| Boundary/screening/applicability revision | DRAFT -> IN_REVIEW -> APPROVED; changes -> new DRAFT | evidence and human confirmation; unresolved disposition preserved |
| Calculation run | REQUESTED -> RUNNING -> SUCCEEDED or FAILED | pinned manifest; failure never yields approved result |
| Finding | OPEN -> RESOLVED or ACCEPTED_EXCEPTION | evidence, authorized waiver only |
| Report | DRAFT -> IN_REVIEW -> APPROVED -> PUBLISHED; changes -> new DRAFT | pinned approvals, coverage, confidentiality, separate release authorization |
| Improvement action | OPEN -> IN_PROGRESS -> VERIFIED -> CLOSED | evidence and reviewer |
Approval decisions bind exact revision and expected version. A successful calculation is not approval. Reopening creates new active revision; historical approvals remain facts. Published report correction creates linked draft; original snapshot stays immutable. New factor release alone does not stale existing results. External filing status separate.
