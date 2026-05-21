# Database Patterns

数据库设计最佳实践。

## Schema 设计

- 使用 UUID 替代自增 ID
- 软删除 (deleted_at)
- 时间戳 (created_at, updated_at)

## 查询优化

- EXPLAIN ANALYZE 分析查询
- 为 WHERE/JOIN/ORDER BY 列建索引
- 避免 SELECT *
- 游标分页替代 OFFSET