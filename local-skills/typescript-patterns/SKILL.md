# TypeScript Patterns

TypeScript 高级类型和最佳实践。

## 工具类型

```typescript
type DeepPartial<T> = { [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P] }
type StrictOmit<T, K extends keyof T> = Pick<T, Exclude<keyof T, K>>
```

## 类型安全的 API

```typescript
interface ApiResponse<T> { data: T; error: string | null; status: number }

async function fetchApi<T>(url: string): Promise<ApiResponse<T>> {
  const res = await fetch(url)
  return res.json()
}
```

## Zod 验证

```typescript
import { z } from 'zod'
const UserSchema = z.object({ id: z.string().uuid(), email: z.string().email() })
type User = z.infer<typeof UserSchema>
```
