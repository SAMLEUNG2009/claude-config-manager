# Logging Patterns

## 结构化日志
```typescript
import pino from 'pino';
const logger = pino({ level: 'info' });

logger.info({ userId: 123, action: 'login' }, 'User logged in');
logger.error({ err: error, requestId }, 'Request failed');
```

## 日志级别
- error: 需要立即处理的错误
- warn: 潜在问题
- info: 关键业务事件
- debug: 开发调试信息

## 最佳实践
- 使用 JSON 格式 (便于解析)
- 包含 request-id (链路追踪)
- 避免日志敏感信息
- 使用日志聚合 (ELK/Loki)
- 设置日志轮转