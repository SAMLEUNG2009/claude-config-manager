# Microservices Patterns

## 服务拆分原则
- 单一职责
- 独立部署
- 数据库自治
- 通过 API 通信

## 通信模式
- 同步: REST, gRPC
- 异步: 消息队列, 事件驱动
- API Gateway: 统一入口

## 服务发现
- 客户端发现: Eureka, Consul
- 服务端发现: K8s Service

## 数据一致性
- Saga 模式: 编排式 vs 协同式
- 最终一致性
- 事件溯源

## 最佳实践
- 熔断器 (Circuit Breaker)
- 限流 (Rate Limiting)
- 分布式追踪 (Jaeger/Zipkin)
- 配置中心 (Apollo/Nacos)