output "web_acl_arn" {
  value = aws_wafv2_web_acl.frontend.arn
}

output "web_acl_id" {
  value = aws_wafv2_web_acl.frontend.id
}

output "web_acl_name" {
  value = aws_wafv2_web_acl.frontend.name
}
