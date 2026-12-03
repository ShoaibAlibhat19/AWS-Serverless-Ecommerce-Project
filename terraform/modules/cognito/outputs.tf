output "user_pool_id" {
  value = aws_cognito_user_pool.ecommerce.id
}

output "user_pool_arn" {
  value = aws_cognito_user_pool.ecommerce.arn
}

output "client_id" {
  value = aws_cognito_user_pool_client.ecommerce.id
}