# React Patterns

React 常用设计模式和最佳实践指南。

## 组件模式

### 组合模式 (Composition)
优先使用组合而非继承。通过 `children` 和 render props 实现灵活的组件复用。

```tsx
// 好：组合模式
function Card({ children, title }: { children: React.ReactNode; title: string }) {
  return (
    <div className="card">
      <h2>{title}</h2>
      {children}
    </div>
  )
}

// 使用
<Card title="用户信息">
  <UserProfile />
  <UserActions />
</Card>
```

### 自定义 Hooks
将状态逻辑抽取到自定义 Hooks 中，保持组件简洁。

```tsx
function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])
  return debounced
}
```

## 状态管理

### 本地状态优先
- 表单状态 → `useState`
- 复杂表单 → `useReducer`
- 跨组件共享 → Context 或 Zustand
- 服务端状态 → TanStack Query

### 不可变更新
```tsx
// 正确
setUser(prev => ({ ...prev, name: 'new name' }))
setItems(prev => prev.filter(item => item.id !== id))

// 错误 - 直接修改
user.name = 'new name'
```

## 性能优化

### memo 使用场景
- 列表项组件
- 纯展示组件被频繁重渲染
- 父组件状态变化频繁但子组件不变

### useMemo / useCallback
- 昂贵的计算用 `useMemo`
- 传递给子组件的回调用 `useCallback`
- 不要过度使用，简单计算不需要

## 错误处理

### Error Boundary
```tsx
class ErrorBoundary extends React.Component<Props, State> {
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error }
  }
  render() {
    if (this.state.hasError) return <ErrorDisplay error={this.state.error} />
    return this.props.children
  }
}
```

### Suspense + lazy
```tsx
const HeavyComponent = lazy(() => import('./HeavyComponent'))

function App() {
  return (
    <Suspense fallback={<Loading />}>
      <HeavyComponent />
    </Suspense>
  )
}
```
