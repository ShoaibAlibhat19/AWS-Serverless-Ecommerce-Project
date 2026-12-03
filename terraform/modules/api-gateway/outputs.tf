output "api_id" {
  value = aws_api_gateway_rest_api.ecommerce.id
}

output "api_execution_arn" {
  value = aws_api_gateway_rest_api.ecommerce.execution_arn
}

output "api_invoke_url" {
  value = aws_api_gateway_stage.dev.invoke_url
}
output "api_domain_name" {
  value = "${aws_api_gateway_rest_api.ecommerce.id}.execute-api.us-east-1.amazonaws.com"
}