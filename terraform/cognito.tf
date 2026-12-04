
# Cognito User Pool
resource "aws_cognito_user_pool" "netskale" {
  name = "User pool - g2u5wk"

  lifecycle {
    prevent_destroy = true
    ignore_changes  = all
  }
}

# Cognito App Client
resource "aws_cognito_user_pool_client" "web_app" {
  name         = "My SPA app - g2u5wk Netskale-Web-App"
  user_pool_id = aws_cognito_user_pool.netskale.id

  lifecycle {
    prevent_destroy = true
    ignore_changes  = all
  }
}

# Cognito Domain
resource "aws_cognito_user_pool_domain" "netskale" {
  domain       = "ap-southeast-2wahywlfhb"
  user_pool_id = aws_cognito_user_pool.netskale.id

  lifecycle {
    prevent_destroy = true
    ignore_changes  = all
  }
}

# Cognito Admins Group
resource "aws_cognito_user_group" "admins" {
  user_pool_id = aws_cognito_user_pool.netskale.id
  name         = "Admins"

  lifecycle {
    prevent_destroy = true
    ignore_changes  = all
  }
}
