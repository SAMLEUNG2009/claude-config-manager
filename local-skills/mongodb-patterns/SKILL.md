# MongoDB Patterns

## 文档设计
- 嵌入 vs 引用: 频繁查询用嵌入，独立更新用引用
- 预计算: 存储冗余数据减少查询
- 分片键: 选择高基数、查询频繁的字段

## 聚合管道
```javascript
db.orders.aggregate([
  { $match: { status: 'completed' } },
  { $group: { _id: '$userId', total: { $sum: '$amount' } } },
  { $sort: { total: -1 } }
]);
```

## 索引策略
- 单字段索引: 高频查询字段
- 复合索引: 多条件查询
- 文本索引: 全文搜索
- TTL 索引: 自动过期数据

## 最佳实践
- 使用 schema 验证
- 避免 unbounded 数组
- 使用 change stream 监听变更