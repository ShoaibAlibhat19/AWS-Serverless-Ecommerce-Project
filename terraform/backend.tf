terraform {
  backend "s3" {
    bucket       = "blackstore-terraform-state-shoaib"
    key          = "application/terraform.tfstate"
    region       = "us-east-1"
    encrypt      = true
    use_lockfile = true
  }
}