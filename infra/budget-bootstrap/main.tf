terraform {
  backend "gcs" {}
}

provider "google" {
  project = var.project_id
  region  = "asia-southeast1"
}

data "google_project" "current" {
  project_id = var.project_id
}

resource "google_billing_budget" "evaluation" {
  billing_account = var.billing_account
  display_name    = "${var.name_prefix} evaluation budget"
  budget_filter {
    projects = ["projects/${data.google_project.current.number}"]
  }
  amount {
    specified_amount {
      currency_code = "USD"
      units         = tostring(floor(var.budget_usd))
    }
  }
  dynamic "threshold_rules" {
    for_each = toset([0.5, 0.75, 0.9, 1])
    content {
      threshold_percent = threshold_rules.value
      spend_basis       = "CURRENT_SPEND"
    }
  }
  threshold_rules {
    threshold_percent = 1
    spend_basis       = "FORECASTED_SPEND"
  }
}
