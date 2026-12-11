
resource "aws_iam_role" "lambda_execution" {
  name        = "NetskaleLambdaExecutionRole"
  description = "Execution role for Netskale AWS Lambda functions to access required AWS services."
  path        = "/"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect = "Allow"
        Principal = {
          Service = "lambda.amazonaws.com"
        }
        Action = "sts:AssumeRole"
      }
    ]
  })

  max_session_duration = 3600

  lifecycle {
    prevent_destroy = true
  }
}

resource "aws_iam_policy" "appointments_access" {
  name        = "NetskaleAppointmentsAccessPolicy"
  description = "Restricted permissions for AWS Lambda to manage appointment records in the NetskaleAppointments DynamoDB table."
  path        = "/"

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Sid    = "NetskaleAppointmentsTableAccess"
        Effect = "Allow"
        Action = [
          "dynamodb:GetItem",
          "dynamodb:PutItem",
          "dynamodb:UpdateItem",
          "dynamodb:DeleteItem",
          "dynamodb:Scan",
          "dynamodb:Query",
          "dynamodb:TransactWriteItems"
        ]
        Resource = [
          "arn:aws:dynamodb:ap-southeast-2:191772669893:table/NetskaleAppointments",
          "arn:aws:dynamodb:ap-southeast-2:191772669893:table/NetskaleAppointments/index/*"
        ]
      },
      {
        Sid    = "NetskaleAppointmentSlotsAccess"
        Effect = "Allow"
        Action = [
          "dynamodb:GetItem",
          "dynamodb:PutItem",
          "dynamodb:UpdateItem",
          "dynamodb:DeleteItem",
          "dynamodb:Scan",
          "dynamodb:Query",
          "dynamodb:TransactWriteItems"
        ]
        Resource = "arn:aws:dynamodb:ap-southeast-2:191772669893:table/NetskaleAppointmentSlots"
      },
      {
        Sid      = "Statement1"
        Effect   = "Allow"
        Action   = ["sns:Publish"]
        Resource = ["arn:aws:sns:ap-southeast-2:191772669893:NetskaleAppointmentNotifications"]
      }
    ]
  })

  lifecycle {
    prevent_destroy = true
  }
}

resource "aws_iam_role_policy_attachment" "lambda_basic_execution" {
  role       = aws_iam_role.lambda_execution.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole"
}

resource "aws_iam_role_policy_attachment" "appointments_access" {
  role       = aws_iam_role.lambda_execution.name
  policy_arn = aws_iam_policy.appointments_access.arn
}
