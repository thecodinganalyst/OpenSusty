# ADR-0002: Repository structure
Status: Proposed
Date: 2026-12-11
Decision owner: project owner
## Context
Coordinated business changes and shared documentation.
## Options considered
Separate repos; monorepo.
## Proposed decision
Monorepo with backend/, frontend/, infra/, docs/, engineering/, playbook/ and knowledge/. Separate build artifacts and path-aware CI with full regression gate.
## Consequences and tradeoffs
Atomic cross-stack changes; CI path filters must not skip shared contracts.
## Verification and rollout
Preserve existing docs; establish reproducible local setup and lockfiles.
## Open questions
Human review required. Current versions, provider terms and pricing not verified; no implementation or provisioning authorized by this ADR alone.
