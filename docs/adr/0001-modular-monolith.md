# ADR-0001: Architectural style
Status: Proposed
Date: 2026-12-11
Decision owner: project owner
## Context
Nine contexts, small team, transactional integrity.
## Options considered
Microservices; unstructured monolith; modular monolith.
## Proposed decision
Modular monolith with explicit public module APIs and dependency tests. Keep domain logic independent of transport and persistence where practical.
## Consequences and tradeoffs
One backend deployment; simpler transactions and cost; scale together initially. Extract only with measured need.
## Verification and rollout
Verify module graph, no cross-module repository access; resolve governance dependency cycles through application orchestration.
## Open questions
Human review required. Current versions, provider terms and pricing not verified; no implementation or provisioning authorized by this ADR alone.
