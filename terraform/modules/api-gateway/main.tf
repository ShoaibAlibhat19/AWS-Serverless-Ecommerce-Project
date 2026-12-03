resource "aws_api_gateway_rest_api" "ecommerce" {
  name = var.api_name

  endpoint_configuration {
    types = ["REGIONAL"]
  }
}

resource "aws_api_gateway_resource" "products" {
  rest_api_id = aws_api_gateway_rest_api.ecommerce.id
  parent_id   = aws_api_gateway_rest_api.ecommerce.root_resource_id
  path_part   = "products"
}

resource "aws_api_gateway_resource" "product_id" {
  rest_api_id = aws_api_gateway_rest_api.ecommerce.id
  parent_id   = aws_api_gateway_resource.products.id
  path_part   = "{id}"
}


resource "aws_api_gateway_resource" "cart" {
  rest_api_id = aws_api_gateway_rest_api.ecommerce.id
  parent_id   = aws_api_gateway_rest_api.ecommerce.root_resource_id
  path_part   = "cart"
}

resource "aws_api_gateway_resource" "cart_id" {
  rest_api_id = aws_api_gateway_rest_api.ecommerce.id
  parent_id   = aws_api_gateway_resource.cart.id
  path_part   = "{id}"
}

resource "aws_api_gateway_resource" "orders" {
  rest_api_id = aws_api_gateway_rest_api.ecommerce.id
  parent_id   = aws_api_gateway_rest_api.ecommerce.root_resource_id
  path_part   = "orders"
}

resource "aws_api_gateway_resource" "order_id" {
  rest_api_id = aws_api_gateway_rest_api.ecommerce.id
  parent_id   = aws_api_gateway_resource.orders.id
  path_part   = "{id}"
}

# Product Service - GET All Products

resource "aws_api_gateway_method" "products_get" {
  rest_api_id   = aws_api_gateway_rest_api.ecommerce.id
  resource_id   = aws_api_gateway_resource.products.id
  http_method   = "GET"
  authorization = "NONE"
}

# Product Service - POST

resource "aws_api_gateway_method" "products_post" {
  rest_api_id   = aws_api_gateway_rest_api.ecommerce.id
  resource_id   = aws_api_gateway_resource.products.id
  http_method   = "POST"
  authorization = "AWS_IAM"
}

# Product Service - GET Specific Product

resource "aws_api_gateway_method" "product_get" {
  rest_api_id   = aws_api_gateway_rest_api.ecommerce.id
  resource_id   = aws_api_gateway_resource.product_id.id
  http_method   = "GET"
  authorization = "NONE"
}

# Product Service - PUT

resource "aws_api_gateway_method" "product_put" {
  rest_api_id   = aws_api_gateway_rest_api.ecommerce.id
  resource_id   = aws_api_gateway_resource.product_id.id
  http_method   = "PUT"
  authorization = "AWS_IAM"
}

# Product Service - DELETE

resource "aws_api_gateway_method" "product_delete" {
  rest_api_id   = aws_api_gateway_rest_api.ecommerce.id
  resource_id   = aws_api_gateway_resource.product_id.id
  http_method   = "DELETE"
  authorization = "AWS_IAM"
}

# Shopping Cart - GET

resource "aws_api_gateway_method" "cart_get" {
  rest_api_id   = aws_api_gateway_rest_api.ecommerce.id
  resource_id   = aws_api_gateway_resource.cart.id
  http_method   = "GET"
  authorization = "COGNITO_USER_POOLS"
  authorizer_id = aws_api_gateway_authorizer.cognito.id
}

# Shopping Cart - POST

resource "aws_api_gateway_method" "cart_post" {
  rest_api_id   = aws_api_gateway_rest_api.ecommerce.id
  resource_id   = aws_api_gateway_resource.cart.id
  http_method   = "POST"
  authorization = "COGNITO_USER_POOLS"
  authorizer_id = aws_api_gateway_authorizer.cognito.id
}

# Shopping Cart - PUT

resource "aws_api_gateway_method" "cart_put" {
  rest_api_id   = aws_api_gateway_rest_api.ecommerce.id
  resource_id   = aws_api_gateway_resource.cart_id.id
  http_method   = "PUT"
  authorization = "COGNITO_USER_POOLS"
  authorizer_id = aws_api_gateway_authorizer.cognito.id
}

# Shopping Cart - DELETE

resource "aws_api_gateway_method" "cart_delete" {
  rest_api_id   = aws_api_gateway_rest_api.ecommerce.id
  resource_id   = aws_api_gateway_resource.cart_id.id
  http_method   = "DELETE"
  authorization = "COGNITO_USER_POOLS"
  authorizer_id = aws_api_gateway_authorizer.cognito.id
}
# Order Service - GET All Orders

