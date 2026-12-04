resource "aws_s3_bucket" "frontend" {
  bucket = "netskale-aws-capstone-safa-2026"

  tags = {
    Environment = "Development"
    Project     = "Netskale"
  }

  lifecycle {
    prevent_destroy = true
  }
}