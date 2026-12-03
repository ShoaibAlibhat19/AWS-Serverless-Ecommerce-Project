module "dynamodb" {
  source = "./modules/dynamodb"

  products_table_name = "products"
  cart_table_name     = "shopping_cart"
  orders_table_name   = "orders"
}

module "iam" {
  source = "./modules/iam"

  product_role_name = "product-lambda-role"
  cart_role_name    = "cart-lambda-role"
  order_role_name   = "order-lambda-role"

  products_table_arn = module.dynamodb.products_table_arn
  cart_table_arn     = module.dynamodb.cart_table_arn
  orders_table_arn   = module.dynamodb.orders_table_arn

  event_bus_arn = module.eventbridge.event_bus_arn
  queue_arn     = module.sqs.queue_arn
}

module "lambda" {
  source = "./modules/lambda"

  product_function_name = "product-service"
  cart_function_name    = "cart-service"
  order_function_name   = "order-service"

  product_role_arn = module.iam.product_role_arn
  cart_role_arn    = module.iam.cart_role_arn
  order_role_arn   = module.iam.order_role_arn

  queue_arn = module.sqs.queue_arn

  depends_on = [module.iam]
}

module "api_gateway" {
  source = "./modules/api-gateway"

  api_name   = "ecommerce-api"
  stage_name = "dev"
  user_pool_arn = module.cognito.user_pool_arn

  product_invoke_arn = module.lambda.product_invoke_arn
  cart_invoke_arn    = module.lambda.cart_invoke_arn
  order_invoke_arn   = module.lambda.order_invoke_arn

  product_function_name = module.lambda.product_function_name
  cart_function_name    = module.lambda.cart_function_name
  order_function_name   = module.lambda.order_function_name
}

module "sqs" {
  source = "./modules/sqs"

  queue_name = "orders-queue"
  dlq_name   = "orders-dlq"
}

module "eventbridge" {
  source = "./modules/eventbridge"

  event_bus_name = "ecommerce-event-bus"
  rule_name      = "order-placed-rule"

  queue_arn = module.sqs.queue_arn
  queue_url = module.sqs.queue_url
}

module "cognito" {
  source = "./modules/cognito"

  user_pool_name = "ecommerce-user-pool"
  client_name    = "ecommerce-web-client"
}


# S3 Frontend Module
module "s3" {
  source = "./modules/s3"

  bucket_name = "the-black-store-frontend-shoaib"
}

# ACM Module
# ACM Module
module "acm" {
  source = "./modules/acm"

  hosted_zone_name = "127854692984.realhandsonlabs.net"
  domain_name      = "blackstore.127854692984.realhandsonlabs.net"
}

# WAF Module
module "waf" {
  source = "./modules/waf"

  waf_name   = "the-black-store-waf"
  rate_limit = 2000
}

# CloudFront Module
module "cloudfront" {
  source = "./modules/cloudfront"

  bucket_name                 = module.s3.bucket_name
  bucket_arn                  = module.s3.bucket_arn
  bucket_regional_domain_name = module.s3.bucket_regional_domain_name

  web_acl_arn = module.waf.web_acl_arn

  domain_name     = module.acm.domain_name
  certificate_arn = module.acm.certificate_arn

  api_gateway_domain_name = module.api_gateway.api_domain_name
}

# Route 53 Module
module "route53" {
  source = "./modules/route53"

  hosted_zone_name          = "127854692984.realhandsonlabs.net"
  domain_name               = module.acm.domain_name
  cloudfront_domain_name    = module.cloudfront.domain_name
  cloudfront_hosted_zone_id  = module.cloudfront.hosted_zone_id
}

# CloudWatch Monitoring Module
module "cloudwatch" {
  source = "./modules/cloudwatch"

  aws_region = "us-east-1"

  product_function_name = module.lambda.product_function_name
  cart_function_name    = module.lambda.cart_function_name
  order_function_name   = module.lambda.order_function_name

  api_name  = "ecommerce-api"
  api_stage = "dev"

  queue_name = "orders-queue"
  dlq_name   = "orders-dlq"

  alert_email = var.alert_email
}