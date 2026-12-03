# Reference existing Route 53 Hosted Zone
data "aws_route53_zone" "frontend" {
  name         = var.hosted_zone_name
  private_zone = false
}

# Create IPv4 Alias Record
resource "aws_route53_record" "frontend" {
  zone_id = data.aws_route53_zone.frontend.zone_id
  name    = var.domain_name
  type    = "A"

  alias {
    name                   = var.cloudfront_domain_name
    zone_id                = var.cloudfront_hosted_zone_id
    evaluate_target_health = false
  }
}

# Create IPv6 Alias Record
resource "aws_route53_record" "frontend_ipv6" {
  zone_id = data.aws_route53_zone.frontend.zone_id
  name    = var.domain_name
  type    = "AAAA"

  alias {
    name                   = var.cloudfront_domain_name
    zone_id                = var.cloudfront_hosted_zone_id
    evaluate_target_health = false
  }
}

# # Create Route 53 Hosted Zone
# resource "aws_route53_zone" "frontend" {
#   name = var.domain_name

#   tags = {
#     Name    = "the-black-store-dns"
#     Project = "The-Black-Store"
#   }
# }

# # Create IPv4 Alias Record
# resource "aws_route53_record" "frontend" {
#   zone_id = aws_route53_zone.frontend.zone_id
#   name    = var.domain_name
#   type    = "A"

#   alias {
#     name                   = var.cloudfront_domain_name
#     zone_id                = var.cloudfront_hosted_zone_id
#     evaluate_target_health = false
#   }
# }

# # Create IPv6 Alias Record
# resource "aws_route53_record" "frontend_ipv6" {
#   zone_id = aws_route53_zone.frontend.zone_id
#   name    = var.domain_name
#   type    = "AAAA"

#   alias {
#     name                   = var.cloudfront_domain_name
#     zone_id                = var.cloudfront_hosted_zone_id
#     evaluate_target_health = false
#   }
# }