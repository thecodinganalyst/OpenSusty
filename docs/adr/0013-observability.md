# ADR-0013: Observability
Status: Proposed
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
Human review required. Current versions, provider terms and pricing not verified; no implementation or provisioning authorized by this ADR alone.
