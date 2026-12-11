# ADR-0003: Backend stack
Status: Accepted (direction; validation gates remain)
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
Owner accepted architectural direction 2026-12-11. Candidate components and validation gates remain open; no cloud provisioning authorized.

## Version policy
Latest stable compatible Spring release at scaffolding, pinned via BOM. Candidate Spring Boot 4.2.0 and Modulith 2.2.0 GA, announced 2026-11-19; verify latest patch and build compatibility before use. https://spring.io/blog/2026/11/19/spring-boot-4-2-0-available-now/ ; https://spring.io/blog/2026/11/19/spring-modulith-2-2-ga-2-1-3-and-2-0-10-released/ . No snapshots.
