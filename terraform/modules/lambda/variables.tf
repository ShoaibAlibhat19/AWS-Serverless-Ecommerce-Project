output "product_invoke_arn" {
  value = aws_lambda_function.product_service.invoke_arn
}

output "cart_invoke_arn" {
  value = aws_lambda_function.cart_service.invoke_arn
}

output "order_invoke_arn" {
  value = aws_lambda_function.order_service.invoke_arn
}

output "product_function_name" {
  value = aws_lambda_function.product_service.function_name
}

output "cart_function_name" {
  value = aws_lambda_function.cart_service.function_name
}

output "order_function_name" {
  value = aws_lambda_function.order_service.function_name
}
variable "queue_arn" {
  type = string
}