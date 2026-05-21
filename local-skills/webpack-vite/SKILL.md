# Webpack & Vite

## Vite 配置
```typescript
export default defineConfig({
  build: {
    rollupOptions: {
      output: { manualChunks: { vendor: ['react', 'react-dom'] } }
    }
  },
  server: { proxy: { '/api': 'http://localhost:3000' } }
});
```

## 构建优化
- 代码分割: dynamic import()
- Tree Shaking: 使用 ESM
- 图片优化: vite-plugin-imagemin
- 压缩: vite-plugin-compression

## 环境变量
- .env 所有环境
- .env.local 本地覆盖
- VITE_ 前缀暴露给客户端

## 常用插件
- vite-plugin-pwa: PWA 支持
- vite-plugin-svg-icons: SVG 图标
- unplugin-auto-import: 自动导入