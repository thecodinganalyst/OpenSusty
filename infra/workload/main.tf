data "google_service_account" "runtime" {
  account_id = "${var.name_prefix}-runtime"
}

data "google_service_account" "deployment" {
  account_id = "${var.name_prefix}-deployment"
}

resource "google_cloud_run_v2_service" "api" {
  name                = "${var.name_prefix}-api"
  location            = var.region
  ingress             = "INGRESS_TRAFFIC_INTERNAL_ONLY"
  deletion_protection = true
  template {
    service_account                  = data.google_service_account.runtime.email
    timeout                          = "60s"
    max_instance_request_concurrency = 20
    scaling {
      min_instance_count = 0
      max_instance_count = 2
    }
    containers {
      image = var.image
      resources {
        limits   = { cpu = "1", memory = "1Gi" }
        cpu_idle = true
      }
      dynamic "env" {
        for_each = toset(["DATABASE_URL", "DATABASE_USER", "DATABASE_PASSWORD"])
        content {
          name = env.value
          value_source {
            secret_key_ref {
              secret  = env.value
              version = "latest"
            }
          }
        }
      }
    }
  }
}
resource "google_cloud_run_v2_service_iam_member" "deployment" {
  location = google_cloud_run_v2_service.api.location
  name     = google_cloud_run_v2_service.api.name
  role     = "roles/run.developer"
  member   = "serviceAccount:${data.google_service_account.deployment.email}"
}
