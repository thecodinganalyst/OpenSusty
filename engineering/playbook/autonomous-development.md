# Direct development operating model

Owner-authorized autonomous implementation and merge, 2026-12-15. Use conventional GitHub branches and PRs; no custom orchestration infrastructure.

1. Resume existing approved work first. Read relevant requirements, acceptance IDs, ADRs and skills; reuse verified context unless changed. Check dependencies, active writers and overlapping files. Maintain one implementation PR per application or website track. Reconcile non-conflicting head changes; stop on unresolved conflicts or ownership ambiguity. Use non-force updates.
2. Implement approved scope directly, including tests and traceability. Commit coherent increments and update PR evidence. Routine decisions within accepted designs need no further approval.
3. Verify applicable checks on the exact latest head. Diagnose failures and continue while meaningful progress is possible within execution and budget limits; escalate repeated failures without progress. Never weaken checks or security.
4. Perform technical self-review against the definition of done. Resolve material findings and review threads. Merge autonomously only when all applicable acceptance and quality gates are satisfied, required CI is green on the current head, the branch is current and mergeable, and no explicit hold or unresolved blocker exists. Recheck head and base immediately before merge; use expected-head protection and never bypass repository rules. No human PR approval is required for approved scope.
5. Verify merge result and reconcile backlog. If interrupted, update the PR with head SHA, completed and outstanding criteria, CI evidence and next action. Resume via an authorized execution; never imply background execution without one.

## Authority
Human decisions remain necessary for material business ambiguity, ESG methodology/factors/licensing, changes to accepted architecture or IAM/security policy, paid services, provisioning, destructive operations, production deployment and governance changes. Implementing an accepted design is not a policy change. Preserve USD20/month combined cloud budget and USD10 GCP evaluation threshold; paid unattended execution requires a separately approved cap. Respect explicit holds and denied permissions.

## Scheduling
Existing development tasks remain paused until separately authorized to resume. Keep one task per track and avoid overlapping writers. No new orchestration infrastructure.

## Current delivery priority (2027-01-01)

The [UX-13 acceptance record](../../docs/ux/validation/baseline-acceptance-2027-01-01.md) records owner acceptance and explicit application development resumption. After guarded merge, prioritise M1 F01 #54/#55 readiness and dependency-ready implementation under the existing roadmap. Existing safety/maintenance work remains permitted. ESG research proceeds independently of UX; website is independent. Use ordinary branches and focused PRs, one active UX writer per overlapping artefact; no scheduler changes or custom coordination machinery. Prototype review is not approval of production architecture, methodology, regulatory applicability or IAM policy. All existing merge, security, CI and spending gates remain unchanged.

## Routine merge approval clarification (2027-01-02)
Owner reconfirmed that routine manual PR approval is not required for approved implementation scope. Legacy application issue delivery boilerplate (#54–#75) has been reconciled. Applicable acceptance, technical self-review, exact-head required CI, current base, security, branch protection, unresolved review and explicit substantive governance holds remain binding. This does not waive practitioner, licensing, material business/security policy, provisioning, spending or deployment decisions. Domain persistence slices may prepare owning-context integration under #56 while #54/#55 remain open; no authenticated endpoints or user access until their applicable end-to-end controls are reviewed.
