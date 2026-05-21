# Angular Patterns

## 组件设计
- 使用 OnPush 变更检测策略
- 优先使用 Signal 而非 BehaviorSubject
- Smart/Dumb 组件分离

## 依赖注入
- 使用 providedIn: 'root' 提供单例服务
- 使用 InjectionToken 注入配置

## 状态管理
- NgRx Signal Store 用于复杂状态
- 服务 + Signal 用于简单场景

## 路由
- 使用 canActivate 守卫
- 懒加载所有特性模块
- 使用 Route Resolver 预取数据

## 性能
- trackBy 优化 ngFor
- async pipe 自动取消订阅
- 使用 @defer 延迟加载组件

```typescript
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UserComponent {
  users = input.required<User[]>();
}
```