variable "project_id" {
  type = string
}
variable "region" {
  type    = string
  default = "asia-southeast1"
}
variable "billing_account" {
  type = string
}
variable "image" {
  type        = string
  description = "Existing immutable application image digest in Artifact Registry."
  validation {
    condition     = can(regex("@sha256:[0-9a-f]{64}$", var.image))
    error_message = "Use an immutable image digest."
  }
}
variable "budget_usd" {
  type    = number
  default = 10
  validation {
    condition     = var.budget_usd > 0 && var.budget_usd <= 20
    error_message = "Budget must not exceed USD 20."
  }
}
