# ADR-0011: Hosting and deployment
Status: Proposed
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
Human review required. Current versions, provider terms and pricing not verified; no implementation or provisioning authorized by this ADR alone.
