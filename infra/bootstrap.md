# Cloud bootstrap runbook (evaluation only)
Status: staged instructions, not executed. Owner approval required before creating projects, linking billing or applying Terraform. Budget USD 10 evaluation / USD 20 combined ceiling; alerts are not caps. No production data.

## 1. Prerequisites and account checks
Install gcloud, Terraform 1.14.4, Git and Supabase CLI (optional). Use an owner-controlled terminal, not chat or CI logs. Authenticate with `gcloud auth login` and `gcloud auth application-default login`. Run `gcloud projects list` and `gcloud billing accounts list`. Confirm project creation and billing permissions, USD billing currency, and remaining Supabase Free project capacity in the dashboard. If no free slot, stop; do not upgrade. Choose a globally unique project ID (suggest opensusty-eval, subject to availability), billing account and Supabase organisation. Do not reuse another application's project.

## 2. Google Cloud (explicit approval before each write phase)
Set PROJECT_ID and BILLING_ACCOUNT in your local shell. The following are commands for an authorized operator, not commands already executed.
```sh
gcloud projects create "$PROJECT_ID" --name="OpenSusty Evaluation"
gcloud billing projects link "$PROJECT_ID" --billing-account="$BILLING_ACCOUNT"
gcloud services enable serviceusage.googleapis.com cloudresourcemanager.googleapis.com billingbudgets.googleapis.com cloudbilling.googleapis.com iam.googleapis.com iamcredentials.googleapis.com sts.googleapis.com artifactregistry.googleapis.com run.googleapis.com secretmanager.googleapis.com storage.googleapis.com firebase.googleapis.com firebasehosting.googleapis.com --project="$PROJECT_ID"
```
Verify billing permissions and configure the USD 10 project-scoped budget before workload creation. Create a dedicated state bucket in asia-southeast1 with uniform access, public access prevention and versioning; restrict state access to authorized operators and future deployment identity. Remote backend configuration and WIF are pending implementation; do not apply current Terraform yet. Never grant Owner to GitHub Actions or create long-lived service account keys.

## 3. Supabase
In https://supabase.com/dashboard select the intended organisation, confirm Free capacity, create a Free project named OpenSusty Evaluation in Singapore if available, generate a unique strong database password in a password manager. Do not enable paid add-ons. Alternatively use the Management API POST /v1/projects after checking current API schema, organisation ID, region and free-plan eligibility; use an owner-controlled access token only locally, never in Git or chat. Automated creation is not yet implemented. Obtain the session pooler JDBC endpoint and username from Connect; use TLS with certificate verification and validate Flyway/JPA compatibility. Do not use the transaction pooler until tested. Restrict database roles and exposed schemas before real data; initial evaluation uses synthetic data only.

## 4. Staged provisioning (not yet executable end-to-end)
1. Review budget, backend and WIF plan. Separate bootstrap, registry/secrets and service stages; do not use routine targeted applies as a substitute for staging.
2. Create secret metadata; populate DATABASE_URL, DATABASE_USER, DATABASE_PASSWORD using Secret Manager securely outside Terraform. Never place values in tfvars, state, command arguments, logs or repository. Use approved secret versions and rotate as required.
3. Build/push immutable image, protect deployed and rollback digests, review registry dry-run.
4. Plan Cloud Run with aggregate service cap, readiness and authorized ingress; approve before apply. Configure Firebase project and deploy only after security review.
5. Verify budget notification delivery, cleanup, database connectivity, rollback and cost trend. No public application or production data until readiness gates pass.

## 5. Handoff
Record non-secret project ID, region, Supabase project reference, billing currency and approval status in environment configuration. Keep passwords/tokens in password manager or Secret Manager. Stop on permissions, free-tier capacity, region, budget or provider incompatibility. Never automatically delete projects or unlink billing.

## Executable project bootstrap
Run `python infra/bootstrap.py --project opensusty-eval --billing-account YOUR_BILLING_ACCOUNT` for read-only preflight. After confirming USD billing, free Supabase capacity and project ownership, append `--execute` and type the exact project ID at the prompt. This creates or reuses the named evaluation project, links the selected billing account and enables APIs only. Partial failures stop without automatic rollback; inspect and rerun after correction. No workloads, state bucket, budget or Supabase project are created by this script. Windows requires a working gcloud CLI on PATH; live cross-platform execution remains unverified.

## Free project capacity and database portability
Supabase billing FAQ (https://supabase.com/docs/guides/platform/billing-faq, reviewed 2026-12-12) confirms paused projects do not count toward the two active Free project limit across owner/admin organisations. Confirm capacity in dashboard before creation; do not resume a third active project or upgrade automatically. Paused project restoration window is one year per https://supabase.com/docs/guides/platform/free-project-pausing; retain independent backups. Use standard PostgreSQL JDBC/Flyway, not proprietary database APIs. Cloud SQL remains a fallback requiring region-specific cost review and owner approval.
