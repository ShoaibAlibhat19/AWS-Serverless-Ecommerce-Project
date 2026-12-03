# Product Service

data "archive_file" "product_zip" {
  type        = "zip"
  source_file = "${path.root}/../microservices/product-service/lambda_function.py"
  output_path = "${path.module}/product-service.zip"
}

resource "aws_lambda_function" "product_service" {
  function_name    = var.product_function_name
  role             = var.product_role_arn
  runtime          = "python3.12"
  handler          = "lambda_function.lambda_handler"
  filename         = data.archive_file.product_zip.output_path
  source_code_hash = data.archive_file.product_zip.output_base64sha256
  timeout          = 30
}


# Shopping Cart Service

data "archive_file" "cart_zip" {
  type        = "zip"
  source_file = "${path.root}/../microservices/cart-service/lambda_function.py"
  output_path = "${path.module}/cart-service.zip"
}

resource "aws_lambda_function" "cart_service" {
  function_name    = var.cart_function_name
  role             = var.cart_role_arn
  runtime          = "python3.12"
  handler          = "lambda_function.lambda_handler"
  filename         = data.archive_file.cart_zip.output_path
  source_code_hash = data.archive_file.cart_zip.output_base64sha256
  timeout          = 30
}


# Order Processing Service

data "archive_file" "order_zip" {
  type        = "zip"
  source_file = "${path.root}/../microservices/order-service/lambda_function.py"
  output_path = "${path.module}/order-service.zip"
}

resource "aws_lambda_function" "order_service" {
  function_name    = var.order_function_name
  role             = var.order_role_arn
  runtime          = "python3.12"
  handler          = "lambda_function.lambda_handler"
  filename         = data.archive_file.order_zip.output_path
  source_code_hash = data.archive_file.order_zip.output_base64sha256
  timeout          = 30
}

# SQS Trigger for Order Processing Lambda

resource "aws_lambda_event_source_mapping" "orders_sqs" {
  event_source_arn = var.queue_arn
  function_name    = aws_lambda_function.order_service.arn
  batch_size       = 1
  enabled          = true
}