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
variable "budget_usd" {
  type    = number
  default = 10
  validation {
    condition     = var.budget_usd >= 1 && var.budget_usd <= 20 && floor(var.budget_usd) == var.budget_usd
    error_message = "Budget must be a whole USD amount from 1 to 20."
  }
}
