
resource "aws_cloudwatch_log_group" "appointment_api" {
  name              = "/aws/lambda/NetskaleAppointmentAPI"
  retention_in_days = 30

  lifecycle {
    prevent_destroy = true
  }
}

resource "aws_cloudwatch_metric_alarm" "lambda_errors" {
  alarm_name        = "NetskaleLambdaErrorAlarm"
  alarm_description = "Monitor errors in NetskaleAppointmentAPI Lambda function."

  comparison_operator = "GreaterThanOrEqualToThreshold"
  evaluation_periods  = 1
  datapoints_to_alarm = 1

  metric_name = "Errors"
  namespace   = "AWS/Lambda"
  period      = 300
  statistic   = "Sum"
  threshold   = 1

  dimensions = {
    FunctionName = "NetskaleAppointmentAPI"
  }

  treat_missing_data = "notBreaching"
  actions_enabled    = true

  alarm_actions = [
    "arn:aws:sns:ap-southeast-2:191772669893:NetskaleAppointmentNotifications"
  ]

  lifecycle {
    prevent_destroy = true
  }
}

resource "aws_cloudwatch_dashboard" "netskale" {
  dashboard_name = "NetskaleMonitoringDashboard"

  dashboard_body = jsonencode({
    widgets = [
      {
        type   = "metric"
        x      = 0
        y      = 0
        width  = 6
        height = 6

        properties = {
          view    = "timeSeries"
          stacked = false
          metrics = [
            ["AWS/Lambda", "Invocations", "FunctionName", "NetskaleAppointmentAPI"]
          ]
          region = "ap-southeast-2"
        }
      },
      {
        type   = "metric"
        x      = 6
        y      = 0
        width  = 6
        height = 6

        properties = {
          view    = "timeSeries"
          stacked = false
          metrics = [
            ["AWS/Lambda", "Errors", "FunctionName", "NetskaleAppointmentAPI"]
          ]
          region = "ap-southeast-2"
        }
      },
      {
        type   = "metric"
        x      = 12
        y      = 0
        width  = 6
        height = 6

        properties = {
          view    = "timeSeries"
          stacked = false
          metrics = [
            ["AWS/Lambda", "Duration", "FunctionName", "NetskaleAppointmentAPI"]
          ]
          region = "ap-southeast-2"
        }
      }
    ]
  })

  lifecycle {
    prevent_destroy = true
  }
}
