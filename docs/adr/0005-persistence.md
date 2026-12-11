# ADR-0005: Database and persistence
Status: Proposed
Date: 2026-12-11
Decision owner: project owner
## Context
Relational integrity, versioned records, transactional approval.
## Options considered
PostgreSQL; document DB; embedded DB.
## Proposed decision
PostgreSQL with Flyway migrations, JPA for ordinary persistence and explicit SQL where justified. Numeric precision defined per quantity/factor/result, no floating-point authoritative values.
## Consequences and tradeoffs
Managed PostgreSQL preferred; schema constraints and indexes required; no automatic schema update in production.
## Verification and rollout
Test with real PostgreSQL via Testcontainers; migration and backup restore tests; provider/version selected before deployment.
## Open questions
Human review required. Current versions, provider terms and pricing not verified; no implementation or provisioning authorized by this ADR alone.
