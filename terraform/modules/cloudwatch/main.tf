# SNS Topic for monitoring alerts
resource "aws_sns_topic" "alerts" {
  name = "the-black-store-alerts"
}

# Email Subscription
resource "aws_sns_topic_subscription" "email" {
  topic_arn = aws_sns_topic.alerts.arn
  protocol  = "email"
  endpoint  = var.alert_email
}

# Product Service Log Group
resource "aws_cloudwatch_log_group" "product" {
  name              = "/aws/lambda/${var.product_function_name}"
  retention_in_days = 7
}

# Shopping Cart Service Log Group
resource "aws_cloudwatch_log_group" "cart" {
  name              = "/aws/lambda/${var.cart_function_name}"
  retention_in_days = 7
}

# Order Service Log Group
resource "aws_cloudwatch_log_group" "order" {
  name              = "/aws/lambda/${var.order_function_name}"
  retention_in_days = 7
}

# Product Service Error Alarm
resource "aws_cloudwatch_metric_alarm" "product_errors" {
  alarm_name          = "product-service-errors"
  alarm_description   = "Detect Product Lambda failures"
  namespace           = "AWS/Lambda"
  metric_name         = "Errors"
  statistic           = "Sum"
  period              = 60
  evaluation_periods  = 1
  threshold           = 1
  comparison_operator = "GreaterThanOrEqualToThreshold"
  treat_missing_data  = "notBreaching"

  dimensions = {
    FunctionName = var.product_function_name
  }

  alarm_actions = [aws_sns_topic.alerts.arn]
}

# Cart Service Error Alarm
resource "aws_cloudwatch_metric_alarm" "cart_errors" {
  alarm_name          = "cart-service-errors"
  alarm_description   = "Detect Cart Lambda failures"
  namespace           = "AWS/Lambda"
  metric_name         = "Errors"
  statistic           = "Sum"
  period              = 60
  evaluation_periods  = 1
  threshold           = 1
  comparison_operator = "GreaterThanOrEqualToThreshold"
  treat_missing_data  = "notBreaching"

  dimensions = {
    FunctionName = var.cart_function_name
  }

  alarm_actions = [aws_sns_topic.alerts.arn]
}

# Order Service Error Alarm
resource "aws_cloudwatch_metric_alarm" "order_errors" {
  alarm_name          = "order-service-errors"
  alarm_description   = "Detect Order Lambda failures"
  namespace           = "AWS/Lambda"
  metric_name         = "Errors"
  statistic           = "Sum"
  period              = 60
  evaluation_periods  = 1
  threshold           = 1
  comparison_operator = "GreaterThanOrEqualToThreshold"
  treat_missing_data  = "notBreaching"

  dimensions = {
    FunctionName = var.order_function_name
  }

  alarm_actions = [aws_sns_topic.alerts.arn]
}

# Product Lambda Throttling
resource "aws_cloudwatch_metric_alarm" "product_throttles" {
  alarm_name          = "product-service-throttles"
  namespace           = "AWS/Lambda"
  metric_name         = "Throttles"
  statistic           = "Sum"
  period              = 60
  evaluation_periods  = 1
  threshold           = 1
  comparison_operator = "GreaterThanOrEqualToThreshold"
  treat_missing_data  = "notBreaching"

  dimensions = {
    FunctionName = var.product_function_name
  }

  alarm_actions = [aws_sns_topic.alerts.arn]
}

# Cart Lambda Throttling
resource "aws_cloudwatch_metric_alarm" "cart_throttles" {
  alarm_name          = "cart-service-throttles"
  namespace           = "AWS/Lambda"
  metric_name         = "Throttles"
  statistic           = "Sum"
  period              = 60
  evaluation_periods  = 1
  threshold           = 1
  comparison_operator = "GreaterThanOrEqualToThreshold"
  treat_missing_data  = "notBreaching"

  dimensions = {
    FunctionName = var.cart_function_name
  }

  alarm_actions = [aws_sns_topic.alerts.arn]
}

# Order Lambda Throttling
resource "aws_cloudwatch_metric_alarm" "order_throttles" {
  alarm_name          = "order-service-throttles"
  namespace           = "AWS/Lambda"
  metric_name         = "Throttles"
  statistic           = "Sum"
  period              = 60
  evaluation_periods  = 1
  threshold           = 1
  comparison_operator = "GreaterThanOrEqualToThreshold"
  treat_missing_data  = "notBreaching"

  dimensions = {
    FunctionName = var.order_function_name
  }

  alarm_actions = [aws_sns_topic.alerts.arn]
}

# API Gateway Server Error Alarm
resource "aws_cloudwatch_metric_alarm" "api_errors" {
  alarm_name          = "ecommerce-api-5xx-errors"
  alarm_description   = "Detect API Gateway server errors"
  namespace           = "AWS/ApiGateway"
  metric_name         = "5XXError"
  statistic           = "Sum"
  period              = 60
  evaluation_periods  = 1
  threshold           = 5
  comparison_operator = "GreaterThanOrEqualToThreshold"
  treat_missing_data  = "notBreaching"

  dimensions = {
    ApiName = var.api_name
    Stage   = var.api_stage
  }

  alarm_actions = [aws_sns_topic.alerts.arn]
}

