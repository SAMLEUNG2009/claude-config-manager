# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Claude Config Manager 是一个 Electron + React 桌面应用，用于一站式管理 Claude Code 的所有配置：API 切换、Skills、Agents、MCP Servers、Hooks、Rules、备份恢复等。

## Tech Stack

- **Electron 32** - 桌面应用框架
- **React 18** + **TypeScript** - 前端 UI
- **Vite 5** - 构建工具
- **Tailwind CSS 3** - 样式系统（暗色主题，使用 `claude-*` 色彩变量）
- **Zustand** - 状态管理
- **React Router 6** - 路由
- **Lucide React** - 图标库
- **electron-store** - 持久化存储
- **simple-git** - Git 操作（克隆插件）

## Commands

```bash
# 安装依赖
npm install

# 开发模式（同时启动 Vite + Electron）
npm run dev

# 构建生产版本
npm run build

# 打包为 Windows 安装程序
npm run electron:build
```

## Architecture

```
electron/
├── main.ts          # Electron 主进程：窗口管理、IPC 处理、所有服务类
└── preload.ts       # 预加载脚本：通过 contextBridge 暴露 API

src/
├── main.tsx         # React 入口
├── App.tsx          # 路由配置和布局
├── stores/
│   └── configStore.ts  # Zustand 全局状态（所有数据获取和操作）
├── types/
│   ├── index.ts     # 类型定义
│   └── electron.d.ts # window.api 类型声明
└── components/
    ├── layout/      # Sidebar, Header, StatusBar
    ├── api-switcher/ # API 配置切换
    ├── skills/      # Skills 管理
    ├── agents/      # Agents 管理
    ├── mcp/         # MCP 服务器管理
    ├── hooks/       # Hooks 管理
    ├── rules/       # Rules 管理
    ├── guide/       # 使用指南（内置 Markdown 内容）
    ├── health/      # 配置健康检查
    ├── templates/   # 配置模板（前端/Python/安全套装）
    ├── environments/ # 多环境切换
    ├── store/       # 插件商店（GitHub 搜索）
    └── backup/      # 备份快照管理
```

## Key Design Decisions

1. **服务类在 main.ts 中**: ConfigEngine、SkillManager 等 9 个服务类全部在 `electron/main.ts` 中，通过 IPC handlers 暴露给渲染进程
2. **启禁用机制**: Skills/Agents 的启用/禁用通过目录重命名实现（添加 `.disabled` 后缀）
3. **配置根目录**: `~/.claude/`（即 `C:\Users\sam\.claude\`）
4. **API 切换**: 修改 `settings.json` 的 `env` 字段，同时更新 electron-store 中的配置记录
5. **模板系统**: 预设了 3 个配置模板（前端开发、Python 全栈、安全审计），数据存在 electron-store 中
6. **指南内容**: 内置 6 个主题的 Markdown 指南，存储在 GuidePage 组件中

## IPC Communication

渲染进程通过 `window.api` 调用主进程方法，所有调用都是异步的（`ipcRenderer.invoke` / `ipcMain.handle`）。

## Styling

- 暗色主题：`bg-claude-bg` (#1a1a2e), `bg-claude-sidebar` (#16213e), `bg-claude-card` (#0f3460)
- 强调色：`text-claude-accent` (#e94560)
- 使用 Tailwind 的 `@layer components` 定义了 `.btn-primary`, `.card`, `.input` 等复用样式类
