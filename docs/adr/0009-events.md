# ADR-0009: Domain events and consistency
Status: Accepted (direction; validation gates remain)
Date: 2026-12-11
Decision owner: project owner
## Context
Durable invalidation without distributed infrastructure.
## Options considered
Broker; in-memory only; transactional publication registry/outbox.
## Proposed decision
Synchronous transactional commands for critical invariants; durable local event publication using compatible Spring Modulith registry or explicit outbox after spike. Idempotent consumers, retry and recovery. No broker initially.
## Consequences and tradeoffs
Eventual projections allowed, but approval/publication must synchronously recheck authoritative dependency versions under appropriate locking.
## Verification and rollout
Define deterministic lock order or serializable retry for concurrent revision/release; test race, crash and replay. Cloud Run scale-to-zero requires explicit recovery trigger; no reliance on always-running polling.
## Open questions
Owner accepted architectural direction 2026-12-11. Candidate components and validation gates remain open; no cloud provisioning authorized.
