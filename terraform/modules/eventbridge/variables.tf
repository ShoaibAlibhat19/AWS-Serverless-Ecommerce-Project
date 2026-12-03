output "event_bus_name" {
  value = aws_cloudwatch_event_bus.ecommerce.name
}

output "event_bus_arn" {
  value = aws_cloudwatch_event_bus.ecommerce.arn
}

output "rule_arn" {
  value = aws_cloudwatch_event_rule.order_placed.arn
}