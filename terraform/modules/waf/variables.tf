variable "waf_name" {
  description = "Name of the WAF Web ACL"
  type        = string
}

variable "rate_limit" {
  description = "Request threshold per IP address"
  type        = number
}