# Design System

## 设计令牌 (Design Tokens)
```css
:root {
  --color-primary: #3b82f6;
  --spacing-sm: 0.5rem;
  --spacing-md: 1rem;
  --radius-md: 0.375rem;
  --shadow-md: 0 4px 6px -1px rgb(0 0 0 / 0.1);
}
```

## 组件设计原则
- 原子设计: Atoms -> Molecules -> Organisms
- 组合优于继承
- 受控 vs 非受控组件
- 无障碍 (a11y) 支持

## 文档
- Storybook: 组件展示
- 交互式 playground
- API 文档自动生成

## 版本管理
- 语义化版本
- 变更日志
- 渐进式迁移指南