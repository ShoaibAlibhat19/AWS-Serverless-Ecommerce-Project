output "queue_arn" {
  value = aws_sqs_queue.orders_queue.arn
}

output "queue_url" {
  value = aws_sqs_queue.orders_queue.url
}

output "dlq_arn" {
  value = aws_sqs_queue.orders_dlq.arn
}