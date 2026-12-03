output "certificate_arn" {
  value = aws_acm_certificate_validation.frontend.certificate_arn
}

output "domain_name" {
  value = aws_acm_certificate.frontend.domain_name
}

output "hosted_zone_id" {
  value = data.aws_route53_zone.frontend.zone_id
}
# output "certificate_arn" {
#   value = aws_acm_certificate.frontend.arn
# }

# output "domain_validation_options" {
#   value = aws_acm_certificate.frontend.domain_validation_options
# }

# output "domain_name" {
#   value = aws_acm_certificate.frontend.domain_name
# }