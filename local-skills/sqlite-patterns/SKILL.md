# SQLite Patterns

## 适用场景
- 嵌入式应用、本地存储
- 原型开发、测试数据库
- 单用户或低并发场景

## 性能优化
```sql
PRAGMA journal_mode = WAL;
PRAGMA synchronous = NORMAL;
PRAGMA cache_size = -64000;
PRAGMA foreign_keys = ON;
```

## 最佳实践
- 使用 WAL 模式提升并发
- 批量操作用事务包裹
- 使用 EXPLAIN QUERY PLAN 分析查询
- 避免在高并发场景使用
- 使用 FTS5 全文搜索扩展