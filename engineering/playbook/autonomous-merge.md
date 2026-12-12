# Autonomous merge governance
Status: proposed implementation policy; owner agreed in principle 2026-12-12. NOT ACTIVE. AGENTS.md and existing human merge gate remain authoritative until explicit activation following evidence and reviewed policy changes.

## Authority and risk
Routine documentation, tests, bounded bug fixes, behaviour-preserving refactors and approved feature implementations may eventually qualify. Backward-compatible APIs require contract checks; additive database migrations require migration and recovery verification. Unknown or mixed risk fails closed. Human approval remains mandatory for new requirements, ESG methodology/factors/licensing, architecture, IAM/security, paid services, provisioning, destructive operations, production deployment, and changes to governance, CI gates, reviewer configuration or merge controls. Paths alone cannot establish risk. Never self-approve.

## Required evidence (all mandatory)
- Approved issue, acceptance IDs, reviewed scope and dependency completion; exact changed-file inventory and semantic risk classification.
- Exclusive durable lease, current base and exact head SHA; no conflicting work, hold, unresolved review or stale evidence.
- All required checks successful on current head and applicable merge result; no skipped required checks, test weakening, or bypass.
- Independent reviewer distinct from implementing agent, trusted identity and exact-head review attestation; no unresolved findings. Security and dependency checks appropriate to change.
- Verified cost limits, permissions, protected branch rules and merge eligibility. No administrator bypass.
- Merge operation must bind expected head SHA; recheck evidence and ownership immediately before merge. If state changes, stop and reassess. Record decision, evidence, reviewer, head, merge SHA and outcome durably. Verify main after merge; stop on unexpected result.

## Rollout
1. Review this policy; existing manual gate remains.
2. Implement durable ownership and recovery, then a pure eligibility evaluator with negative fixtures (missing/stale checks, unknown risk, self-review, policy changes, hold, stale lease, conflicts).
3. Verify actual branch protections and independent reviewer identity/permissions, dispatch costs and supported merge API. Test rejection and race scenarios. Do not weaken existing protections.
4. Pilot in shadow mode: compare eligibility decision to human review; record discrepancies and remediation. No autonomous merge.
5. Owner reviews pilot evidence and explicitly activates bounded low-risk merge policy through a protected PR updating AGENTS.md and operating model; reconcile interim automation instructions. Activation requires enforced controls, not merely a prompt. Expand categories only through human-reviewed policy changes.

## Operations
Daily digest for routine merges; immediate escalation for decisions, high risk, repeated failure or control uncertainty. Two repair attempts per unchanged failure class; never bypass gates. Repository-wide hold and revocation must stop new merges. No new paid resources or permissions authorized by this policy. Existing budget limits apply.
