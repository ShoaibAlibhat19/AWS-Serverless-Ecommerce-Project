output "hosted_zone_id" {
  value = data.aws_route53_zone.frontend.zone_id
}

output "domain_name" {
  value = var.domain_name
}

output "website_url" {
  value = "https://${var.domain_name}"
}

# output "hosted_zone_id" {
#   value = aws_route53_zone.frontend.zone_id
# }

# output "name_servers" {
#   value = aws_route53_zone.frontend.name_servers
# }

# output "domain_name" {
#   value = aws_route53_zone.frontend.name
# }