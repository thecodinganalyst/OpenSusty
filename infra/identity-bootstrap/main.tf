terraform {
  required_version = ">= 1.9, < 2.0"
  backend "gcs" {}
  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 6.50"
    }
  }
}

variable "project_id" {
  type = string
}
variable "name_prefix" {
  type    = string
  default = "opensusty"
  validation {
    condition     = can(regex("^[a-z][a-z0-9-]{1,17}[a-z0-9]$", var.name_prefix))
    error_message = "Name prefix must be 3-19 lowercase letters, digits or hyphens, beginning with a letter."
  }
}

provider "google" {
  project = var.project_id
  region  = "asia-southeast1"
}

resource "google_iam_workload_identity_pool" "github" {
  workload_identity_pool_id = "${var.name_prefix}-pool"
  display_name              = "${var.name_prefix} GitHub"
}

resource "google_iam_workload_identity_pool_provider" "github" {
  workload_identity_pool_id          = google_iam_workload_identity_pool.github.workload_identity_pool_id
  workload_identity_pool_provider_id = "${var.name_prefix}-provider"
  display_name                       = "${var.name_prefix} evaluation"
  attribute_mapping = {
    "google.subject"          = "assertion.sub"
    "attribute.repository_id" = "assertion.repository_id"
  }
  attribute_condition = "assertion.repository_id == '1488013888' && assertion.repository_owner_id == '60729103' && assertion.ref == 'refs/heads/main' && assertion.sub == 'repo:thecodinganalyst/OpenSusty:environment:evaluation' && assertion.event_name == 'workflow_dispatch'"
  oidc {
    issuer_uri = "https://token.actions.githubusercontent.com"
  }
}

resource "google_service_account" "deployment" {
  account_id   = "${var.name_prefix}-deployment"
  display_name = "${var.name_prefix} GitHub deployment"
}

resource "google_service_account_iam_member" "federation" {
  service_account_id = google_service_account.deployment.name
  role               = "roles/iam.workloadIdentityUser"
  member             = "principalSet://iam.googleapis.com/${google_iam_workload_identity_pool.github.name}/attribute.repository_id/1488013888"
}

output "provider_name" {
  value = google_iam_workload_identity_pool_provider.github.name
}

output "service_account_email" {
  value = google_service_account.deployment.email
}
