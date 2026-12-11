# Proposed application architecture
Draft 2026-12-11. ADR-0001–0014 directions accepted by owner 2026-12-11; candidate selections and validation gates remain. ADR-0015 cost thresholds proposed.
```mermaid
flowchart TD
 U[Browser] --> FE[React SPA / Firebase Hosting]
 U --> ID[Managed OIDC provider]
 FE --> API[Spring Boot REST / Cloud Run]
 API --> DB[PostgreSQL]
 API --> OBJ[Private GCS]
 API --> OBS[Cloud logging and monitoring]
 CI[GitHub Actions / WIF] --> AR[Artifact Registry]
 AR --> API
 CI --> FE
 TF[Terraform] --> API
 TF --> OBJ
```
Backend modules mirror nine bounded contexts; each exposes application contracts, owns persistence and enforces domain rules. Shared kernel limited to stable value types; no shared mutable entities. Cross-context orchestration uses explicit interfaces and conceptual events. Critical approval/release transactions revalidate current dependencies; async events are not authorization.
Deployment: separate dev/test/prod configuration, local PostgreSQL and synthetic data, managed production candidates. Browser obtains OIDC tokens and calls API over TLS; CORS exact origins; no secrets in frontend. Private evidence upload quarantine and scanning; signed access only after authorization. CI builds immutable artifacts, tests before deployment; Terraform manages infrastructure and least privilege. No actual services provisioned.
## ADR index
| ADR | Topic |
|---|---|
| 0001 | [modular-monolith](adr/0001-modular-monolith.md) |
| 0002 | [repository](adr/0002-repository.md) |
| 0003 | [backend](adr/0003-backend.md) |
| 0004 | [frontend](adr/0004-frontend.md) |
| 0005 | [persistence](adr/0005-persistence.md) |
| 0006 | [tenancy](adr/0006-tenancy.md) |
| 0007 | [identity](adr/0007-identity.md) |
| 0008 | [api](adr/0008-api.md) |
| 0009 | [events](adr/0009-events.md) |
| 0010 | [evidence](adr/0010-evidence.md) |
| 0011 | [deployment](adr/0011-deployment.md) |
| 0012 | [testing](adr/0012-testing.md) |
| 0013 | [observability](adr/0013-observability.md) |
| 0014 | [reports](adr/0014-reports.md) |
## Acceptance gates
Owner has reviewed architectural directions; verify stable versions and compatibility, provider pricing/regions/terms, identity provider and database selection, threat model and tenant isolation, event recovery and report renderer spikes. Record accepted ADRs explicitly before implementing affected decisions. No production release until discovery gaps and security gates satisfied.

[FinOps ADR](adr/0015-finops.md) | [Hosting cost model](hosting-cost.md)

## Enterprise IAM extension
See [ADR-0016](adr/0016-enterprise-iam.md) and [IAM design](iam/README.md). OIDC authentication and inbound SCIM 2.0 provisioning remain within the IAM module; P0 core IAM, P1 enterprise provisioning/federation.
