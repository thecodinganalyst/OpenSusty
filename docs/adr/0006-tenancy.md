# ADR-0006: Multi-tenancy
Status: Proposed
Date: 2026-12-11
Decision owner: project owner
## Context
Tenant isolation with shared low-cost infrastructure.
## Options considered
Database per tenant; schema per tenant; shared schema.
## Proposed decision
Shared schema with tenant_id on tenant-owned records, tenant-scoped unique keys and composite foreign keys where applicable. Explicit tenant context from verified membership; tenant-aware repositories and service authorization. Evaluate PostgreSQL RLS as defense in depth before production; do not assume ORM filters suffice.
## Consequences and tradeoffs
Lower cost, higher isolation discipline; platform reference data separate from tenant data; platform admin cannot implicitly read tenant evidence.
## Verification and rollout
Negative tests for every access path, jobs and exports; if RLS adopted use non-owner runtime role, transaction-local context and pooled connection tests. No production until isolation design reviewed.
## Open questions
Human review required. Current versions, provider terms and pricing not verified; no implementation or provisioning authorized by this ADR alone.
