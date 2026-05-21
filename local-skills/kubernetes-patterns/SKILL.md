# Kubernetes Patterns

## Deployment
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: app
spec:
  replicas: 3
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  template:
    spec:
      containers:
      - name: app
        resources:
          requests: { cpu: 100m, memory: 128Mi }
          limits: { cpu: 500m, memory: 512Mi }
        readinessProbe:
          httpGet: { path: /health, port: 8080 }
```

## 最佳实践
- 使用 ConfigMap/Secret 管理配置
- 设置 resource limits
- 配置 liveness/readiness probe
- 使用 HPA 自动扩缩容
- 使用 NetworkPolicy 限制流量