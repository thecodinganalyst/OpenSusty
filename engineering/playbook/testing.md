# Testing strategy
Unit tests: deterministic calculations, units, rounding, invariants, decision tables and state transitions.
Integration tests: persistence, migrations, authorization, tenant isolation, transactions, concurrency, idempotency, imports, evidence and revision invalidation.
Contract tests: API schemas and external adapters. End-to-end tests: critical user journeys, accessibility and report outputs. Business regression: trace 86 specifications to test IDs; deferred paths explicit, no false coverage claim.
Use synthetic fixtures and pinned factor/method versions; never use production personal data. Test missing, zero, estimated, incompatible units, unauthorized access, stale revisions and failures. Control time and randomness; isolate test tenants; avoid arbitrary sleeps. Fix flaky root causes, do not hide failures with retries.
Prefer tests before or alongside implementation. Run focused checks locally and required suite in CI; record commands, outcomes and skipped checks. Coverage thresholds and frameworks selected later; coverage alone is not correctness. A defect fix should add a regression test where feasible.