resource "aws_api_gateway_method" "orders_get" {
  rest_api_id   = aws_api_gateway_rest_api.ecommerce.id
  resource_id   = aws_api_gateway_resource.orders.id
  http_method   = "GET"
  authorization = "COGNITO_USER_POOLS"
  authorizer_id = aws_api_gateway_authorizer.cognito.id
}

# Order Service - POST

resource "aws_api_gateway_method" "orders_post" {
  rest_api_id   = aws_api_gateway_rest_api.ecommerce.id
  resource_id   = aws_api_gateway_resource.orders.id
  http_method   = "POST"
  authorization = "COGNITO_USER_POOLS"
  authorizer_id = aws_api_gateway_authorizer.cognito.id
}

# Order Service - GET Specific Order

resource "aws_api_gateway_method" "order_get" {
  rest_api_id   = aws_api_gateway_rest_api.ecommerce.id
  resource_id   = aws_api_gateway_resource.order_id.id
  http_method   = "GET"
  authorization = "COGNITO_USER_POOLS"
  authorizer_id = aws_api_gateway_authorizer.cognito.id
}

# Order Service - PUT

resource "aws_api_gateway_method" "order_put" {
  rest_api_id   = aws_api_gateway_rest_api.ecommerce.id
  resource_id   = aws_api_gateway_resource.order_id.id
  http_method   = "PUT"
  authorization = "AWS_IAM"
}

# GET All Products

resource "aws_api_gateway_integration" "products_get" {
  rest_api_id             = aws_api_gateway_rest_api.ecommerce.id
  resource_id             = aws_api_gateway_resource.products.id
  http_method             = aws_api_gateway_method.products_get.http_method
  integration_http_method = "POST"
  type                    = "AWS_PROXY"
  uri                     = var.product_invoke_arn
}

# POST Product

resource "aws_api_gateway_integration" "products_post" {
  rest_api_id             = aws_api_gateway_rest_api.ecommerce.id
  resource_id             = aws_api_gateway_resource.products.id
  http_method             = aws_api_gateway_method.products_post.http_method
  integration_http_method = "POST"
  type                    = "AWS_PROXY"
  uri                     = var.product_invoke_arn
}

# GET Specific Product

resource "aws_api_gateway_integration" "product_get" {
  rest_api_id             = aws_api_gateway_rest_api.ecommerce.id
  resource_id             = aws_api_gateway_resource.product_id.id
  http_method             = aws_api_gateway_method.product_get.http_method
  integration_http_method = "POST"
  type                    = "AWS_PROXY"
  uri                     = var.product_invoke_arn
}

# PUT Product

resource "aws_api_gateway_integration" "product_put" {
  rest_api_id             = aws_api_gateway_rest_api.ecommerce.id
  resource_id             = aws_api_gateway_resource.product_id.id
  http_method             = aws_api_gateway_method.product_put.http_method
  integration_http_method = "POST"
  type                    = "AWS_PROXY"
  uri                     = var.product_invoke_arn
}

# DELETE Product

resource "aws_api_gateway_integration" "product_delete" {
  rest_api_id             = aws_api_gateway_rest_api.ecommerce.id
  resource_id             = aws_api_gateway_resource.product_id.id
  http_method             = aws_api_gateway_method.product_delete.http_method
  integration_http_method = "POST"
  type                    = "AWS_PROXY"
  uri                     = var.product_invoke_arn
}

# Shopping Cart - GET

resource "aws_api_gateway_integration" "cart_get" {
  rest_api_id             = aws_api_gateway_rest_api.ecommerce.id
  resource_id             = aws_api_gateway_resource.cart.id
  http_method             = aws_api_gateway_method.cart_get.http_method
  integration_http_method = "POST"
  type                    = "AWS_PROXY"
  uri                     = var.cart_invoke_arn
}

# Shopping Cart - POST

resource "aws_api_gateway_integration" "cart_post" {
  rest_api_id             = aws_api_gateway_rest_api.ecommerce.id
  resource_id             = aws_api_gateway_resource.cart.id
  http_method             = aws_api_gateway_method.cart_post.http_method
  integration_http_method = "POST"
  type                    = "AWS_PROXY"
  uri                     = var.cart_invoke_arn
}

# Shopping Cart - PUT

resource "aws_api_gateway_integration" "cart_put" {
  rest_api_id             = aws_api_gateway_rest_api.ecommerce.id
  resource_id             = aws_api_gateway_resource.cart_id.id
  http_method             = aws_api_gateway_method.cart_put.http_method
  integration_http_method = "POST"
  type                    = "AWS_PROXY"
  uri                     = var.cart_invoke_arn
}

