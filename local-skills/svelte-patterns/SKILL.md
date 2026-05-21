# Svelte Patterns

## Svelte 5 Runes
- $state() 声明响应式状态
- $derived() 派生计算值
- $effect() 副作用处理

## 组件设计
- 使用 $props() 解构 props
- 使用 $bindable() 实现双向绑定
- Snippet 替代 slot

## SvelteKit
- +page.server.ts 处理服务端逻辑
- +layout.ts 共享布局数据
- Form actions 处理表单提交

## 数据加载
```typescript
export const load = async ({ fetch }) => {
  const res = await fetch('/api/users');
  return { users: await res.json() };
};
```

## 路由
- 文件系统路由
- [slug] 动态路由
- [...rest] 捕获路由
- (group) 路由分组