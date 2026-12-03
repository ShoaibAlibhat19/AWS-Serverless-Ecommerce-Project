# Create Origin Access Control
resource "aws_cloudfront_origin_access_control" "frontend" {
  name                              = "the-black-store-oac"
  description                       = "Secure access to frontend S3 bucket"
  origin_access_control_origin_type = "s3"
  signing_behavior                  = "always"
  signing_protocol                  = "sigv4"
}

# Disable caching for API requests
data "aws_cloudfront_cache_policy" "api" {
  name = "Managed-CachingDisabled"
}

# Forward API request headers
data "aws_cloudfront_origin_request_policy" "api" {
  name = "Managed-AllViewerExceptHostHeader"
}

# CloudFront Function - Remove /api prefix
resource "aws_cloudfront_function" "api_rewrite" {
  name    = "the-black-store-api-rewrite"
  runtime = "cloudfront-js-2.0"
  publish = true

  code = <<-EOF
    function handler(event) {
        var request = event.request;
        request.uri = request.uri.substring(4);
        return request;
    }
  EOF
}

# Create CloudFront Distribution
resource "aws_cloudfront_distribution" "frontend" {

  enabled             = true
  is_ipv6_enabled     = true
  comment             = "The Black Store CDN"
  default_root_object = "index.html"
  price_class         = "PriceClass_All"

  aliases = [var.domain_name]

  # Origin 1 - S3 Frontend
  origin {
    domain_name              = var.bucket_regional_domain_name
    origin_id                = "S3-Frontend"
    origin_access_control_id = aws_cloudfront_origin_access_control.frontend.id
  }

  # Origin 2 - API Gateway
  origin {
    domain_name = var.api_gateway_domain_name
    origin_id   = "API-Gateway"
    origin_path = "/dev"

    custom_origin_config {
      http_port              = 80
      https_port             = 443
      origin_protocol_policy = "https-only"
      origin_ssl_protocols   = ["TLSv1.2"]
    }
  }

  # Default Cache Behavior - Frontend
  default_cache_behavior {
    target_origin_id       = "S3-Frontend"
    viewer_protocol_policy = "redirect-to-https"

    allowed_methods = ["GET", "HEAD", "OPTIONS"]
    cached_methods  = ["GET", "HEAD"]

    compress = true

    # AWS Managed CachingOptimized Policy
    cache_policy_id = "658327ea-f89d-4fab-a63d-7e88639e58f6"
  }

  # Ordered Cache Behavior - Backend API
  ordered_cache_behavior {
    path_pattern     = "/api/*"
    target_origin_id = "API-Gateway"

    viewer_protocol_policy = "https-only"

    allowed_methods = [
      "GET",
      "HEAD",
      "OPTIONS",
      "PUT",
      "POST",
      "PATCH",
      "DELETE"
    ]

    cached_methods = ["GET", "HEAD"]

    cache_policy_id = data.aws_cloudfront_cache_policy.api.id

    origin_request_policy_id = data.aws_cloudfront_origin_request_policy.api.id

    compress = true

    # Remove /api prefix before forwarding
    function_association {
      event_type   = "viewer-request"
      function_arn = aws_cloudfront_function.api_rewrite.arn
    }
  }

  # Geographic Restrictions
  restrictions {
    geo_restriction {
      restriction_type = "none"
    }
  }

  # ACM Certificate
  viewer_certificate {
    acm_certificate_arn      = var.certificate_arn
    ssl_support_method       = "sni-only"
    minimum_protocol_version = "TLSv1.2_2021"
  }

  # Associate AWS WAF
  web_acl_id = var.web_acl_arn

  tags = {
    Name    = "the-black-store-cloudfront"
    Project = "The-Black-Store"
  }
}

# Allow CloudFront to Access Private S3 Bucket
resource "aws_s3_bucket_policy" "frontend" {
  bucket = var.bucket_name

  policy = jsonencode({
    Version = "2012-10-17"

    Statement = [
      {
        Sid    = "AllowCloudFrontAccess"
        Effect = "Allow"

        Principal = {
          Service = "cloudfront.amazonaws.com"
        }

        Action   = "s3:GetObject"
        Resource = "${var.bucket_arn}/*"

        Condition = {
          StringEquals = {
            "AWS:SourceArn" = aws_cloudfront_distribution.frontend.arn
          }
        }
      }
    ]
  })
}