# Shopping Cart - DELETE

resource "aws_api_gateway_integration" "cart_delete" {
  rest_api_id             = aws_api_gateway_rest_api.ecommerce.id
  resource_id             = aws_api_gateway_resource.cart_id.id
  http_method             = aws_api_gateway_method.cart_delete.http_method
  integration_http_method = "POST"
  type                    = "AWS_PROXY"
  uri                     = var.cart_invoke_arn
}

# Order Service - GET All Orders

resource "aws_api_gateway_integration" "orders_get" {
  rest_api_id             = aws_api_gateway_rest_api.ecommerce.id
  resource_id             = aws_api_gateway_resource.orders.id
  http_method             = aws_api_gateway_method.orders_get.http_method
  integration_http_method = "POST"
  type                    = "AWS_PROXY"
  uri                     = var.order_invoke_arn
}

# Order Service - POST

resource "aws_api_gateway_integration" "orders_post" {
  rest_api_id             = aws_api_gateway_rest_api.ecommerce.id
  resource_id             = aws_api_gateway_resource.orders.id
  http_method             = aws_api_gateway_method.orders_post.http_method
  integration_http_method = "POST"
  type                    = "AWS_PROXY"
  uri                     = var.order_invoke_arn
}

# Order Service - GET Specific Order

resource "aws_api_gateway_integration" "order_get" {
  rest_api_id             = aws_api_gateway_rest_api.ecommerce.id
  resource_id             = aws_api_gateway_resource.order_id.id
  http_method             = aws_api_gateway_method.order_get.http_method
  integration_http_method = "POST"
  type                    = "AWS_PROXY"
  uri                     = var.order_invoke_arn
}

# Order Service - PUT

resource "aws_api_gateway_integration" "order_put" {
  rest_api_id             = aws_api_gateway_rest_api.ecommerce.id
  resource_id             = aws_api_gateway_resource.order_id.id
  http_method             = aws_api_gateway_method.order_put.http_method
  integration_http_method = "POST"
  type                    = "AWS_PROXY"
  uri                     = var.order_invoke_arn
}


# Product Lambda Permission

resource "aws_lambda_permission" "product_permission" {
  statement_id  = "AllowAPIGatewayProduct"
  action        = "lambda:InvokeFunction"
  function_name = var.product_function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_api_gateway_rest_api.ecommerce.execution_arn}/*/*/products*"
}


# Shopping Cart Lambda Permission

resource "aws_lambda_permission" "cart_permission" {
  statement_id  = "AllowAPIGatewayCart"
  action        = "lambda:InvokeFunction"
  function_name = var.cart_function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_api_gateway_rest_api.ecommerce.execution_arn}/*/*/cart*"
}


# Order Lambda Permission

resource "aws_lambda_permission" "order_permission" {
  statement_id  = "AllowAPIGatewayOrder"
  action        = "lambda:InvokeFunction"
  function_name = var.order_function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_api_gateway_rest_api.ecommerce.execution_arn}/*/*/orders*"
}

# API Gateway Deployment

resource "aws_api_gateway_deployment" "ecommerce" {
  rest_api_id = aws_api_gateway_rest_api.ecommerce.id

  triggers = {
    redeployment = sha1(file("${path.module}/main.tf"))
  }

  depends_on = [
    aws_api_gateway_integration.products_get,
    aws_api_gateway_integration.products_post,
    aws_api_gateway_integration.product_get,
    aws_api_gateway_integration.product_put,
    aws_api_gateway_integration.product_delete,

    aws_api_gateway_integration.cart_get,
    aws_api_gateway_integration.cart_post,
    aws_api_gateway_integration.cart_put,
    aws_api_gateway_integration.cart_delete,

    aws_api_gateway_integration.orders_get,
    aws_api_gateway_integration.orders_post,
    aws_api_gateway_integration.order_get,
    aws_api_gateway_integration.order_put,

    aws_lambda_permission.product_permission,
    aws_lambda_permission.cart_permission,
    aws_lambda_permission.order_permission
  ]

  lifecycle {
    create_before_destroy = true
  }
}


# API Gateway Stage

resource "aws_api_gateway_stage" "dev" {
  rest_api_id   = aws_api_gateway_rest_api.ecommerce.id
  deployment_id = aws_api_gateway_deployment.ecommerce.id
  stage_name    = var.stage_name
}
resource "aws_api_gateway_authorizer" "cognito" {
  name          = "ecommerce-authorizer"
  rest_api_id   = aws_api_gateway_rest_api.ecommerce.id
  type          = "COGNITO_USER_POOLS"
  provider_arns = [var.user_pool_arn]

  identity_source = "method.request.header.Authorization"
}