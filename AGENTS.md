# OpenSusty agent instructions

Implement approved work directly. Resume existing PRs, reuse verified context, and prioritize working code and tests over repeated planning. Routine technical decisions within accepted designs are delegated to the implementing agent.

Read the relevant [engineering playbook](engineering/playbook/README.md), [business requirements](docs/feature-catalogue.md), acceptance scenarios, ADRs and applicable skills/checks. Inspect current code and branch before editing. Preserve unrelated work, tenant isolation, audit lineage and test integrity. For IAM use docs/iam/README.md, ADR-0016 and CHK-13.

Commit focused, testable changes; run applicable checks, correct failures, update traceability and PR evidence. GitHub Actions is an acceptable primary test environment. Follow the [direct development operating model](engineering/playbook/autonomous-development.md) through completion and merge when its gates pass. Do not bypass branch protections.

If interrupted, record the latest SHA, completed work, remaining acceptance criteria, CI links and next action in the PR; resume through an authorized execution. Escalate genuine blockers or material changes to approved requirements, architecture, security policy or budget. Never claim unexecuted tests or ongoing background work.

No production deployment, destructive operations, secret exposure, paid upgrades or provisioning without explicit authorization. Combined cloud budget USD20/month; GCP evaluation threshold USD10.

Current delivery priority: [roadmap](docs/product-backlog.md), following [UX-13 baseline acceptance and resumption](docs/ux/validation/baseline-acceptance-2027-01-01.md), 2027-01-01 SGT. Start with dependency/readiness review #54/#55 and implement approved, dependency-ready slices; continue independent research, preserve security, legal/licensing and practitioner gates and existing CI. No new automation or provisioning implied.
