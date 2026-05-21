# Debugging Patterns

## 系统化方法
1. 复现问题
2. 缩小范围 (二分法)
3. 形成假设
4. 验证假设
5. 修复并验证

## 浏览器调试
- console.table() 表格化数据
- console.trace() 调用栈
- debugger 断点
- Performance 面板分析性能
- Network 面板分析请求

## Node.js 调试
```bash
node --inspect app.js
node --inspect-brk app.js
```

## 最佳实践
- 使用条件断点
- 使用日志点 (Logpoint)
- 使用二分法定位 bug
- 编写最小复现用例