
resource "aws_dynamodb_table" "appointments" {
  name         = "NetskaleAppointments"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "appointmentId"

  attribute {
    name = "appointmentId"
    type = "S"
  }

  # Customer-specific appointment lookup
  attribute {
    name = "userSub"
    type = "S"
  }

  attribute {
    name = "createdAt"
    type = "S"
  }

  global_secondary_index {
    name            = "UserAppointmentsIndex"
    hash_key        = "userSub"
    range_key       = "createdAt"
    projection_type = "ALL"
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
