# Dead Letter Queue

resource "aws_sqs_queue" "orders_dlq" {
  name = var.dlq_name
}

# Order Processing Queue

resource "aws_sqs_queue" "orders_queue" {
  name                       = var.queue_name
  visibility_timeout_seconds = 180

  redrive_policy = jsonencode({
    deadLetterTargetArn = aws_sqs_queue.orders_dlq.arn
    maxReceiveCount     = 3
  })
}