
resource "aws_lambda_function" "appointment_api" {
  function_name = "NetskaleAppointmentAPI"
  role          = "arn:aws:iam::191772669893:role/NetskaleLambdaExecutionRole"

  runtime       = "nodejs22.x"
  handler       = "index.handler"
  timeout       = 3
  memory_size   = 128
  architectures = ["arm64"]

  filename         = "${path.module}/lambda-package.zip"
  source_code_hash = filebase64sha256("${path.module}/lambda-package.zip")

  ephemeral_storage {
    size = 512
  }

  tracing_config {
    mode = "PassThrough"
  }

  logging_config {
    log_format = "Text"
    log_group  = "/aws/lambda/NetskaleAppointmentAPI"
  }

  lifecycle {
    prevent_destroy = true

    ignore_changes = [
      filename,
      source_code_hash,
      publish
    ]
  }
}
