# ADR-0003: Backend stack
Status: Proposed
Date: 2026-12-11
Decision owner: project owner
## Context
Java familiarity, deterministic decimal calculations, mature security and persistence.
## Options considered
Spring Boot Java; Node/TypeScript; Python.
## Proposed decision
Java 21 LTS, Spring Boot supported stable release, Maven wrapper, Spring MVC, Spring Security, Spring Data JPA. Evaluate Spring Modulith for module verification/events; no reactive stack without demonstrated need.
## Consequences and tradeoffs
Blocking relational workload fits MVC; mature libraries; JVM memory/cold start must be measured.
## Verification and rollout
Verify supported Boot/Modulith compatibility and dependency versions before scaffolding; BigDecimal and explicit rounding policy.
## Open questions
Human review required. Current versions, provider terms and pricing not verified; no implementation or provisioning authorized by this ADR alone.
