# Staged provisioning (operator reviewed; not executed)

1. Confirm project, USD billing account, Free Supabase slot and budget approval. Create project and enable APIs with bootstrap.py.
2. Establish the project-filtered budget before workload resources. Review budget delivery before enabling paid workloads.
3. Apply state-bootstrap and identity-bootstrap separately as the authorized operator; retain separate state prefixes. Configure protected evaluation environment.
4. Review a foundation plan. Initial registry, secret metadata and runtime identity must exist before Cloud Run creation. A structural split into independent Terraform roots is required before automated apply; do not use routine targeted applies.
5. Populate secret versions outside Terraform. Build and push an immutable image; verify digest and protect deployed/rollback tags.
6. Create Cloud Run only after aggregate service scaling, ingress/authentication and budget delivery are resolved. Deployment identity receives repository writer, runtime service-account user and service-scoped Run developer permissions only. No secret payload access or Terraform state access is granted to this identity. Separate infrastructure plan/apply identities are pending.
7. Verify smoke tests, denied access, rollback and billing notifications. Do not enable public traffic before application IAM and security readiness.

No stage has been executed. The initial deployment IAM bindings are in deployment-access.tf; they require the bootstrap identity to exist. Operator retains responsibility for initial provisioning. No project-wide Editor/Owner grant to CI.

## Root split implemented
Main infra root owns registry, runtime identity, evidence, budget and secret metadata. `infra/workload` owns Cloud Run and service-scoped deployment IAM. Initialize workload with a distinct GCS prefix `evaluation/workload`. Foundation must be applied first by approved operator, then secret versions and immutable image verified. Budget-first delivery remains pending; no apply authorized.
