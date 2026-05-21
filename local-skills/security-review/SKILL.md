# Security Review

安全审查指南。

## OWASP Top 10

1. 注入防护：使用参数化查询
2. 认证：bcrypt 哈希、速率限制、JWT 过期
3. XSS：输出转义、CSP 头、避免 innerHTML
4. CSRF：Token、SameSite cookie

## 安全编码

- 最小权限原则
- 纵深防御
- 不信任用户输入