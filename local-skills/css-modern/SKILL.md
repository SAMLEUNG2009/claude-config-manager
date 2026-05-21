# Modern CSS

## CSS Grid 布局
```css
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 1rem;
}
```

## Container Query
```css
.card-container { container-type: inline-size; }
@container (min-width: 400px) {
  .card { display: flex; }
}
```

## Cascade Layers
```css
@layer reset, base, components, utilities;
@layer components {
  .btn { padding: 0.5rem 1rem; }
}
```

## 常用技巧
- aspect-ratio: 16/9 控制宽高比
- place-items: center 完美居中
- :has() 选择器实现父选择
- color-mix() 颜色混合
- scroll-snap 平滑滚动
- view-transition 页面过渡动画