"""Owner-operated GCP bootstrap. Never creates workloads or applies Terraform."""
import argparse
import json
import re
import subprocess
import shutil
import sys

REGION = "asia-southeast1"
APIS = ["serviceusage.googleapis.com", "cloudresourcemanager.googleapis.com",
        "cloudbilling.googleapis.com", "billingbudgets.googleapis.com",
        "iam.googleapis.com", "iamcredentials.googleapis.com", "sts.googleapis.com",
        "artifactregistry.googleapis.com", "run.googleapis.com",
        "secretmanager.googleapis.com", "storage.googleapis.com",
        "firebase.googleapis.com", "firebasehosting.googleapis.com"]


def run(*args):
    executable = shutil.which("gcloud")
    if not executable:
        raise RuntimeError("Install Google Cloud CLI first")
    return subprocess.check_output([executable, *args, "--quiet"], text=True)


def read(*args):
    return json.loads(run(*args, "--format=json"))


def verify_existing_project(project_id, billing_account):
    project = read("projects", "describe", project_id)
    if project.get("projectId") != project_id:
        raise RuntimeError("Google Cloud returned a different project ID")
    if project.get("lifecycleState") != "ACTIVE":
        raise RuntimeError("Existing project is not ACTIVE")

    active_accounts = [
        account.get("account")
        for account in read("auth", "list")
        if account.get("status") == "ACTIVE" and account.get("account")
    ]
    if len(active_accounts) != 1:
        raise RuntimeError("Exactly one active gcloud account is required")
    principal = active_accounts[0]
    owner_members = [
        member
        for binding in read("projects", "get-iam-policy", project_id).get("bindings", [])
        if binding.get("role") == "roles/owner"
        for member in binding.get("members", [])
    ]
    if not {f"user:{principal}", f"serviceAccount:{principal}"}.intersection(owner_members):
        raise RuntimeError("Active gcloud account is not a direct owner of the project")

    billing = read("billing", "projects", "describe", project_id)
    expected_billing = "billingAccounts/" + billing_account
    if billing.get("billingAccountName") != expected_billing or not billing.get("billingEnabled"):
        raise RuntimeError("Project is not enabled for the selected billing account")
    return project


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--project", required=True)
    parser.add_argument("--billing-account", required=True)
    parser.add_argument("--execute", action="store_true")
    args = parser.parse_args()
    if not re.fullmatch(r"[a-z][a-z0-9-]{4,28}[a-z0-9]", args.project):
        parser.error("Invalid project ID")
    if not re.fullmatch(r"[A-Fa-f0-9]{6}(?:-[A-Fa-f0-9]{6}){2}", args.billing_account):
        parser.error("Invalid billing account ID")
    accounts = read("billing", "accounts", "list")
    account = next((a for a in accounts if a.get("name") == "billingAccounts/" + args.billing_account), None)
    if not account or not account.get("open"):
        raise RuntimeError("Selected billing account is not visible and open")
    verify_existing_project(args.project, args.billing_account)
    print("Project:", args.project, "(existing)")
    print("Region:", REGION, "| evaluation budget USD 10; combined ceiling USD 20")
    print("Verify USD billing currency in the Cloud Billing console and confirm free Supabase capacity.")
    print("The project preflight does not verify billing currency.")
    if not args.execute:
        print("Preflight only: no changes made.")
        return
    if input("Type the exact project ID to approve API activation only: ") != args.project:
        raise RuntimeError("Approval not supplied")
    run("services", "enable", *APIS, "--project=" + args.project)
    print("API activation complete. Configure the budget and remote state before any workload.")
    print("Supabase creation, state bucket, WIF and Terraform apply are separate stages.")


if __name__ == "__main__":
    try:
        main()
    except (RuntimeError, subprocess.CalledProcessError, ValueError) as exc:
        print("Bootstrap stopped:", exc, file=sys.stderr)
        sys.exit(1)
