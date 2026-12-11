
# HTTP API
resource "aws_apigatewayv2_api" "netskale" {
  name          = "Netskale-Appointment-HTTP-API"
  protocol_type = "HTTP"

  cors_configuration {
    allow_credentials = false
    allow_headers     = ["content-type", "authorization"]
    allow_methods     = ["GET", "POST", "PUT", "DELETE", "OPTIONS"]
    allow_origins = [
      "https://dky1duf17k6pc.cloudfront.net",
      "http://localhost:8080"
    ]
    max_age = 300
  }

  lifecycle {
    prevent_destroy = true
  }
}

# Cognito JWT Authorizer
resource "aws_apigatewayv2_authorizer" "cognito" {
  api_id           = aws_apigatewayv2_api.netskale.id
  name             = "NetskaleCognitoAuthorizer"
  authorizer_type  = "JWT"
  identity_sources = ["$request.header.Authorization"]

  jwt_configuration {
    audience = ["4cud8g9egar4kk4p6krepa2ov5"]
    issuer   = "https://cognito-idp.ap-southeast-2.amazonaws.com/ap-southeast-2_WAHywlfhB"
  }

  lifecycle {
    prevent_destroy = true
  }
}

# Lambda Integrations
resource "aws_apigatewayv2_integration" "get_appointment" {
  api_id                 = aws_apigatewayv2_api.netskale.id
  integration_type       = "AWS_PROXY"
  integration_method     = "POST"
  integration_uri        = aws_lambda_function.appointment_api.arn
  connection_type        = "INTERNET"
  payload_format_version = "2.0"
  timeout_milliseconds   = 30000

  lifecycle {
    prevent_destroy = true
  }
}

resource "aws_apigatewayv2_integration" "post_appointments" {
  api_id                 = aws_apigatewayv2_api.netskale.id
  integration_type       = "AWS_PROXY"
  integration_method     = "POST"
  integration_uri        = aws_lambda_function.appointment_api.arn
  connection_type        = "INTERNET"
  payload_format_version = "2.0"
  timeout_milliseconds   = 30000

  lifecycle {
    prevent_destroy = true
  }
}

resource "aws_apigatewayv2_integration" "get_appointments" {
  api_id                 = aws_apigatewayv2_api.netskale.id
  integration_type       = "AWS_PROXY"
  integration_method     = "POST"
  integration_uri        = aws_lambda_function.appointment_api.arn
  connection_type        = "INTERNET"
  payload_format_version = "2.0"
  timeout_milliseconds   = 30000

  lifecycle {
    prevent_destroy = true
  }
}

resource "aws_apigatewayv2_integration" "put_appointment" {
  api_id                 = aws_apigatewayv2_api.netskale.id
  integration_type       = "AWS_PROXY"
  integration_method     = "POST"
  integration_uri        = aws_lambda_function.appointment_api.arn
  connection_type        = "INTERNET"
  payload_format_version = "2.0"
  timeout_milliseconds   = 30000

  lifecycle {
    prevent_destroy = true
  }
}

resource "aws_apigatewayv2_integration" "delete_appointment" {
  api_id                 = aws_apigatewayv2_api.netskale.id
  integration_type       = "AWS_PROXY"
  integration_method     = "POST"
  integration_uri        = aws_lambda_function.appointment_api.arn
  connection_type        = "INTERNET"
  payload_format_version = "2.0"
  timeout_milliseconds   = 30000

  lifecycle {
    prevent_destroy = true
  }
}

# Customer Appointment Cancellation Lambda Integration
resource "aws_apigatewayv2_integration" "cancel_appointment" {
  api_id                 = aws_apigatewayv2_api.netskale.id
  integration_type       = "AWS_PROXY"
  integration_method     = "POST"
  integration_uri        = aws_lambda_function.appointment_api.arn
  connection_type        = "INTERNET"
  payload_format_version = "2.0"
  timeout_milliseconds   = 30000

  lifecycle {
    prevent_destroy = true
  }
}


