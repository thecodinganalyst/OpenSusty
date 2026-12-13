variable "project_id" {
  type = string
}

variable "billing_account" {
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

variable "budget_usd" {
  type    = number
  default = 10
  validation {
    condition     = var.budget_usd >= 1 && var.budget_usd <= 20 && floor(var.budget_usd) == var.budget_usd
    error_message = "Budget must be a whole USD amount from 1 to 20."
  }
}
