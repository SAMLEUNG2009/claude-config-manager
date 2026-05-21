// API 配置
export interface ApiConfig {
  id: string
  name: string
  baseUrl: string
  authToken: string
  model: string
  haikuModel: string
  sonnetModel: string
  opusModel: string
  group: 'production' | 'testing' | 'local' | 'custom'
  isActive: boolean
  createdAt: string
}

// Skill
export interface Skill {
  name: string
  description: string
  path: string
  origin: string
  isEnabled: boolean
  content: string
}

// Agent
export interface Agent {
  name: string
  description: string
  path: string
  content: string
  isEnabled: boolean
}

// MCP Server
export interface McpServer {
  name: string
  type: 'npx' | 'http' | 'python3' | 'node'
  command?: string
  args?: string[]
  url?: string
  env?: Record<string, string>
  description: string
  isEnabled: boolean
}

// Hook
export interface Hook {
  name: string
  type: 'PreToolUse' | 'PostToolUse' | 'Stop' | 'SessionStart' | 'SessionEnd'
  script: string
  description: string
  isEnabled: boolean
}

// Rule
export interface Rule {
  language: string
  files: RuleFile[]
}

export interface RuleFile {
  name: string
  path: string
  content: string
}

// 配置模板
export interface ConfigTemplate {
  id: string
  name: string
  description: string
  icon: string
  skills: string[]
  agents: string[]
  mcpServers: string[]
  rules: string[]
}

// 环境配置
export interface Environment {
  id: string
  name: string
  apiConfig: ApiConfig
  description: string
  isActive: boolean
}

// 备份快照
export interface BackupSnapshot {
  id: string
  name: string
  timestamp: string
  description: string
  files: { path: string; content: string }[]
}

// 健康检查
export interface HealthCheckResult {
  status: 'ok' | 'warning' | 'error'
  category: string
  message: string
  details?: string
  fix?: string
}

// GitHub 搜索结果
export interface GitHubRepo {
  name: string
  fullName: string
  description: string
  stars: number
  url: string
  owner: string
  defaultBranch: string
}

// 安装状态
export interface InstallProgress {
  status: 'idle' | 'downloading' | 'installing' | 'done' | 'error'
  progress: number
  message: string
}

// 侧边栏导航项
export interface NavItem {
  id: string
  label: string
  icon: string
  path: string
  badge?: number
}
