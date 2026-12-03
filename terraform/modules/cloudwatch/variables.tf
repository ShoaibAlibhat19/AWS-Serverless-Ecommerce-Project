variable "aws_region" {
  description = "AWS region"
  type        = string
}

variable "product_function_name" {
  description = "Product Lambda function name"
  type        = string
}

variable "cart_function_name" {
  description = "Cart Lambda function name"
  type        = string
}

variable "order_function_name" {
  description = "Order Lambda function name"
  type        = string
}

variable "api_name" {
  description = "API Gateway REST API name"
  type        = string
}

variable "api_stage" {
  description = "API Gateway deployment stage"
  type        = string
}

variable "queue_name" {
  description = "Order SQS queue name"
  type        = string
}

variable "dlq_name" {
  description = "Dead Letter Queue name"
  type        = string
}

variable "alert_email" {
  description = "Email address for monitoring alerts"
  type        = string
}