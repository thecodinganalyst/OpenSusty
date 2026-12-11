# ADR-0015: Cloud cost controls
Status: Proposed (budget amounts and automated response require owner approval)
Date: 2026-12-11
Use a dedicated GCP project and project-scoped billing alerts; separate Supabase Free organisation if eligible. Evaluation target USD 0–5/month, proposed GCP budget USD 10/month; paid pilot separate approval, USD 25–40 estimate and USD 50 combined planning ceiling. Not guaranteed caps. No paid upgrades or provisioning without explicit approval. See [cost model](../hosting-cost.md) and [FinOps playbook](../../engineering/playbook/finops.md). Google billing data delayed; do not automatically unlink billing or delete evidence. Prefer reversible workload restrictions. Test controls before deployment.
