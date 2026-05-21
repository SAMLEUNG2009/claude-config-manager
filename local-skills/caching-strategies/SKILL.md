# Caching Strategies

## 缓存模式
- Cache-Aside: 应用管理缓存
- Write-Through: 同步写缓存和数据库
- Write-Behind: 异步写数据库
- Read-Through: 缓存层自动加载

## HTTP 缓存
```
Cache-Control: public, max-age=3600
ETag: "abc123"
Last-Modified: Wed, 21 Oct 2015 07:28:00 GMT
```

## 应用层缓存
- 内存缓存: node-cache, LRU
- 分布式缓存: Redis, Memcached
- CDN 缓存: CloudFront, Cloudflare

## 最佳实践
- 设置合理的 TTL
- 缓存击穿: 使用互斥锁
- 缓存雪崩: 随机化 TTL
- 缓存穿透: 布隆过滤器