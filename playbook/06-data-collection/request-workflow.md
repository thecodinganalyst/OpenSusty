# PB-06 — Data request planning and submission
Draft v0.1

## Actors
Coordinator creates plan and assigns requests; departmental owner accountable for coverage; contributor enters data; reviewer validates; approver signs off. Roles may be combined subject to policy; enforce independent approval for material data by default. Delegation is explicit, time-limited and audited.

## Request contract
Tenant, cycle, boundary revision, definition revision, source/facility, expected period or point-in-time, granularity, owner, assignee, reviewer, due date, evidence requirements, instructions, priority, dependency and status. Generate monthly requests for recurring energy/fuel only when appropriate; allow annual or event-based records. Use unique request identity and idempotent generation. No request for an excluded source unless review requires it.

## Lifecycle
DRAFT -> ASSIGNED -> IN_PROGRESS -> SUBMITTED -> IN_REVIEW -> APPROVED.
IN_REVIEW -> CHANGES_REQUESTED -> IN_PROGRESS -> SUBMITTED.
ASSIGNED/IN_PROGRESS -> CANCELLED only with reason and authorization; submitted/approved items require formal withdrawal or reopening. Approved -> REOPENED -> IN_PROGRESS creates a new revision, preserving prior approval. Review may be returned to submitted on reassignment with audit. No silent deletion.

Overdue is derived from due date, tenant timezone and outstanding status; not a workflow state. Track missing, estimated, actual, confirmed zero and not applicable separately from workflow status. Not applicable needs reviewer rationale. Zero needs explicit confirmation/evidence.

## Submission
Manual form first; controlled spreadsheet template/import next; APIs later. Capture original value/unit, normalized value/unit, source, coverage dates, data basis, estimate method, evidence and contributor. A request can contain multiple activity records. Drafts may be incomplete; submission checks mandatory fields and coverage, or documented exception. Save/resume. Show actionable messages in plain language.

## Reminders and progress
Configurable reminders before/after due date; deduplicate sends, respect timezone and reassignment, stop when submitted or cancelled; escalate to owner. Track delivery separately from request state. Dashboard counts expected vs submitted vs approved, overdue, gaps and blocked calculations. Denominator excludes authorized cancelled requests, not missing records. Coverage by source/period is separate from request completion; do not equate submission with approval or compliance.

## Exceptions
Owner unavailable -> delegate; late evidence -> retain gap; duplicate request -> link/cancel with reason; boundary change -> impact review and regenerate only affected tasks. Revisions invalidate dependent calculation approvals and flag reports for review; published snapshots remain immutable.
