# ADR-0010: Evidence storage
Status: Accepted (direction; validation gates remain)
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
Owner accepted architectural direction 2026-12-11. Candidate components and validation gates remain open; no cloud provisioning authorized.
