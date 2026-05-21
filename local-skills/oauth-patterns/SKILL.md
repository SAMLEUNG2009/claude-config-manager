# OAuth2 Patterns

## 授权流程
- Authorization Code: 服务端应用
- PKCE: SPA/移动端
- Client Credentials: 服务间通信

## Authorization Code + PKCE
1. 生成 code_verifier + code_challenge
2. 重定向到 /authorize?code_challenge=...
3. 用户授权后回调带 code
4. 用 code + code_verifier 换 token

## JWT 处理
```typescript
const payload = jwt.verify(token, publicKey, {
  algorithms: ['RS256'],
  issuer: 'https://auth.example.com'
});
```

## 最佳实践
- 使用 PKCE 替代 Implicit 流程
- 短期 access_token + 长期 refresh_token
- 验证 iss、aud、exp claims
- 使用 httpOnly cookie 存储 token