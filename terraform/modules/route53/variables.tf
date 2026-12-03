variable "hosted_zone_name" {
  description = "Existing Route 53 hosted zone name"
  type        = string
}

variable "domain_name" {
  description = "Custom domain name for the website"
  type        = string
}

variable "cloudfront_domain_name" {
  description = "CloudFront distribution domain name"
  type        = string
}

variable "cloudfront_hosted_zone_id" {
  description = "CloudFront hosted zone ID"
  type        = string
}

# variable "domain_name" {
#   description = "Custom domain name"
#   type        = string
# }

# variable "cloudfront_domain_name" {
#   description = "CloudFront distribution domain name"
#   type        = string
# }

# variable "cloudfront_hosted_zone_id" {
#   description = "CloudFront hosted zone ID"
#   type        = string
# }