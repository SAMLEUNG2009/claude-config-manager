import { useState, useEffect } from 'react'
import { BookOpen, Zap, Puzzle, Server, Webhook, Database, ChevronRight } from 'lucide-react'

const GUIDE_TOPICS = [
  { id: 'getting-started', label: '快速入门', icon: <BookOpen size={16} /> },
  { id: 'api-config', label: 'API 配置', icon: <Zap size={16} /> },
  { id: 'skills', label: 'Skills 管理', icon: <Puzzle size={16} /> },
  { id: 'mcp', label: 'MCP 服务器', icon: <Server size={16} /> },
  { id: 'hooks', label: 'Hooks 钩子', icon: <Webhook size={16} /> },
  { id: 'backup', label: '备份恢复', icon: <Database size={16} /> },
]

const GUIDE_CONTENT: Record<string, string> = {
  'getting-started': `# Claude Code 快速入门

## 常用命令速查

| 命令 | 用途 |
|------|------|
| \`/plan\` | 制定实施计划 |
| \`/tdd\` | 测试驱动开发 |
| \`/code-review\` | 代码审查 |
| \`/build-fix\` | 修复构建错误 |
| \`/e2e\` | 端到端测试 |
| \`/verify\` | 验证代码变更 |
| \`/docs\` | 更新文档 |
| \`/skill-create\` | 从会话创建 Skill |
| \`/learn\` | 从会话中提取模式 |

## Skills 使用

Skills 是扩展 Claude Code 能力的 Markdown 指令文件。
- 存储位置: \`~/.claude/skills/\`
- 每个 Skill 是一个目录，包含 \`SKILL.md\` 文件
- 通过 \`/skill-name\` 命令调用

## MCP 服务器

Model Context Protocol 服务器为 Claude Code 提供额外工具：
- GitHub 集成、文件系统操作
- Web 搜索、浏览器自动化
- 数据库访问、API 调用

## Hooks 系统

Hooks 在工具调用前后自动执行：
- **PreToolUse**: 验证和拦截
- **PostToolUse**: 格式化和检查
- **Stop**: 会话结束时的清理工作`,

  'api-config': `# API 配置指南

## 配置项说明

- **Base URL**: API 端点地址
- **Auth Token**: 认证令牌
- **Model**: 默认使用的模型
- **Haiku/Sonnet/Opus Model**: 各级别模型映射

## 支持的提供商

1. **Anthropic 官方**: https://api.anthropic.com
2. **第三方代理**: 如 OpenRouter、AWS Bedrock
3. **本地模型**: Ollama、vLLM 等

## 切换配置

在 API 切换器页面，点击配置旁边的单选按钮即可激活。
激活后会自动更新 settings.json 中的环境变量。`,

  'skills': `# Skills 管理指南

## 什么是 Skills？

Skills 是基于 Markdown 的指令文件，扩展 Claude Code 的能力。
它们定义了特定任务的行为模式和最佳实践。

## 管理操作

- **启用/禁用**: 通过目录重命名实现（.disabled 后缀）
- **安装**: 从 GitHub 克隆仓库到 skills 目录
- **删除**: 移除整个 skill 目录

## 推荐 Skills

- \`tdd-workflow\`: 测试驱动开发流程
- \`security-review\`: 安全审查
- \`codebase-onboarding\`: 代码库入门
- \`deep-research\`: 深度研究`,

  'mcp': `# MCP 服务器配置

## 什么是 MCP？

Model Context Protocol (MCP) 服务器为 Claude Code 提供额外工具和上下文。

## 支持的类型

- **npx**: 通过 npx 运行 Node.js 包
- **http**: 连接远程 HTTP 服务器
- **python3**: 运行 Python 脚本
- **node**: 直接运行 Node.js 脚本

## 流行的 MCP 服务器

- \`@anthropic/mcp-server-github\`: GitHub 集成
- \`@anthropic/mcp-server-filesystem\`: 文件系统操作
- \`@anthropic/mcp-server-playwright\`: 浏览器自动化`,

  'hooks': `# Hooks 指南

## Hook 类型

| 类型 | 触发时机 |
|------|----------|
| PreToolUse | 工具执行前 |
| PostToolUse | 工具执行后 |
| Stop | 会话停止时 |
| SessionStart | 会话开始时 |
| SessionEnd | 会话结束时 |

## 常用 Hooks

- **自动格式化**: 编辑文件后自动运行 Prettier
- **类型检查**: 修改 TypeScript 文件后自动检查
- **安全检查**: 拦截危险的 git 操作
- **构建验证**: 修改代码后自动运行构建`,

  'backup': `# 备份与恢复指南

## 快照管理

- **创建快照**: 保存当前完整配置状态
- **恢复快照**: 一键恢复到任意历史状态
- **导出**: 将配置导出为 JSON 文件
- **导入**: 从 JSON 文件恢复配置

## 最佳实践

1. 在重大配置变更前创建快照
2. 定期导出配置作为离线备份
3. 为快照添加描述性名称
4. 恢复前先创建当前状态的快照`
}

export default function GuidePage() {
  const [activeTopic, setActiveTopic] = useState('getting-started')
  const [content, setContent] = useState('')

  useEffect(() => {
    setContent(GUIDE_CONTENT[activeTopic] || '# 暂无内容')
  }, [activeTopic])

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">使用指南</h1>
          <p className="page-subtitle">Claude Code 使用教程和最佳实践</p>
        </div>
      </div>

      <div className="flex gap-4 h-full">
        <div className="w-48 shrink-0 space-y-1">
          {GUIDE_TOPICS.map(topic => (
            <button key={topic.id} onClick={() => setActiveTopic(topic.id)}
              className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-left transition-all ${activeTopic === topic.id ? 'bg-claude-accent/10 text-claude-accent' : 'text-claude-muted hover:bg-white/5 hover:text-claude-text'}`}>
              {topic.icon}
              <span className="flex-1">{topic.label}</span>
              {activeTopic === topic.id && <ChevronRight size={14} />}
            </button>
          ))}
        </div>

        <div className="flex-1 card overflow-y-auto">
          <div className="prose prose-invert max-w-none">
            {content.split('\n').map((line, i) => {
              if (line.startsWith('# ')) return <h1 key={i} className="text-2xl font-bold text-claude-text mb-4">{line.slice(2)}</h1>
              if (line.startsWith('## ')) return <h2 key={i} className="text-lg font-semibold text-claude-text mt-6 mb-2">{line.slice(3)}</h2>
              if (line.startsWith('| ')) return <div key={i} className="text-sm text-claude-muted font-mono bg-white/5 px-3 py-1">{line}</div>
              if (line.startsWith('- ')) return <div key={i} className="text-sm text-claude-muted ml-4">• {line.slice(2)}</div>
              if (line.trim() === '') return <div key={i} className="h-2" />
              return <p key={i} className="text-sm text-claude-muted leading-relaxed">{line}</p>
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