# Dead Letter Queue Alarm
resource "aws_cloudwatch_metric_alarm" "dlq_messages" {
  alarm_name          = "orders-dlq-messages"
  alarm_description   = "Detect failed order processing messages"
  namespace           = "AWS/SQS"
  metric_name         = "ApproximateNumberOfMessagesVisible"
  statistic           = "Maximum"
  period              = 60
  evaluation_periods  = 1
  threshold           = 1
  comparison_operator = "GreaterThanOrEqualToThreshold"
  treat_missing_data  = "notBreaching"

  dimensions = {
    QueueName = var.dlq_name
  }

  alarm_actions = [aws_sns_topic.alerts.arn]
}

# Order Queue Backlog Alarm
resource "aws_cloudwatch_metric_alarm" "queue_backlog" {
  alarm_name          = "orders-queue-backlog"
  alarm_description   = "Detect excessive pending order messages"
  namespace           = "AWS/SQS"
  metric_name         = "ApproximateNumberOfMessagesVisible"
  statistic           = "Maximum"
  period              = 60
  evaluation_periods  = 3
  threshold           = 100
  comparison_operator = "GreaterThanOrEqualToThreshold"
  treat_missing_data  = "notBreaching"

  dimensions = {
    QueueName = var.queue_name
  }

  alarm_actions = [aws_sns_topic.alerts.arn]
}

resource "aws_cloudwatch_dashboard" "frontend" {
  dashboard_name = "The-Black-Store-Monitoring"

  dashboard_body = jsonencode({
    widgets = [

      {
        type   = "metric"
        x      = 0
        y      = 0
        width  = 12
        height = 6

        properties = {
          title  = "Lambda Invocations"
          region = var.aws_region
          period = 60
          stat   = "Sum"

          metrics = [
            ["AWS/Lambda", "Invocations", "FunctionName", var.product_function_name],
            ["AWS/Lambda", "Invocations", "FunctionName", var.cart_function_name],
            ["AWS/Lambda", "Invocations", "FunctionName", var.order_function_name]
          ]
        }
      },

      {
        type   = "metric"
        x      = 12
        y      = 0
        width  = 12
        height = 6

        properties = {
          title  = "Lambda Errors"
          region = var.aws_region
          period = 60
          stat   = "Sum"

          metrics = [
            ["AWS/Lambda", "Errors", "FunctionName", var.product_function_name],
            ["AWS/Lambda", "Errors", "FunctionName", var.cart_function_name],
            ["AWS/Lambda", "Errors", "FunctionName", var.order_function_name]
          ]
        }
      },

      {
        type   = "metric"
        x      = 0
        y      = 6
        width  = 12
        height = 6

        properties = {
          title  = "API Gateway Requests and Errors"
          region = var.aws_region
          period = 60
          stat   = "Sum"

          metrics = [
            ["AWS/ApiGateway", "Count", "ApiName", var.api_name, "Stage", var.api_stage],
            ["AWS/ApiGateway", "4XXError", "ApiName", var.api_name, "Stage", var.api_stage],
            ["AWS/ApiGateway", "5XXError", "ApiName", var.api_name, "Stage", var.api_stage]
          ]
        }
      },

      {
        type   = "metric"
        x      = 12
        y      = 6
        width  = 12
        height = 6

        properties = {
          title  = "SQS Order Queue and DLQ"
          region = var.aws_region
          period = 60
          stat   = "Maximum"

          metrics = [
            ["AWS/SQS", "ApproximateNumberOfMessagesVisible", "QueueName", var.queue_name],
            ["AWS/SQS", "ApproximateNumberOfMessagesVisible", "QueueName", var.dlq_name]
          ]
        }
      },

      {
        type   = "metric"
        x      = 0
        y      = 12
        width  = 12
        height = 6

        properties = {
          title  = "Lambda Execution Duration"
          region = var.aws_region
          period = 60
          stat   = "Average"

          metrics = [
            ["AWS/Lambda", "Duration", "FunctionName", var.product_function_name],
            ["AWS/Lambda", "Duration", "FunctionName", var.cart_function_name],
            ["AWS/Lambda", "Duration", "FunctionName", var.order_function_name]
          ]
        }
      },

      {
        type   = "metric"
        x      = 12
        y      = 12
        width  = 12
        height = 6

        properties = {
          title  = "Lambda Throttles"
          region = var.aws_region
          period = 60
          stat   = "Sum"

          metrics = [
            ["AWS/Lambda", "Throttles", "FunctionName", var.product_function_name],
            ["AWS/Lambda", "Throttles", "FunctionName", var.cart_function_name],
            ["AWS/Lambda", "Throttles", "FunctionName", var.order_function_name]
          ]
        }
      }
    ]
  })
}