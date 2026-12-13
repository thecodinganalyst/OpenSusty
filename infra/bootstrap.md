# Cloud bootstrap runbook (evaluation only)

Configuration and owner-operated instructions only; no cloud changes have been made. Project `opensusty` already exists and must not be recreated, renamed, or relinked. The USD 10 GCP evaluation budget and USD 20 combined ceiling are alerts, not hard spending caps. Synthetic data only; no production data or public ingress.

## 1. Prerequisites and existing project checks

Use an owner-controlled terminal. Install gcloud and Terraform 1.14.4, authenticate with `gcloud auth login` and `gcloud auth application-default login`, and confirm the intended billing account is open, uses USD, and is authorized for this project. In the Supabase dashboard, confirm that a Free project slot is available; if not, stop without upgrading.

Set the known project ID and enter the billing account ID locally:

```sh
export PROJECT_ID=opensusty
read -r -p "Billing account ID: " BILLING_ACCOUNT
python3 infra/bootstrap.py --project "$PROJECT_ID" --billing-account "$BILLING_ACCOUNT"
```

This is a read-only preflight. It requires the exact returned project ID, `ACTIVE` lifecycle state, the active gcloud account as a direct project `roles/owner` member, and an enabled billing link to the selected open billing account. It does not rely on the project display name. It stops on any mismatch and never creates, renames, or links a project. The billing account API does not provide a currency field, so the owner must verify USD in the Cloud Billing console; the script does not claim to verify it. Confirm this and Supabase Free capacity before the separate API activation step:

```sh
python3 infra/bootstrap.py --project "$PROJECT_ID" --billing-account "$BILLING_ACCOUNT" --execute
```

The script asks for the exact project ID and enables the listed Google APIs only. It does not configure billing, create workloads, or apply Terraform. Stop on any unexpected state; do not fix a mismatch by changing the existing project or billing link.

## 2. Establish the budget before other resources

`infra/budget-bootstrap` is isolated so the owner can review and apply the USD 10 project-scoped budget before state storage or workloads. No budget is a hard cap, and delivery/intervention must be verified before proceeding. Keep plans outside the repository:

```sh
terraform -chdir=infra/budget-bootstrap init -backend=false -lockfile=readonly
terraform -chdir=infra/budget-bootstrap plan \
  -out="$HOME/opensusty-budget.tfplan" \
  -var="project_id=$PROJECT_ID" \
  -var="billing_account=$BILLING_ACCOUNT"
```

Review the saved plan, billing currency, project filter, USD 10 amount and alert thresholds. Apply only that exact reviewed plan, with owner approval:

```sh
terraform -chdir=infra/budget-bootstrap apply "$HOME/opensusty-budget.tfplan"
```

Verify the billing administrators receive actual notifications and agree on a manual response. The Terraform budget has no configured Pub/Sub handler, synthetic alert test, or automated freeze. Do not proceed to workloads until notification delivery and response ownership are demonstrated. Keep the local state out of version control and protect it; after the state bucket exists, migrate this root to its own GCS prefix as described below.

## 3. Create and configure separate remote state

Review and apply `infra/state-bootstrap` as a separate owner-operated plan to create the private, versioned state bucket. It uses `project_id` for its bucket name and `asia-southeast1` for location. Keep its initial state out of version control, then migrate it and the budget root to distinct GCS prefixes. Do not share prefixes between roots:

```sh
terraform -chdir=infra/state-bootstrap init -backend=false -lockfile=readonly
terraform -chdir=infra/state-bootstrap plan \
  -out="$HOME/opensusty-state.tfplan" -var="project_id=$PROJECT_ID"
# Review the plan before the separately approved apply.
terraform -chdir=infra/state-bootstrap apply "$HOME/opensusty-state.tfplan"
terraform -chdir=infra/state-bootstrap init -migrate-state \
  -backend-config="bucket=${PROJECT_ID}-terraform-state" \
  -backend-config="prefix=evaluation/state-bootstrap"

terraform -chdir=infra/budget-bootstrap init -migrate-state \
  -backend-config="bucket=${PROJECT_ID}-terraform-state" \
  -backend-config="prefix=evaluation/budget-bootstrap"
```

Initialize each remaining root only after the bucket exists, then plan and apply each as a separately reviewed stage with its own prefix:

| Root | Prefix |
|---|---|
| `infra/identity-bootstrap` | `evaluation/identity-bootstrap` |
| `infra` | `evaluation/foundation` |
| `infra/workload` | `evaluation/workload` |

Use `terraform init -backend-config="bucket=${PROJECT_ID}-terraform-state" -backend-config="prefix=<table-prefix>"` per root. Then run and review a separate `terraform plan -out="$HOME/<root>.tfplan" -var="project_id=$PROJECT_ID"` before any independently approved `terraform apply "$HOME/<root>.tfplan"`. Add the immutable `image` digest variable for the workload plan. Back up and review any state migration before proceeding. State access remains owner-operated until scoped plan/apply identities and recovery are implemented. Never put credentials or secret payloads in backend configuration, plans, Git, or chat.

