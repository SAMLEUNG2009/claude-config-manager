# GraphQL Patterns

## Schema 设计
```graphql
type Query {
  user(id: ID!): User
  users(filter: UserFilter): [User!]!
}

type Mutation {
  createUser(input: CreateUserInput!): User!
}
```

## N+1 问题
使用 DataLoader 批量加载：
```typescript
const userLoader = new DataLoader(async (ids) => {
  const users = await User.findByIds(ids);
  return ids.map(id => users.find(u => u.id === id));
});
```

## 最佳实践
- Input type 用于 Mutation 参数
- Connection 分页 (cursor-based)
- Fragment 复用字段集
- 使用 code-first (type-graphql) 减少重复