# Testing Patterns

测试最佳实践。

## 测试金字塔

- E2E: 少量关键流程
- Integration: API、数据库、组件
- Unit: 大量快速单元测试

## AAA 模式

Arrange → Act → Assert

## Mock 策略

- 外部 API → Mock
- 数据库 → 测试数据库
- 时间 → Mock Date