# GitHub Actions

## 工作流模板
```yaml
name: CI
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v4
    - uses: actions/setup-node@v4
      with: { node-version: '20' }
    - run: npm ci
    - run: npm test
    - run: npm run build
```

## 矩阵构建
```yaml
strategy:
  matrix:
    node: [18, 20, 22]
    os: [ubuntu-latest, windows-latest]
```

## 最佳实践
- 使用 actions/cache 缓存依赖
- 使用 secrets 管理敏感信息
- 使用 concurrency 避免重复运行
- 使用 reusable workflows 复用逻辑