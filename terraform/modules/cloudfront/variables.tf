variable "bucket_name" {
  description = "Frontend S3 bucket name"
  type        = string
}

variable "bucket_arn" {
  description = "Frontend S3 bucket ARN"
  type        = string
}

variable "bucket_regional_domain_name" {
  description = "S3 bucket regional domain name"
  type        = string
}

variable "web_acl_arn" {
  description = "AWS WAF Web ACL ARN"
  type        = string
}
variable "domain_name" {
  description = "Custom domain name for CloudFront"
  type        = string
}

variable "certificate_arn" {
  description = "Validated ACM certificate ARN"
  type        = string
}
variable "api_gateway_domain_name" {
  description = "API Gateway regional endpoint domain"
  type        = string
}