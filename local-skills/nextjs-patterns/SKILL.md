# Next.js Patterns

Next.js 14+ App Router 最佳实践。

## 数据获取

Server Component 直接 async，Client Component 用 hooks。

## 缓存

fetch 默认缓存，no-store 禁用，revalidate 设置时间。

## Server Actions

use server 指令，配合 revalidatePath 清除缓存。