# ADR-0002: Repository structure
Status: Accepted (direction; validation gates remain)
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
Owner accepted architectural direction 2026-12-11. Candidate components and validation gates remain open; no cloud provisioning authorized.
