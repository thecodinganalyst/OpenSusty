# Bootstrap operator applies these bindings after the deployment identity exists.
data "google_service_account" "deployment" {
  account_id = "${var.name_prefix}-deployment"
}

resource "google_artifact_registry_repository_iam_member" "deployment_writer" {
  location   = google_artifact_registry_repository.backend.location
  repository = google_artifact_registry_repository.backend.name
  role       = "roles/artifactregistry.writer"
  member     = "serviceAccount:${data.google_service_account.deployment.email}"
}

resource "google_service_account_iam_member" "deployment_runtime" {
  service_account_id = google_service_account.runtime.name
  role               = "roles/iam.serviceAccountUser"
  member             = "serviceAccount:${data.google_service_account.deployment.email}"
}
