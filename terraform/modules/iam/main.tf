# Product Lambda Role

resource "aws_iam_role" "product_role" {
  name = var.product_role_name

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Action = "sts:AssumeRole"
      Effect = "Allow"
      Principal = {
        Service = "lambda.amazonaws.com"
      }
    }]
  })
}

# Shopping Cart Lambda Role

resource "aws_iam_role" "cart_role" {
  name = var.cart_role_name

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Action = "sts:AssumeRole"
      Effect = "Allow"
      Principal = {
        Service = "lambda.amazonaws.com"
      }
    }]
  })
}

# Order Lambda Role

resource "aws_iam_role" "order_role" {
  name = var.order_role_name

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Action = "sts:AssumeRole"
      Effect = "Allow"
      Principal = {
        Service = "lambda.amazonaws.com"
      }
    }]
  })
}

# Product DynamoDB Permissions

resource "aws_iam_role_policy" "product_policy" {
  role = aws_iam_role.product_role.name

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect = "Allow"
      Action = [
        "dynamodb:GetItem",
        "dynamodb:PutItem",
        "dynamodb:UpdateItem",
        "dynamodb:DeleteItem",
        "dynamodb:Scan",
        "dynamodb:Query"
      ]
      Resource = var.products_table_arn
    }]
  })
}

# Shopping Cart DynamoDB Permissions

resource "aws_iam_role_policy" "cart_policy" {
  role = aws_iam_role.cart_role.name

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect = "Allow"
      Action = [
        "dynamodb:GetItem",
        "dynamodb:PutItem",
        "dynamodb:UpdateItem",
        "dynamodb:DeleteItem",
        "dynamodb:Query"
      ]
      Resource = var.cart_table_arn
    }]
  })
}

# Order DynamoDB Permissions

resource "aws_iam_role_policy" "order_policy" {
  role = aws_iam_role.order_role.name

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect = "Allow"
      Action = [
        "dynamodb:GetItem",
        "dynamodb:PutItem",
        "dynamodb:UpdateItem",
        "dynamodb:Query"
      ]
      Resource = var.orders_table_arn
    }]
  })
}

# CloudWatch Permissions

resource "aws_iam_role_policy_attachment" "product_logs" {
  role       = aws_iam_role.product_role.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole"
}

resource "aws_iam_role_policy_attachment" "cart_logs" {
  role       = aws_iam_role.cart_role.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole"
}

resource "aws_iam_role_policy_attachment" "order_logs" {
  role       = aws_iam_role.order_role.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole"
}
# EventBridge Permissions

resource "aws_iam_role_policy" "order_eventbridge" {
  role = aws_iam_role.order_role.name

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect   = "Allow"
      Action   = "events:PutEvents"
      Resource = var.event_bus_arn
    }]
  })
}

# SQS Permissions

resource "aws_iam_role_policy" "order_sqs" {
  role = aws_iam_role.order_role.name

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect = "Allow"
      Action = [
        "sqs:ReceiveMessage",
        "sqs:DeleteMessage",
        "sqs:GetQueueAttributes"
      ]
      Resource = var.queue_arn
    }]
  })
}