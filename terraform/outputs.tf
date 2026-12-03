output "api_gateway_url" {
  value = module.api_gateway.api_invoke_url
}
output "cognito_user_pool_id" {
  value = module.cognito.user_pool_id
}

output "cognito_client_id" {
  value = module.cognito.client_id
}

output "frontend_bucket_name" {
  value = module.s3.bucket_name
}
output "certificate_arn" {
  value = module.acm.certificate_arn
}
output "waf_web_acl_arn" {
  value = module.waf.web_acl_arn
}
output "cloudfront_url" {
  value = "https://${module.cloudfront.domain_name}"
}

output "cloudfront_distribution_id" {
  value = module.cloudfront.distribution_id
}

output "route53_hosted_zone_id" {
  value = module.route53.hosted_zone_id
}
output "cloudwatch_dashboard_name" {
  value = module.cloudwatch.dashboard_name
}

output "monitoring_sns_topic_arn" {
  value = module.cloudwatch.sns_topic_arn
}
output "frontend_api_url" {
  value = "https://${module.acm.domain_name}/api"
}