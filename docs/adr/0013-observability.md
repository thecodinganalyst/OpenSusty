# ADR-0013: Observability
Status: Accepted (direction; validation gates remain)
Date: 2026-12-11
Decision owner: project owner
## Context
Diagnose jobs and requests without exposing ESG evidence.
## Options considered
External SaaS; cloud-native logs and metrics.
## Proposed decision
Spring Boot Actuator, Micrometer, structured logs with correlation IDs, cloud-native logging/monitoring initially; restrict actuator endpoints; trace context propagation.
## Consequences and tradeoffs
Low operational complexity; audit records separate from diagnostic logs; avoid high-cardinality tenant labels and sensitive payloads.
## Verification and rollout
Health/readiness, error/latency, calculation failures, event backlog and cost alerts; define SLOs before release.
## Open questions
Owner accepted architectural direction 2026-12-11. Candidate components and validation gates remain open; no cloud provisioning authorized.
