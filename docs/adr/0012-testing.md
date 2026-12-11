# ADR-0012: Testing frameworks
Status: Accepted (direction; validation gates remain)
Date: 2026-12-11
Decision owner: project owner
## Context
86 business specs and 13 invariants.
## Options considered
Mocks only; layered tests.
## Proposed decision
JUnit 5, AssertJ, Spring Boot Test, Testcontainers PostgreSQL, ArchUnit or Modulith verification; Vitest and React Testing Library; Playwright browser journeys. Exact versions after compatibility review.
## Consequences and tradeoffs
Real DB tests cost CI time; separate fast PR and comprehensive release suites without skipping security gates.
## Verification and rollout
Map exact scenario IDs to test paths; synthetic fixtures, controlled time, no production data; CI reports and negative tests.
## Open questions
Owner accepted architectural direction 2026-12-11. Candidate components and validation gates remain open; no cloud provisioning authorized.
