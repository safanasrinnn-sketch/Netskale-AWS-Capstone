resource "aws_dynamodb_table" "appointments" {
  name         = "NetskaleAppointments"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "appointmentId"

  attribute {
    name = "appointmentId"
    type = "S"
  }

  lifecycle {
    prevent_destroy = true
  }
}

resource "aws_dynamodb_table" "appointment_slots" {
  name         = "NetskaleAppointmentSlots"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "slotId"

  attribute {
    name = "slotId"
    type = "S"
  }

  lifecycle {
    prevent_destroy = true
  }
}