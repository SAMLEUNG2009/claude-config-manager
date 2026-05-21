# Redis Patterns

## 缓存策略
- Cache-Aside: 先查缓存，未命中查数据库
- Write-Through: 同时写缓存和数据库
- TTL 过期: 设置合理的过期时间

## 常用数据结构
- String: 缓存、计数器、分布式锁
- Hash: 对象存储
- List: 消息队列
- Set: 标签、共同好友
- Sorted Set: 排行榜

## 分布式锁
SET resource:lock <unique_id> NX EX 30

## 最佳实践
- 使用 Pipeline 批量操作
- 避免大 Key (String < 10KB)
- 使用 SCAN 替代 KEYS
- 合理设置 maxmemory-policy