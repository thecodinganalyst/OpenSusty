# ADR-0009: Domain events and consistency
Status: Proposed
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
Human review required. Current versions, provider terms and pricing not verified; no implementation or provisioning authorized by this ADR alone.
