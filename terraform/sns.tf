resource "aws_sns_topic" "appointment_notifications" {
  name = "NetskaleAppointmentNotifications"

  lifecycle {
    prevent_destroy = true
    ignore_changes  = all
  }
}