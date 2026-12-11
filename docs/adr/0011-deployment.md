# ADR-0011: Hosting and deployment
Status: Accepted (direction; validation gates remain)
Date: 2026-12-11
Decision owner: project owner
## Context
Side project cost, Singapore-first, reproducibility.
## Options considered
VM; Kubernetes; managed serverless.
## Proposed decision
Candidate GCP Cloud Run backend in asia-southeast1, static frontend Firebase Hosting, private GCS, Artifact Registry, Terraform, GitHub Actions OIDC/WIF. Evaluate Supabase PostgreSQL Singapore vs Cloud SQL using actual pricing, connection mode and residency; prefer Supabase for initial low-cost evaluation if suitable.
## Consequences and tradeoffs
Scale-to-zero backend, cold starts and database connection limits; free tiers not guaranteed; no resource provisioning yet.
## Verification and rollout
Budget alerts, max instances, pool limits, artifact retention, separate environments, health/readiness, rollback, scheduled job trigger and backup restore. Verify current pricing and service regions before acceptance.
## Open questions
Owner accepted architectural direction 2026-12-11. Candidate components and validation gates remain open; no cloud provisioning authorized.

## Owner direction
Supabase preferred PostgreSQL provider; Free evaluation subject to available project slot, Singapore region and connection validation. Paid upgrade requires approval. See ADR-0015 and hosting cost model.
