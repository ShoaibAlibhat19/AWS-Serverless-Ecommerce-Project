# Cognito User Pool

resource "aws_cognito_user_pool" "ecommerce" {
  name = var.user_pool_name

  username_attributes      = ["email"]
  auto_verified_attributes = ["email"]

  verification_message_template {
    default_email_option = "CONFIRM_WITH_CODE"
  }
}


# Cognito User Pool Client

resource "aws_cognito_user_pool_client" "ecommerce" {
  name         = var.client_name
  user_pool_id = aws_cognito_user_pool.ecommerce.id

  generate_secret = false

  explicit_auth_flows = [
    "ALLOW_USER_PASSWORD_AUTH",
    "ALLOW_USER_SRP_AUTH",
    "ALLOW_REFRESH_TOKEN_AUTH"
  ]

  prevent_user_existence_errors = "ENABLED"
}