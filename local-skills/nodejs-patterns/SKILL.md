# Node.js Patterns

## 项目结构
```
src/
  controllers/   # 请求处理
  services/      # 业务逻辑
  repositories/  # 数据访问
  middleware/     # 中间件
  utils/         # 工具函数
  types/         # 类型定义
```

## 错误处理
```typescript
class AppError extends Error {
  constructor(public code: number, message: string) {
    super(message);
  }
}

app.use((err, req, res, next) => {
  const status = err.code || 500;
  res.status(status).json({ error: err.message });
});
```

## 最佳实践
- 使用 ESM (import/export)
- 异步错误用 try-catch，不用 callback
- 使用 zod 验证输入
- 使用 pino/winston 记录日志
- graceful shutdown 处理信号