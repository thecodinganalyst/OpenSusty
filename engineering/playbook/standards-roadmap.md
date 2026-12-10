# Technology-specific standards roadmap
Draft principles only; elaborate after stack ADRs.
| Area | Initial rule | Later decision |
|---|---|---|
| Backend | explicit domain boundaries, transactions, validation, typed errors | language/framework, API conventions |
| Frontend | accessible, responsive, consistent guided workflows; server authorization authoritative | framework, design system, state management |
| Database | versioned migrations, constraints, tenant scoping, decimal quantities, immutable revisions | engine, migration tooling, indexes |
| DevOps | reproducible builds, least privilege CI, environment separation, reviewed deployment | hosting, IaC, pipelines, rollback |
| Observability | structured correlation IDs, actionable errors, no sensitive logs | metrics, tracing, alerting, SLOs |
No commands or checks are assumed available until toolbox verification.
