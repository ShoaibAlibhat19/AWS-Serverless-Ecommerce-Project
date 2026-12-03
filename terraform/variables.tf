variable "aws_region" {
  description = "AWS deployment region"
  type        = string
}

variable "project_name" {
  description = "Name of the project"
  type        = string
}

variable "environment" {
  description = "Deployment environment"
  type        = string
}
variable "alert_email" {
  description = "Email address for CloudWatch alerts"
  type        = string
}
variable "hosted_zone_name" {
  description = "Route 53 hosted zone name"
  type        = string
}

variable "domain_name" {
  description = "Application custom domain"
  type        = string
}