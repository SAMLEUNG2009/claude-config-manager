# Terraform Patterns

## 项目结构
```
infrastructure/
  modules/
    vpc/
    ecs/
    rds/
  environments/
    dev/
    prod/
  main.tf
```

## 模块化
```hcl
module "vpc" {
  source = "./modules/vpc"
  cidr_block = var.vpc_cidr
  environment = var.environment
}
```

## 最佳实践
- 使用 remote state (S3 + DynamoDB)
- 使用 workspace 管理环境
- 使用 tfvars 管理变量
- 使用 terraform plan 审查变更
- 锁定 provider 版本