The order and separate plans are:

```sh
terraform -chdir=infra/identity-bootstrap init \
  -backend-config="bucket=${PROJECT_ID}-terraform-state" \
  -backend-config="prefix=evaluation/identity-bootstrap" -lockfile=readonly
terraform -chdir=infra/identity-bootstrap plan \
  -out="$HOME/opensusty-identity.tfplan" \
  -var="project_id=$PROJECT_ID" -var="name_prefix=opensusty"
# Review and approve this plan before applying it.

terraform -chdir=infra init \
  -backend-config="bucket=${PROJECT_ID}-terraform-state" \
  -backend-config="prefix=evaluation/foundation" -lockfile=readonly
terraform -chdir=infra plan \
  -out="$HOME/opensusty-foundation.tfplan" \
  -var="project_id=$PROJECT_ID" -var="name_prefix=opensusty"
# Review and approve this plan before applying it.

read -r -p "Immutable workload image digest: " IMAGE_DIGEST
terraform -chdir=infra/workload init \
  -backend-config="bucket=${PROJECT_ID}-terraform-state" \
  -backend-config="prefix=evaluation/workload" -lockfile=readonly
terraform -chdir=infra/workload plan \
  -out="$HOME/opensusty-workload.tfplan" \
  -var="project_id=$PROJECT_ID" -var="name_prefix=opensusty" \
  -var="image=$IMAGE_DIGEST"
# Review and approve this plan after foundation, secrets, and image are ready.
```

Apply each saved plan only after its individual owner review and all gates above are met. These commands are preparation, not executed or authorized operations.

## 4. WIF and identity boundaries

Review the `identity-bootstrap` plan separately. Its trust remains restricted to immutable repository and owner IDs, `refs/heads/main`, the `evaluation` environment subject, and `workflow_dispatch`. Do not loosen these claims or enable a deployment workflow in this change. The federation identity has no project-wide Owner/Editor grant; plan/apply identities and their least-privilege scopes are not yet implemented. Protect the GitHub `evaluation` environment with required reviewers before any future apply workflow, and test that foreign repository, ref, and environment claims are denied.

For a future protected GitHub `evaluation` environment, the intended variable names are:

- `GCP_PROJECT_ID`
- `GCP_REGION`
- `GCP_WORKLOAD_IDENTITY_PROVIDER`
- `GCP_DEPLOYMENT_SERVICE_ACCOUNT`

These are configuration names only; they are not yet configured or consumed by a deployment workflow. Google authentication should use WIF, not a GitHub secret or service-account key. Do not place database credentials in GitHub variables or secrets.

## 5. Supabase Free and secure database secrets

In the owner-controlled Supabase dashboard, select the intended organization, recheck Free eligibility and capacity, and create a Free project in Singapore if available. Do not enable paid add-ons or upgrade. Use the Supabase **session pooler** endpoint in session mode, not the transaction pooler; require TLS with certificate/host verification and validate JDBC, Flyway, connection limits and database role permissions using synthetic data. Stop if the region, Free slot, or TLS session-pooler compatibility is unavailable.

After the foundation root creates Secret Manager metadata, add secret versions through the authenticated Google Cloud console or an approved secret-injection mechanism. Use exactly these GCP Secret Manager names:

- `DATABASE_URL` (session-pooler JDBC URL with TLS verification; no embedded username or password)
- `DATABASE_USER`
- `DATABASE_PASSWORD`

Enter values only into Secret Manager's secure input; never put values in Terraform variables, command arguments, plans, GitHub configuration, logs, repository files, or chat. Runtime access is limited to these named secrets; the deployment identity must not read secret payloads. These names are not GitHub Actions secrets.

## 6. Remaining blockers and focused follow-ups under #76

This is not deployment-ready. Track each item as a separate reviewed follow-up under the parent issue before any deployment:

1. **Aggregate Cloud Run cap and cost policy:** service-level revision max 2 is not an aggregate service cap or monthly spend cap. Add a verified aggregate limit and enforce resource/budget policy.
2. **Budget delivery and intervention:** verify recipient configuration, end-to-end notification delivery, synthetic alert behavior, intervention ownership and recovery; alerts are delayed and not caps.
3. **Scoped plan/apply identities:** implement separate least-privilege plan/apply identities and protected environment approvals; test denied WIF claims and state access/recovery.
4. **Artifact Registry cleanup:** evaluate the current dry-run policy, protect deployed/rollback digests, prove retention and cleanup with an audited dry run before enabling deletion.
5. **Firebase Hosting:** implement and review project association, hosting configuration, build/release permissions, domain/TLS and rollback; do not enable public access before application security approval.
6. **Supabase integration:** verify Singapore Free eligibility, session-pooler TLS/JDBC behavior, connection limits, backups and secure secret-version rotation.

The follow-up work remains unfiled; this configuration-only change does not create child issues or authorize deployment. No cloud apply, billing change, public ingress, production data, or paid upgrade is authorized.
