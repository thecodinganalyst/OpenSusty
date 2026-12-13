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
variable "region" {
  type    = string
  default = "asia-southeast1"
}
variable "image" {
  type        = string
  description = "Existing immutable application image digest in Artifact Registry."
  validation {
    condition     = can(regex("@sha256:[0-9a-f]{64}$", var.image))
    error_message = "Use an immutable image digest."
  }
}
