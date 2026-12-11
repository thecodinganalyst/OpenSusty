# ADR-0005: Database and persistence
Status: Accepted (direction; validation gates remain)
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
Owner accepted architectural direction 2026-12-11. Candidate components and validation gates remain open; no cloud provisioning authorized.
