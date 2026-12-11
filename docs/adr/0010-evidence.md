# ADR-0010: Evidence storage
Status: Proposed
Date: 2026-12-11
Decision owner: project owner
## Context
Private files, immutable provenance and scanning.
## Options considered
Database blobs; public storage; private object storage.
## Proposed decision
Private Google Cloud Storage candidate with tenant-scoped opaque object IDs, metadata/checksum in PostgreSQL, quarantine and malware scan before availability, short-lived authorized downloads. Stage files before committing metadata; reconcile orphan objects.
## Consequences and tradeoffs
Separate storage lifecycle and database transactions; scanner cost and retention/residency unresolved.
## Verification and rollout
Test unauthorized access, expired links, scan failure, deletion/hold and orphan recovery. No public bucket; avoid logging signed URLs.
## Open questions
Human review required. Current versions, provider terms and pricing not verified; no implementation or provisioning authorized by this ADR alone.
