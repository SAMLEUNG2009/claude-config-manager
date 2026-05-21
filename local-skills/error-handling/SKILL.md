# Error Handling

## 错误分类
- 编程错误: bug，需要修复
- 操作错误: 网络超时、磁盘满
- 用户错误: 输入无效

## 自定义错误
```typescript
class AppError extends Error {
  constructor(
    public code: string,
    public statusCode: number,
    message: string
  ) { super(message); }
}

throw new AppError('USER_NOT_FOUND', 404, 'User not found');
```

## 全局处理
```typescript
process.on('unhandledRejection', (err) => {
  logger.fatal(err);
  process.exit(1);
});
```

## 最佳实践
- 区分可恢复和不可恢复错误
- 提供错误码便于国际化
- 用户友好的错误消息
- 详细的开发日志