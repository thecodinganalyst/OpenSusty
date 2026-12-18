# OpenSusty agent instructions

Implement approved work directly. Resume existing PRs, reuse verified context, and prioritize working code and tests over repeated planning. Routine technical decisions within accepted designs are delegated to the implementing agent.

Read the relevant [engineering playbook](engineering/playbook/README.md), [business requirements](docs/feature-catalogue.md), acceptance scenarios, ADRs and applicable skills/checks. Inspect current code and branch before editing. Preserve unrelated work, tenant isolation, audit lineage and test integrity. For IAM use docs/iam/README.md, ADR-0016 and CHK-13.

Commit focused, testable changes; run applicable checks, correct failures, update traceability and PR evidence. GitHub Actions is an acceptable primary test environment. Follow the [direct development operating model](engineering/playbook/autonomous-development.md) through completion and merge when its gates pass. Do not bypass branch protections.

If interrupted, record the latest SHA, completed work, remaining acceptance criteria, CI links and next action in the PR; resume through an authorized execution. Escalate genuine blockers or material changes to approved requirements, architecture, security policy or budget. Never claim unexecuted tests or ongoing background work.

No production deployment, destructive operations, secret exposure, paid upgrades or provisioning without explicit authorization. Combined cloud budget USD20/month; GCP evaluation threshold USD10.

Current delivery priority: [UX design-first checkpoint](docs/ux/README.md) and [roadmap](docs/product-backlog.md). Start dependency-ready UX design/prototype issues before new production features; keep research independent and preserve existing safeguards. User-facing implementation requires accepted UX evidence and explicit resumption after UX-13. Essential maintenance remains permitted. No new automation or provisioning implied.
