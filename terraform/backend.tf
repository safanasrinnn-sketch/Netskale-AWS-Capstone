terraform {
  backend "s3" {
    bucket       = "netskale-tfstate-191772669893-2026"
    key          = "netskale/terraform.tfstate"
    region       = "ap-southeast-2"
    encrypt      = true
    use_lockfile = true
  }
}