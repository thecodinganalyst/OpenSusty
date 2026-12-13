# Cloud foundation — validation only

No cloud resources have been provisioned. Merging this foundation does not authorize apply or deployment.

## Roots and setup order
- [Bootstrap runbook](bootstrap.md): adopt the existing `opensusty` project, verify ownership/status/billing, activate APIs only after approval, and check Supabase Free availability.
- `infra/budget-bootstrap`: isolated USD 10 evaluation budget, applied before other resource roots.
- [State and identity](state-bootstrap.md): private state bucket and restricted GitHub WIF.
- [Staged provisioning](provisioning.md): foundation registry, runtime identity, secret metadata and private evidence storage; then secret versions and image; then workload root.
- Each of the five Terraform roots pins Google provider 6.50.0. CI uses readonly lockfiles. Review intentional upgrades separately.

## Verification
CI validates each Terraform root without cloud credentials, runs bootstrap and static policy tests, and builds the backend once with pinned Maven. The verified JAR is packaged in the runtime image and smoke-tested with synthetic PostgreSQL, health endpoints and denied unauthenticated API access. This infrastructure change follows ADR-0011 and ADR-0015; CHK-12 remains a deployment gate. Local checks for this change: `python3 -m unittest discover -s infra -p 'test_*.py'` passed; Terraform validation and formatting were not run because Terraform is unavailable in the local environment. CI Terraform verification remains required.

## Deployment blockers (focused follow-ups under thecodinganalyst/OpenSusty#76)
- FinOps: USD 10 evaluation budget and USD 20 combined ceiling; alerts are not hard caps. Verify budget delivery/intervention, policy checks and aggregate Cloud Run instance cap. Provider 6.50.0 supports revision max 2, not a service-wide cap.
- Identity/state: separate scoped plan/apply identities, protected GitHub `evaluation` environment, live WIF denial tests, state access and recovery. Existing WIF trust conditions are unchanged.
- Data/hosting: Supabase Free Singapore session-pooler TLS/JDBC, secure secret rotation, Firebase association/hosting/TLS/rollback, immutable image handling, registry cleanup dry-run and live verification.
- Security: internal-only ingress until approved authentication design; synthetic data only until IAM and evidence-security readiness.

No automatic apply, public traffic, paid Supabase upgrade or production data is authorized.
