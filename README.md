# Claude Config Manager

一个用于管理 Claude AI 配置的桌面应用程序，基于 Electron + React + TypeScript 构建。

## 功能特性

- 🎯 **多环境管理** - 轻松切换不同的 Claude 配置环境
- 🤖 **Agent 管理** - 管理和配置多个 AI Agent
- 🔌 **MCP 服务器** - 管理 Model Context Protocol 服务器
- 📚 **Skills 库** - 内置丰富的技能模板和自定义技能管理
- 🔄 **备份恢复** - 自动备份和恢复配置
- 🎨 **规则管理** - 自定义 Claude 行为规则
- 🔗 **Hooks 管理** - 配置各种钩子和回调
- 📦 **插件市场** - 浏览和安装热门插件
- 💡 **使用指南** - 内置详细的使用文档

## 技术栈

- **前端框架**: React 18 + TypeScript
- **桌面应用**: Electron
- **状态管理**: Zustand
- **UI 样式**: Tailwind CSS
- **构建工具**: Vite
- **包管理**: npm

## 本地 Skills

项目包含 50+ 预置技能，涵盖：

### 前端开发
- React Patterns
- Vue Patterns
- Angular Patterns
- Next.js Patterns
- Svelte Patterns
- TypeScript Patterns
- CSS Modern
- Tailwind Patterns
- Webpack/Vite

### 后端开发
- Node.js Patterns
- Python Patterns
- Golang Patterns
- Rust Patterns
- Java Spring
- PHP Laravel
- Django Patterns
- FastAPI Patterns

### 数据库
- Database Patterns
- MongoDB Patterns
- Redis Patterns
- SQLite Patterns

### DevOps & Cloud
- Docker Patterns
- Kubernetes Patterns
- AWS Patterns
- Terraform Patterns
- GitHub Actions
- Nginx Config

### 架构与设计
- Microservices Patterns
- API Design
- GraphQL Patterns
- Message Queue
- OAuth Patterns
- WebSocket Patterns
- Caching Strategies
- Performance Optimization

### 工程实践
- Git Workflow
- Git Advanced
- Code Review
- Testing Patterns
- Debugging Patterns
- Error Handling
- Logging Patterns
- Security Review
- Shell Scripting
- CLI Patterns
- File I/O Patterns
- Regex Patterns

### AI & LLM
- Prompt Engineering
- LLM Integration
- LangChain Patterns

### 其他
- Design System

## 安装与运行

### 前置要求

- Node.js 16+ 
- npm 或 yarn

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

### 构建应用

```bash
npm run build
```

### 打包应用

```bash
npm run package
```

## 项目结构

```
claude-config-manager/
├── electron/           # Electron 主进程代码
│   ├── main.ts        # 主进程入口
│   └── preload.ts     # 预加载脚本
├── src/               # React 前端代码
│   ├── components/    # UI 组件
│   │   ├── agents/    # Agent 管理
│   │   ├── environments/ # 环境管理
│   │   ├── mcp/       # MCP 服务器
│   │   ├── skills/    # Skills 管理
│   │   ├── rules/     # 规则管理
│   │   ├── hooks/     # Hooks 管理
│   │   ├── backup/    # 备份管理
│   │   ├── store/     # 插件市场
│   │   ├── templates/ # 模板管理
│   │   ├── layout/    # 布局组件
│   │   └── guide/     # 使用指南
│   ├── stores/        # Zustand 状态管理
│   ├── types/         # TypeScript 类型定义
│   ├── utils/         # 工具函数
│   ├── App.tsx        # 应用根组件
│   └── main.tsx       # React 入口
├── local-skills/      # 本地 Skills 模板
└── release/          # 打包输出目录
```

## 许可证

MIT License

## 贡献

欢迎提交 Issue 和 Pull Request！
