# Staged provisioning (operator reviewed; not executed)

1. Verify the existing `opensusty` project is ACTIVE, directly owned by the operator and linked to the selected open USD billing account. Do not create, rename or relink it. Confirm the Supabase Free slot. Enable APIs only through the approved bootstrap command.
2. Plan and apply the isolated `budget-bootstrap` root first; verify real alert delivery and response ownership. No workload resources proceed until this is demonstrated.
3. Apply state-bootstrap separately, migrate initial local states to distinct remote prefixes, and apply identity-bootstrap as a separate owner-reviewed plan. Configure the protected GitHub `evaluation` environment; existing trust conditions remain unchanged.
4. Review a foundation plan. Initial registry, secret metadata and runtime identity must exist before Cloud Run creation. A structural split into independent Terraform roots is required before automated apply; do not use routine targeted applies.
5. Populate Secret Manager versions outside Terraform. Future GitHub environment variables are `GCP_PROJECT_ID`, `GCP_REGION`, `GCP_WORKLOAD_IDENTITY_PROVIDER` and `GCP_DEPLOYMENT_SERVICE_ACCOUNT`; Google authentication uses WIF, with no GitHub service-account key secret. The database secret names are `DATABASE_URL`, `DATABASE_USER` and `DATABASE_PASSWORD` in GCP Secret Manager only. Build and push an immutable image; verify digest and protect deployed/rollback tags.
6. Create Cloud Run only after aggregate service scaling, ingress/authentication and budget delivery are resolved. Deployment identity receives repository writer, runtime service-account user and service-scoped Run developer permissions only. No secret payload access or Terraform state access is granted to this identity. Separate infrastructure plan/apply identities are pending.
7. Verify smoke tests, denied access, rollback and billing notifications. Do not enable public traffic before application IAM and security readiness.

No stage has been executed. The initial deployment IAM bindings are in deployment-access.tf; they require the bootstrap identity to exist. Operator retains responsibility for initial provisioning. No project-wide Editor/Owner grant to CI.

## Root split implemented
`infra/budget-bootstrap` owns the project-scoped USD 10 budget. Main `infra` root owns registry, runtime identity, evidence and secret metadata. `infra/workload` owns Cloud Run and service-scoped deployment IAM. All roots use distinct GCS prefixes. Foundation must be applied only after budget delivery and state/IAM gates are verified, then secret versions and an immutable image must be reviewed. No apply is authorized by this change.