# Availability Lambda Integration
resource "aws_apigatewayv2_integration" "get_availability" {
  api_id                 = aws_apigatewayv2_api.netskale.id
  integration_type       = "AWS_PROXY"
  integration_method     = "POST"
  integration_uri        = aws_lambda_function.appointment_api.arn
  connection_type        = "INTERNET"
  payload_format_version = "2.0"
  timeout_milliseconds   = 30000

  lifecycle {
    prevent_destroy = true
  }
}
# API Routes
resource "aws_apigatewayv2_route" "get_appointment" {
  api_id             = aws_apigatewayv2_api.netskale.id
  route_key          = "GET /appointments/{appointmentId}"
  authorization_type = "JWT"
  authorizer_id      = aws_apigatewayv2_authorizer.cognito.id
  target             = "integrations/${aws_apigatewayv2_integration.get_appointment.id}"

  lifecycle {
    prevent_destroy = true
  }
}

resource "aws_apigatewayv2_route" "post_appointments" {
  api_id             = aws_apigatewayv2_api.netskale.id
  route_key          = "POST /appointments"
  authorization_type = "JWT"
  authorizer_id      = aws_apigatewayv2_authorizer.cognito.id
  target             = "integrations/${aws_apigatewayv2_integration.post_appointments.id}"

  lifecycle {
    prevent_destroy = true
  }
}

resource "aws_apigatewayv2_route" "get_appointments" {
  api_id             = aws_apigatewayv2_api.netskale.id
  route_key          = "GET /appointments"
  authorization_type = "JWT"
  authorizer_id      = aws_apigatewayv2_authorizer.cognito.id
  target             = "integrations/${aws_apigatewayv2_integration.get_appointments.id}"

  lifecycle {
    prevent_destroy = true
  }
}

resource "aws_apigatewayv2_route" "put_appointment" {
  api_id             = aws_apigatewayv2_api.netskale.id
  route_key          = "PUT /appointments/{appointmentId}"
  authorization_type = "JWT"
  authorizer_id      = aws_apigatewayv2_authorizer.cognito.id
  target             = "integrations/${aws_apigatewayv2_integration.put_appointment.id}"

  lifecycle {
    prevent_destroy = true
  }
}

resource "aws_apigatewayv2_route" "delete_appointment" {
  api_id             = aws_apigatewayv2_api.netskale.id
  route_key          = "DELETE /appointments/{appointmentId}"
  authorization_type = "JWT"
  authorizer_id      = aws_apigatewayv2_authorizer.cognito.id
  target             = "integrations/${aws_apigatewayv2_integration.delete_appointment.id}"

  lifecycle {
    prevent_destroy = true
  }
}

# Customer Appointment Cancellation API Route
resource "aws_apigatewayv2_route" "cancel_appointment" {
  api_id             = aws_apigatewayv2_api.netskale.id
  route_key          = "POST /appointments/{appointmentId}/cancel"
  authorization_type = "JWT"
  authorizer_id      = aws_apigatewayv2_authorizer.cognito.id
  target             = "integrations/${aws_apigatewayv2_integration.cancel_appointment.id}"

  lifecycle {
    prevent_destroy = true
  }
}


# Availability API Route
resource "aws_apigatewayv2_route" "get_availability" {
  api_id             = aws_apigatewayv2_api.netskale.id
  route_key          = "GET /availability"
  authorization_type = "JWT"
  authorizer_id      = aws_apigatewayv2_authorizer.cognito.id
  target             = "integrations/${aws_apigatewayv2_integration.get_availability.id}"

  lifecycle {
    prevent_destroy = true
  }
}
# Default Stage
resource "aws_apigatewayv2_stage" "default" {
  api_id      = aws_apigatewayv2_api.netskale.id
  name        = "$default"
  auto_deploy = true

  default_route_settings {
    detailed_metrics_enabled = false
  }

  lifecycle {
    prevent_destroy = true
  }
}
