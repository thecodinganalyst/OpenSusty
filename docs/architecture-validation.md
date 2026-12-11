# Architecture validation backlog
Proposed spikes, no execution yet.
| ID | Validation | Exit |
|---|---|---|
| AV-01 | Java/Boot/Modulith compatibility | supported versions and reproducible build |
| AV-02 | Refine/Ant Design onboarding prototype | keyboard/mobile usability and license review |
| AV-03 | PostgreSQL provider and pool | region, backups, connection limits, pricing and restore |
| AV-04 | OIDC provider | issuer/audience, PKCE, invitations, federation and cost |
| AV-05 | Tenant isolation and RLS | threat model, composite constraints, pool-safe negative tests |
| AV-06 | Revision and release concurrency | race tests, lock order, atomic audit |
| AV-07 | Durable events on scale-to-zero | crash/replay and recovery trigger |
| AV-08 | Evidence storage and scanner | quarantine, authorized download, retention and cost |
| AV-09 | PDF/CSV renderer | semantic reproducibility, accessibility, injection and license |
| AV-10 | Cloud cost and deployment | budget model, limits, retention, WIF and rollback |
| AV-11 | CI quality gates | executable CHK register and scenario traceability |
Cost model: database base/compute/storage/backup + Cloud Run requests/CPU/memory + object storage/operations/egress + registry storage + hosting + identity + logs/scanning. Estimate idle, demo and active workloads using current provider prices before provisioning. No monthly cost guarantee. Budget alerts are not hard spending caps.
Sequence: owner review ADRs -> verify versions/provider decisions -> engineering skills/checks PR -> foundation with local tests -> controlled cloud provisioning after explicit approval. Track unresolved decisions in ADRs and discovery gap register.
