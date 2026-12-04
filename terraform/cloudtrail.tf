resource "aws_cloudtrail" "netskale" {
  name           = "NetskaleCloudTrail"
  s3_bucket_name = "aws-cloudtrail-logs-191772669893-a97a6512"

  lifecycle {
    prevent_destroy = true
    ignore_changes  = all
  }
}