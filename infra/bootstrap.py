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
    projects = read("projects", "list")
    existing = next((p for p in projects if p.get("projectId") == args.project), None)
    if existing and (existing.get("name") != "OpenSusty Evaluation" or existing.get("lifecycleState") != "ACTIVE"):
        raise RuntimeError("Existing project does not match the expected evaluation project")
    print("Project:", args.project, "(existing)" if existing else "(creation required)")
    print("Region:", REGION, "| evaluation budget USD 10; combined ceiling USD 20")
    print("Confirm USD billing currency, free Supabase slot and project ownership manually.")
    if not args.execute:
        print("Preflight only: no changes made.")
        return
    if input("Type the exact project ID to approve project creation, billing and API activation: ") != args.project:
        raise RuntimeError("Approval not supplied")
    if not existing:
        run("projects", "create", args.project, "--name=OpenSusty Evaluation")
    billing = read("billing", "projects", "describe", args.project)
    linked = billing.get("billingAccountName")
    if linked and linked != "billingAccounts/" + args.billing_account:
        raise RuntimeError("Project already linked to a different billing account")
    if not billing.get("billingEnabled"):
        run("billing", "projects", "link", args.project, "--billing-account=" + args.billing_account)
    run("services", "enable", *APIS, "--project=" + args.project)
    print("Project bootstrap complete. Configure budget and state before any workload.")
    print("Supabase creation, state bucket, WIF and Terraform apply are separate stages.")

if __name__ == "__main__":
    try:
        main()
    except (RuntimeError, subprocess.CalledProcessError, ValueError) as exc:
        print("Bootstrap stopped:", exc, file=sys.stderr)
        sys.exit(1)
