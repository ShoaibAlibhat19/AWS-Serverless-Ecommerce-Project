# Create EventBridge Bus

resource "aws_cloudwatch_event_bus" "ecommerce" {
  name = var.event_bus_name
}


# Create EventBridge Rule

resource "aws_cloudwatch_event_rule" "order_placed" {
  name           = var.rule_name
  event_bus_name = aws_cloudwatch_event_bus.ecommerce.name

  event_pattern = jsonencode({
    source        = ["ecommerce.orders"]
    "detail-type" = ["OrderPlaced"]
  })
}


# Configure SQS as EventBridge Target

resource "aws_cloudwatch_event_target" "orders_queue" {
  rule           = aws_cloudwatch_event_rule.order_placed.name
  event_bus_name = aws_cloudwatch_event_bus.ecommerce.name
  target_id      = "OrdersQueue"
  arn            = var.queue_arn

  depends_on = [aws_sqs_queue_policy.eventbridge]
}


# Allow EventBridge to Send Messages to SQS

resource "aws_sqs_queue_policy" "eventbridge" {
  queue_url = var.queue_url

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect = "Allow"

      Principal = {
        Service = "events.amazonaws.com"
      }

      Action   = "sqs:SendMessage"
      Resource = var.queue_arn

      Condition = {
        ArnEquals = {
          "aws:SourceArn" = aws_cloudwatch_event_rule.order_placed.arn
        }
      }
    }]
  })
}