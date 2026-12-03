variable "domain_name" {
  description = "Custom domain name for the website"
  type        = string
}

variable "hosted_zone_name" {
  description = "Existing Route 53 hosted zone name"
  type        = string
}
# variable "domain_name" {
#   description = "Domain name of the ecommerce website"
#   type        = string
# }