output "product_role_arn" {
  value = aws_iam_role.product_role.arn
}

output "cart_role_arn" {
  value = aws_iam_role.cart_role.arn
}

output "order_role_arn" {
  value = aws_iam_role.order_role.arn
}