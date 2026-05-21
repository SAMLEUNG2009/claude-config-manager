import { app, BrowserWindow, ipcMain, dialog } from 'electron'
import path from 'path'
import fs from 'fs/promises'
import Store from 'electron-store'

// Type definitions
interface ApiConfig {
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

interface Skill {
  name: string
  description: string
  path: string
  origin: string
  isEnabled: boolean
  content: string
}

interface Agent {
  name: string
  description: string
  path: string
  content: string
  isEnabled: boolean
}

interface McpServer {
  name: string
  type: 'npx' | 'http' | 'python3' | 'node'
  command?: string
  args?: string[]
  url?: string
  env?: Record<string, string>
  description: string
  isEnabled: boolean
}

interface Hook {
  name: string
  type: 'PreToolUse' | 'PostToolUse' | 'Stop' | 'SessionStart' | 'SessionEnd'
  script: string
  description: string
  isEnabled: boolean
}

interface RuleFile {
  name: string
  path: string
  content: string
}

interface Rule {
  language: string
  files: RuleFile[]
}

interface ConfigTemplate {
  id: string
  name: string
  description: string
  icon: string
  skills: string[]
  agents: string[]
  mcpServers: string[]
  rules: string[]
}

interface Environment {
  id: string
  name: string
  apiConfig: ApiConfig
  description: string
  isActive: boolean
}

interface BackupSnapshot {
  id: string
  name: string
  timestamp: string
  description: string
  files: { path: string; content: string }[]
}

interface HealthCheckResult {
  status: 'ok' | 'warning' | 'error'
  category: string
  message: string
  details?: string
  fix?: string
}

interface GitHubRepo {
  name: string
  fullName: string
  description: string
  stars: number
  url: string
  owner: string
  defaultBranch: string
}

// Electron Store schema
interface StoreSchema {
  apiConfigs: ApiConfig[]
  environments: Environment[]
  templates: ConfigTemplate[]
  activeApiConfigId: string | null
  activeEnvironmentId: string | null
}

const BUILTIN_TEMPLATES = [
  {
    id: 'frontend-dev',
    name: '前端开发套装',
    description: '适用于 React/Vue/Angular 前端开发的推荐配置',
    icon: '🎨',
    skills: ['react-patterns', 'typescript-patterns', 'tailwind-patterns', 'css-modern', 'webpack-vite'],
    agents: ['frontend-developer', 'code-reviewer'],
    mcpServers: ['github', 'filesystem', 'playwright'],
    rules: ['typescript']
  },
  {
    id: 'react-nextjs',
    name: 'React + Next.js 全栈',
    description: 'React 生态全栈开发：Next.js + Tailwind + 测试',
    icon: '⚛️',
    skills: ['react-patterns', 'nextjs-patterns', 'typescript-patterns', 'tailwind-patterns', 'testing-patterns'],
    agents: ['frontend-developer', 'code-reviewer', 'tdd-guide'],
    mcpServers: ['github', 'filesystem', 'playwright', 'supabase'],
    rules: ['typescript']
  },
  {
    id: 'vue-nuxt',
    name: 'Vue + Nuxt 全栈',
    description: 'Vue 3 生态：Nuxt + Pinia + UnoCSS',
    icon: '💚',
    skills: ['vue-patterns', 'typescript-patterns', 'tailwind-patterns', 'css-modern'],
    agents: ['frontend-developer', 'code-reviewer'],
    mcpServers: ['github', 'filesystem', 'playwright'],
    rules: ['typescript']
  },
  {
    id: 'python-fullstack',
    name: 'Python 全栈套装',
    description: '适用于 Python 后端和数据科学的推荐配置',
    icon: '🐍',
    skills: ['python-patterns', 'django-patterns', 'fastapi-patterns', 'database-patterns', 'redis-patterns'],
    agents: ['python-reviewer', 'data-engineer'],
    mcpServers: ['github', 'filesystem', 'supabase'],
    rules: ['python']
  },
  {
    id: 'python-ai',
    name: 'Python AI/ML 套装',
    description: 'LLM 应用开发：LangChain + Prompt 工程 + 向量数据库',
    icon: '🤖',
    skills: ['python-patterns', 'llm-integration', 'langchain-patterns', 'prompt-engineering'],
    agents: ['python-reviewer', 'ai-engineer'],
    mcpServers: ['github', 'filesystem'],
    rules: ['python']
  },
  {
    id: 'node-backend',
    name: 'Node.js 后端套装',
    description: 'Node.js API 开发：Express/Fastify + 数据库 + 缓存',
    icon: '🟢',
    skills: ['nodejs-patterns', 'typescript-patterns', 'database-patterns', 'redis-patterns', 'api-design', 'logging-patterns'],
    agents: ['backend-architect', 'code-reviewer'],
    mcpServers: ['github', 'filesystem', 'supabase'],
    rules: ['typescript']
  },
  {
    id: 'golang-backend',
    name: 'Go 后端套装',
    description: 'Go 微服务开发：高性能 API + 并发模式',
    icon: '🐹',
    skills: ['golang-patterns', 'api-design', 'database-patterns', 'docker-patterns', 'logging-patterns'],
    agents: ['go-reviewer', 'backend-architect'],
    mcpServers: ['github', 'filesystem'],
    rules: ['golang']
  },
  {
    id: 'devops-infra',
    name: 'DevOps 基础设施',
    description: '容器化 + K8s + CI/CD + IaC 全套配置',
    icon: '🚀',
    skills: ['docker-patterns', 'kubernetes-patterns', 'terraform-patterns', 'github-actions', 'nginx-config'],
    agents: ['devops-automator', 'sre'],
    mcpServers: ['github', 'filesystem'],
    rules: ['common']
  },
  {
    id: 'security-audit',
    name: '安全审计套装',
    description: '专注于安全审查和漏洞检测的配置',
    icon: '🔒',
    skills: ['security-review', 'oauth-patterns', 'error-handling'],
    agents: ['security-reviewer', 'code-reviewer'],
    mcpServers: ['github', 'exa-web-search'],
    rules: ['common']
  },
  {
    id: 'full-workflow',
    name: '完整工作流套装',
    description: '规划 → TDD → 代码审查 → 安全扫描全流程',
    icon: '✅',
    skills: ['typescript-patterns', 'testing-patterns', 'code-review', 'security-review', 'git-workflow', 'debugging-patterns'],
    agents: ['planner', 'tdd-guide', 'code-reviewer', 'security-reviewer'],
    mcpServers: ['github', 'filesystem', 'playwright'],
    rules: ['typescript', 'common']
  },
  {
    id: 'web-development',
    name: 'Web 网页开发套装',
    description: '全栈 Web 开发：前端 + 后端 + 数据库 + 部署',
    icon: '🌐',
    skills: ['react-patterns', 'nextjs-patterns', 'typescript-patterns', 'tailwind-patterns', 'css-modern', 'nodejs-patterns', 'database-patterns', 'redis-patterns', 'api-design', 'testing-patterns', 'docker-patterns', 'nginx-config'],
    agents: ['frontend-developer', 'backend-architect', 'code-reviewer', 'tdd-guide'],
    mcpServers: ['github', 'filesystem', 'playwright', 'supabase'],
    rules: ['typescript', 'common']
  },
  {
    id: 'mobile-app',
    name: 'APP 移动端开发套装',
    description: 'iOS/Android 跨平台开发：React Native / Flutter',
    icon: '📱',
    skills: ['react-patterns', 'typescript-patterns', 'css-modern', 'api-design', 'testing-patterns', 'debugging-patterns', 'oauth-patterns', 'error-handling', 'logging-patterns'],
    agents: ['mobile-app-builder', 'frontend-developer', 'code-reviewer', 'security-reviewer'],
    mcpServers: ['github', 'filesystem', 'playwright'],
    rules: ['typescript', 'common']
  },
  {
    id: 'game-development',
    name: '游戏开发套装',
    description: 'Unity/Unreal/Godot 游戏开发与优化',
    icon: '🎮',
    skills: ['performance-optimization', 'debugging-patterns', 'git-workflow', 'logging-patterns', 'file-io-patterns'],
    agents: ['game-designer', 'game-audio-engineer', 'technical-artist', 'level-designer', 'code-reviewer'],
    mcpServers: ['github', 'filesystem'],
    rules: ['common']
  }
]

let store: InstanceType<typeof Store<StoreSchema>>

// Paths (resolved lazily after app is ready)
let CLAUDE_CONFIG_ROOT: string
let SETTINGS_PATH: string
let SKILLS_DIR: string
let AGENTS_DIR: string
let MCP_CONFIG_PATH: string
let HOOKS_CONFIG_PATH: string
let HOOKS_DIR: string
let RULES_DIR: string
let SNAPSHOT_DIR: string

function initializePaths(): void {
  CLAUDE_CONFIG_ROOT = path.join(app.getPath('home'), '.claude')
  SETTINGS_PATH = path.join(CLAUDE_CONFIG_ROOT, 'settings.json')
  SKILLS_DIR = path.join(CLAUDE_CONFIG_ROOT, 'skills')
  AGENTS_DIR = path.join(CLAUDE_CONFIG_ROOT, 'agents')
  MCP_CONFIG_PATH = path.join(CLAUDE_CONFIG_ROOT, 'mcp-configs', 'mcp-servers.json')
  HOOKS_CONFIG_PATH = path.join(CLAUDE_CONFIG_ROOT, 'hooks', 'hooks.json')
  HOOKS_DIR = path.join(CLAUDE_CONFIG_ROOT, 'hooks')
  RULES_DIR = path.join(CLAUDE_CONFIG_ROOT, 'rules')
  SNAPSHOT_DIR = path.join(CLAUDE_CONFIG_ROOT, 'snapshots')

  store = new Store<StoreSchema>({
    defaults: {
      apiConfigs: [],
      environments: [],
      templates: BUILTIN_TEMPLATES,
      activeApiConfigId: null,
      activeEnvironmentId: null
    }
  })
  // 每次启动强制同步内置模板（确保代码更新后用户能看到最新模板）
  store.set('templates', BUILTIN_TEMPLATES)
}

let mainWindow: BrowserWindow | null = null

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    backgroundColor: '#1a1a2e',
    frame: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    },
    show: false
  })

  mainWindow.once('ready-to-show', () => {
    mainWindow?.show()
  })

  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL)
  } else {
    // 打包后 __dirname 指向 resources/app.asar/dist-electron
    // index.html 在 resources/app.asar/dist/index.html
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'))
  }

  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

// Utility helpers
async function ensureDir(dirPath: string): Promise<void> {
  try {
    await fs.access(dirPath)
  } catch {
    await fs.mkdir(dirPath, { recursive: true })
  }
}

async function readFileSafe(filePath: string): Promise<string> {
  try {
    return await fs.readFile(filePath, 'utf-8')
  } catch {
    return ''
  }
}

async function writeFileSafe(filePath: string, content: string): Promise<void> {
  const dir = path.dirname(filePath)
  await ensureDir(dir)
  await fs.writeFile(filePath, content, 'utf-8')
}

async function removeFileSafe(filePath: string): Promise<void> {
  try {
    await fs.unlink(filePath)
  } catch {}
}

async function dirExists(dirPath: string): Promise<boolean> {
  try {
    const stat = await fs.stat(dirPath)
    return stat.isDirectory()
  } catch {
    return false
  }
}

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

async function listDirectory(dirPath: string): Promise<string[]> {
  if (!(await dirExists(dirPath))) return []
  return fs.readdir(dirPath)
}

// Service: Config Engine
class ConfigEngine {
  async getSettings(): Promise<Record<string, unknown>> {
    const raw = await readFileSafe(SETTINGS_PATH)
    if (!raw) return {}
    try {
      return JSON.parse(raw) as Record<string, unknown>
    } catch {
      return {}
    }
  }

  async updateSettings(settings: Record<string, unknown>): Promise<Record<string, unknown>> {
    await writeFileSafe(SETTINGS_PATH, JSON.stringify(settings, null, 2))
    return settings
  }

  async getApiConfigs(): Promise<ApiConfig[]> {
    return store.get('apiConfigs')
  }

  async saveApiConfig(config: ApiConfig): Promise<ApiConfig> {
    const configs = [...store.get('apiConfigs')]
    const idx = configs.findIndex((c) => c.id === config.id)
    if (idx >= 0) {
      configs[idx] = config
    } else {
      configs.push(config)
    }
    store.set('apiConfigs', configs)
    return config
  }

  async deleteApiConfig(id: string): Promise<void> {
    const configs = store.get('apiConfigs').filter((c) => c.id !== id)
    store.set('apiConfigs', configs)
  }

  async activateApiConfig(id: string): Promise<ApiConfig[]> {
    const configs = store.get('apiConfigs').map((c) => ({
      ...c,
      isActive: c.id === id
    }))
    store.set('apiConfigs', configs)
    store.set('activeApiConfigId', id)
    return configs
  }
}

// Service: Skill Manager
class SkillManager {
  async list(): Promise<Skill[]> {
    await ensureDir(SKILLS_DIR)
    const entries = await listDirectory(SKILLS_DIR)
    const skills: Skill[] = []

    for (const entry of entries) {
      const entryPath = path.join(SKILLS_DIR, entry)
      const stat = await fs.stat(entryPath).catch(() => null)
      if (!stat) continue

      if (stat.isDirectory()) {
        const skillMd = path.join(entryPath, 'SKILL.md')
        const content = await readFileSafe(skillMd)
        const disabledDir = entry.endsWith('.disabled')
        const name = disabledDir ? entry.replace('.disabled', '') : entry
        skills.push({
          name,
          description: this.extractDescription(content),
          path: entryPath,
          origin: 'local',
          isEnabled: !disabledDir,
          content
        })
      } else if (entry.endsWith('.md')) {
        const content = await readFileSafe(entryPath)
        const name = path.basename(entry, '.md')
        skills.push({
          name,
          description: this.extractDescription(content),
          path: entryPath,
          origin: 'local',
          isEnabled: true,
          content
        })
      }
    }
    return skills
  }

  async toggle(name: string, enabled: boolean): Promise<void> {
    const skillPath = path.join(SKILLS_DIR, name)
    const disabledPath = path.join(SKILLS_DIR, `${name}.disabled`)

    if (enabled && await dirExists(disabledPath)) {
      await fs.rename(disabledPath, skillPath)
    } else if (!enabled && await dirExists(skillPath)) {
      await fs.rename(skillPath, disabledPath)
    }
  }

  async delete(name: string): Promise<void> {
    const dirPath = path.join(SKILLS_DIR, name)
    const disabledPath = path.join(SKILLS_DIR, `${name}.disabled`)
    if (await dirExists(dirPath)) {
      await fs.rm(dirPath, { recursive: true, force: true })
    } else if (await dirExists(disabledPath)) {
      await fs.rm(disabledPath, { recursive: true, force: true })
    }
  }

  async install(githubUrl: string): Promise<{ success: boolean; message: string }> {
    try {
      const match = githubUrl.match(/github\.com\/([^/]+)\/([^/]+)/)
      if (!match) return { success: false, message: 'Invalid GitHub URL' }
      const [, , repo] = match
      const repoName = repo.replace(/\.git$/, '')
      await ensureDir(SKILLS_DIR)
      const destPath = path.join(SKILLS_DIR, repoName)
      const { default: simpleGit } = await import('simple-git')
      const git = simpleGit()
      await git.clone(githubUrl, destPath)
      return { success: true, message: `Skill "${repoName}" installed successfully` }
    } catch (err: unknown) {
      return { success: false, message: err instanceof Error ? err.message : 'Unknown error' }
    }
  }

  async installLocal(sourcePath: string): Promise<{ success: boolean; message: string }> {
    try {
      const stat = await fs.stat(sourcePath).catch(() => null)
      if (!stat) return { success: false, message: '路径不存在' }

      await ensureDir(SKILLS_DIR)

      if (stat.isDirectory()) {
        const dirName = path.basename(sourcePath)
        const destPath = path.join(SKILLS_DIR, dirName)
        if (await dirExists(destPath)) return { success: false, message: `Skill "${dirName}" 已存在` }
        await fs.cp(sourcePath, destPath, { recursive: true })
        return { success: true, message: `Skill "${dirName}" 已从本地安装` }
      }

      if (stat.isFile() && sourcePath.endsWith('.md')) {
        const fileName = path.basename(sourcePath)
        const destPath = path.join(SKILLS_DIR, fileName)
        await fs.copyFile(sourcePath, destPath)
        return { success: true, message: `Skill "${fileName}" 已从本地安装` }
      }

      return { success: false, message: '请选择 .md 文件或包含 SKILL.md 的目录' }
    } catch (err: unknown) {
      return { success: false, message: err instanceof Error ? err.message : '安装失败' }
    }
  }

  async readDetail(name: string): Promise<string> {
    const dirPath = path.join(SKILLS_DIR, name)
    const disabledPath = path.join(SKILLS_DIR, `${name}.disabled`)
    if (await dirExists(dirPath)) return readFileSafe(path.join(dirPath, 'SKILL.md'))
    if (await dirExists(disabledPath)) return readFileSafe(path.join(disabledPath, 'SKILL.md'))
    return readFileSafe(path.join(SKILLS_DIR, `${name}.md`))
  }

  private extractDescription(content: string): string {
    if (!content) return ''
    for (const line of content.split('\n')) {
      const trimmed = line.trim()
      if (trimmed && !trimmed.startsWith('#') && !trimmed.startsWith('---')) {
        return trimmed.slice(0, 200)
      }
    }
    return ''
  }
}

// Service: Agent Manager
class AgentManager {
  async list(): Promise<Agent[]> {
    await ensureDir(AGENTS_DIR)
    const entries = await listDirectory(AGENTS_DIR)
    const agents: Agent[] = []
    for (const entry of entries) {
      const entryPath = path.join(AGENTS_DIR, entry)
      const stat = await fs.stat(entryPath).catch(() => null)
      if (!stat) continue
      if (stat.isDirectory()) {
        const content = await readFileSafe(path.join(entryPath, 'AGENT.md'))
        const disabledDir = entry.endsWith('.disabled')
        agents.push({
          name: disabledDir ? entry.replace('.disabled', '') : entry,
          description: this.extractDescription(content),
          path: entryPath,
          content,
          isEnabled: !disabledDir
        })
      } else if (entry.endsWith('.md')) {
        const content = await readFileSafe(entryPath)
        agents.push({
          name: path.basename(entry, '.md'),
          description: this.extractDescription(content),
          path: entryPath,
          content,
          isEnabled: true
        })
      }
    }
    return agents
  }

  async toggle(name: string, enabled: boolean): Promise<void> {
    const agentPath = path.join(AGENTS_DIR, name)
    const disabledPath = path.join(AGENTS_DIR, `${name}.disabled`)
    if (enabled && await dirExists(disabledPath)) {
      await fs.rename(disabledPath, agentPath)
    } else if (!enabled && await dirExists(agentPath)) {
      await fs.rename(agentPath, disabledPath)
    }
  }

  async readDetail(name: string): Promise<string> {
    const dirPath = path.join(AGENTS_DIR, name)
    const disabledPath = path.join(AGENTS_DIR, `${name}.disabled`)
    if (await dirExists(dirPath)) return readFileSafe(path.join(dirPath, 'AGENT.md'))
    if (await dirExists(disabledPath)) return readFileSafe(path.join(disabledPath, 'AGENT.md'))
    return readFileSafe(path.join(AGENTS_DIR, `${name}.md`))
  }

  private extractDescription(content: string): string {
    if (!content) return ''
    for (const line of content.split('\n')) {
      const trimmed = line.trim()
      if (trimmed && !trimmed.startsWith('#') && !trimmed.startsWith('---')) {
        return trimmed.slice(0, 200)
      }
    }
    return ''
  }
}

// Service: MCP Manager
class McpManager {
  private async readConfig(): Promise<Record<string, unknown>> {
    const raw = await readFileSafe(MCP_CONFIG_PATH)
    if (!raw) return {}
    try {
      return JSON.parse(raw) as Record<string, unknown>
    } catch {
      return {}
    }
  }

  async list(): Promise<McpServer[]> {
    const config = await this.readConfig()
    const servers: McpServer[] = []
    for (const [name, value] of Object.entries(config)) {
      if (typeof value === 'object' && value !== null) {
        const server = value as Record<string, unknown>
        servers.push({
          name,
          type: (server.type as string) || 'npx',
          command: server.command as string | undefined,
          args: server.args as string[] | undefined,
          url: server.url as string | undefined,
          env: server.env as Record<string, string> | undefined,
          description: (server.description as string) || '',
          isEnabled: true
        })
      }
    }
    return servers
  }

  async save(name: string, server: McpServer): Promise<void> {
    const config = await this.readConfig()
    config[name] = {
      type: server.type,
      command: server.command,
      args: server.args,
      url: server.url,
      env: server.env,
      description: server.description
    }
    await writeFileSafe(MCP_CONFIG_PATH, JSON.stringify(config, null, 2))
  }

  async delete(name: string): Promise<void> {
    const config = await this.readConfig()
    delete config[name]
    await writeFileSafe(MCP_CONFIG_PATH, JSON.stringify(config, null, 2))
  }

  async test(name: string): Promise<{ success: boolean; message: string }> {
    const servers = await this.list()
    const server = servers.find(s => s.name === name)
    if (!server) return { success: false, message: 'Server not found' }
    if (server.type === 'http' && server.url) {
      try {
        const response = await fetch(server.url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ jsonrpc: '2.0', method: 'initialize', id: 1 }),
          signal: AbortSignal.timeout(10000)
        })
        return response.ok
          ? { success: true, message: 'Connection successful' }
          : { success: false, message: `HTTP ${response.status}` }
      } catch (err: unknown) {
        return { success: false, message: err instanceof Error ? err.message : 'Connection failed' }
      }
    }
    return { success: true, message: 'Local server (cannot test remotely)' }
  }
}

// Service: Hook Manager
class HookManager {
  async list(): Promise<Hook[]> {
    const raw = await readFileSafe(HOOKS_CONFIG_PATH)
    if (!raw) return []
    try {
      const config = JSON.parse(raw) as Record<string, unknown>
      const hooks: Hook[] = []
      for (const [type, entries] of Object.entries(config)) {
        if (Array.isArray(entries)) {
          for (const entry of entries) {
            if (typeof entry === 'object' && entry !== null) {
              const hook = entry as Record<string, unknown>
              hooks.push({
                name: (hook.name as string) || 'unnamed',
                type: type as Hook['type'],
                script: (hook.script as string) || '',
                description: (hook.description as string) || '',
                isEnabled: true
              })
            }
          }
        }
      }
      return hooks
    } catch {
      return []
    }
  }

  async toggle(_name: string, _enabled: boolean): Promise<void> {
    // Toggle logic for hooks
  }
}

// Service: Rule Manager
class RuleManager {
  async list(): Promise<Rule[]> {
    await ensureDir(RULES_DIR)
    const entries = await listDirectory(RULES_DIR)
    const rules: Rule[] = []
    for (const entry of entries) {
      const entryPath = path.join(RULES_DIR, entry)
      const stat = await fs.stat(entryPath).catch(() => null)
      if (!stat?.isDirectory()) continue
      const langFiles = await listDirectory(entryPath)
      const files: RuleFile[] = []
      for (const file of langFiles) {
        if (!file.endsWith('.md')) continue
        const filePath = path.join(entryPath, file)
        files.push({ name: file, path: filePath, content: await readFileSafe(filePath) })
      }
      rules.push({ language: entry, files })
    }
    return rules
  }

  async read(filePath: string): Promise<string> {
    return readFileSafe(filePath)
  }

  async save(filePath: string, content: string): Promise<void> {
    await writeFileSafe(filePath, content)
  }
}

// Service: Backup Engine
class BackupEngine {
  async create(name: string): Promise<BackupSnapshot> {
    await ensureDir(SNAPSHOT_DIR)
    const files: { path: string; content: string }[] = []
    const settings = await readFileSafe(SETTINGS_PATH)
    if (settings) files.push({ path: SETTINGS_PATH, content: settings })
    const mcpConfig = await readFileSafe(MCP_CONFIG_PATH)
    if (mcpConfig) files.push({ path: MCP_CONFIG_PATH, content: mcpConfig })

    const snapshot: BackupSnapshot = {
      id: generateId(),
      name,
      timestamp: new Date().toISOString(),
      description: `Snapshot: ${name}`,
      files
    }
    await writeFileSafe(path.join(SNAPSHOT_DIR, `${snapshot.id}.json`), JSON.stringify(snapshot, null, 2))
    return snapshot
  }

  async list(): Promise<BackupSnapshot[]> {
    if (!(await dirExists(SNAPSHOT_DIR))) return []
    const entries = await listDirectory(SNAPSHOT_DIR)
    const snapshots: BackupSnapshot[] = []
    for (const entry of entries) {
      if (!entry.endsWith('.json')) continue
      const raw = await readFileSafe(path.join(SNAPSHOT_DIR, entry))
      try { snapshots.push(JSON.parse(raw) as BackupSnapshot) } catch {}
    }
    return snapshots.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
  }

  async restore(snapshotId: string): Promise<{ success: boolean; message: string }> {
    const raw = await readFileSafe(path.join(SNAPSHOT_DIR, `${snapshotId}.json`))
    if (!raw) return { success: false, message: 'Snapshot not found' }
    try {
      const snapshot = JSON.parse(raw) as BackupSnapshot
      for (const file of snapshot.files) {
        await writeFileSafe(file.path, file.content)
      }
      return { success: true, message: `Restored "${snapshot.name}" successfully` }
    } catch (err: unknown) {
      return { success: false, message: err instanceof Error ? err.message : 'Restore failed' }
    }
  }

  async exportConfig(): Promise<string> {
    const data = {
      settings: await readFileSafe(SETTINGS_PATH),
      apiConfigs: store.get('apiConfigs'),
      environments: store.get('environments'),
      templates: store.get('templates'),
      mcpConfig: await readFileSafe(MCP_CONFIG_PATH),
      timestamp: new Date().toISOString()
    }
    const exportPath = path.join(app.getPath('home'), `claude-config-export-${Date.now()}.json`)
    await writeFileSafe(exportPath, JSON.stringify(data, null, 2))
    return exportPath
  }

  async importConfig(filePath: string): Promise<{ success: boolean; message: string }> {
    try {
      const raw = await readFileSafe(filePath)
      if (!raw) return { success: false, message: 'File not found' }
      const data = JSON.parse(raw) as Record<string, unknown>
      if (data.settings) await writeFileSafe(SETTINGS_PATH, JSON.stringify(data.settings, null, 2))
      if (data.apiConfigs) store.set('apiConfigs', data.apiConfigs as ApiConfig[])
      if (data.environments) store.set('environments', data.environments as Environment[])
      if (data.mcpConfig) await writeFileSafe(MCP_CONFIG_PATH, data.mcpConfig as string)
      return { success: true, message: 'Configuration imported successfully' }
    } catch (err: unknown) {
      return { success: false, message: err instanceof Error ? err.message : 'Import failed' }
    }
  }
}

// Service: Health Checker
class HealthChecker {
  async check(): Promise<HealthCheckResult[]> {
    const results: HealthCheckResult[] = []
    const claudeExists = await dirExists(CLAUDE_CONFIG_ROOT)
    results.push({
      status: claudeExists ? 'ok' : 'error',
      category: 'Core',
      message: claudeExists ? '~/.claude directory exists' : '~/.claude directory not found',
      fix: claudeExists ? undefined : 'Create the ~/.claude directory'
    })

    const settingsRaw = await readFileSafe(SETTINGS_PATH)
    if (settingsRaw) {
      try {
        JSON.parse(settingsRaw)
        results.push({ status: 'ok', category: 'Core', message: 'settings.json is valid JSON' })
      } catch {
        results.push({ status: 'error', category: 'Core', message: 'settings.json contains invalid JSON', fix: 'Fix JSON syntax' })
      }
    } else {
      results.push({ status: 'warning', category: 'Core', message: 'settings.json does not exist' })
    }

    try {
      const { execSync } = await import('child_process')
      const gitVersion = execSync('git --version', { encoding: 'utf-8' }).trim()
      results.push({ status: 'ok', category: 'Tools', message: gitVersion })
    } catch {
      results.push({ status: 'warning', category: 'Tools', message: 'Git not found in PATH' })
    }

    results.push({ status: 'ok', category: 'Runtime', message: `Node.js ${process.version}` })
    return results
  }
}

// Service: Environment Manager
class EnvironmentManager {
  list(): Environment[] {
    return store.get('environments')
  }

  async switchTo(envId: string): Promise<{ success: boolean; message: string }> {
    const environments = store.get('environments')
    const env = environments.find((e) => e.id === envId)
    if (!env) return { success: false, message: 'Environment not found' }
    const updated = environments.map((e) => ({ ...e, isActive: e.id === envId }))
    store.set('environments', updated)
    store.set('activeEnvironmentId', envId)
    return { success: true, message: `Switched to "${env.name}"` }
  }
}

// Service: Plugin Store
class PluginStoreService {
  async search(query: string): Promise<GitHubRepo[]> {
    try {
      const response = await fetch(
        `https://api.github.com/search/repositories?q=claude-code+${encodeURIComponent(query)}&sort=stars&per_page=20`,
        { headers: { Accept: 'application/vnd.github.v3+json' }, signal: AbortSignal.timeout(15000) }
      )
      const data = (await response.json()) as { items?: Array<{ name: string; full_name: string; description: string | null; stargazers_count: number; html_url: string; owner: { login: string }; default_branch: string }> }
      return (data.items ?? []).map((item) => ({
        name: item.name,
        fullName: item.full_name,
        description: item.description ?? '',
        stars: item.stargazers_count,
        url: item.html_url,
        owner: item.owner.login,
        defaultBranch: item.default_branch
      }))
    } catch {
      return []
    }
  }

  async install(repoFullName: string): Promise<{ success: boolean; message: string }> {
    try {
      const url = `https://github.com/${repoFullName}.git`
      const { default: simpleGit } = await import('simple-git')
      const git = simpleGit()
      await ensureDir(SKILLS_DIR)
      const destPath = path.join(SKILLS_DIR, repoFullName.split('/')[1])
      await git.clone(url, destPath)
      return { success: true, message: `Installed "${repoFullName}" successfully` }
    } catch (err: unknown) {
      return { success: false, message: err instanceof Error ? err.message : 'Installation failed' }
    }
  }
}

// Register IPC handlers
function registerIpcHandlers(): void {
  const configEngine = new ConfigEngine()
  const skillManager = new SkillManager()
  const agentManager = new AgentManager()
  const mcpManager = new McpManager()
  const hookManager = new HookManager()
  const ruleManager = new RuleManager()
  const backupEngine = new BackupEngine()
  const healthChecker = new HealthChecker()
  const environmentManager = new EnvironmentManager()
  const pluginStore = new PluginStoreService()

  ipcMain.handle('config:getSettings', () => configEngine.getSettings())
  ipcMain.handle('config:updateSettings', (_, settings: Record<string, unknown>) => configEngine.updateSettings(settings))
  ipcMain.handle('config:getApiConfigs', () => configEngine.getApiConfigs())
  ipcMain.handle('config:saveApiConfig', (_, config: ApiConfig) => configEngine.saveApiConfig(config))
  ipcMain.handle('config:deleteApiConfig', (_, id: string) => configEngine.deleteApiConfig(id))
  ipcMain.handle('config:activateApiConfig', (_, id: string) => configEngine.activateApiConfig(id))

  ipcMain.handle('skills:list', () => skillManager.list())
  ipcMain.handle('skills:toggle', (_, name: string, enabled: boolean) => skillManager.toggle(name, enabled))
  ipcMain.handle('skills:delete', (_, name: string) => skillManager.delete(name))
  ipcMain.handle('skills:install', (_, url: string) => skillManager.install(url))
  ipcMain.handle('skills:installLocal', (_, sourcePath: string) => skillManager.installLocal(sourcePath))
  ipcMain.handle('skills:readDetail', (_, name: string) => skillManager.readDetail(name))

  // Local skills library - 打包后从 app.asar.unpacked 读取
  const localSkillsDir = app.isPackaged
    ? path.join(app.getAppPath() + '.unpacked', 'local-skills')
    : path.join(__dirname, '..', 'local-skills')
  ipcMain.handle('skills:listLocal', async () => {
    await ensureDir(localSkillsDir)
    const entries = await listDirectory(localSkillsDir)
    const skills: { name: string; description: string; isInstalled: boolean }[] = []
    for (const entry of entries) {
      const entryPath = path.join(localSkillsDir, entry)
      const stat = await fs.stat(entryPath).catch(() => null)
      if (!stat?.isDirectory()) continue
      const content = await readFileSafe(path.join(entryPath, 'SKILL.md'))
      const installed = await dirExists(path.join(SKILLS_DIR, entry)) || await dirExists(path.join(SKILLS_DIR, `${entry}.disabled`))
      skills.push({
        name: entry,
        description: skillManager['extractDescription'](content),
        isInstalled: installed
      })
    }
    return skills
  })

  ipcMain.handle('skills:installFromLocal', async (_, name: string) => {
    try {
      const sourcePath = path.join(localSkillsDir, name)
      if (!(await dirExists(sourcePath))) return { success: false, message: '本地技能不存在' }
      const destPath = path.join(SKILLS_DIR, name)
      if (await dirExists(destPath)) return { success: false, message: `"${name}" 已安装` }
      await ensureDir(SKILLS_DIR)
      await fs.cp(sourcePath, destPath, { recursive: true })
      return { success: true, message: `"${name}" 安装成功` }
    } catch (err: unknown) {
      return { success: false, message: err instanceof Error ? err.message : '安装失败' }
    }
  })

  ipcMain.handle('dialog:openDirectory', async () => {
    const result = await dialog.showOpenDialog({
      properties: ['openDirectory', 'openFile'],
      filters: [{ name: 'Skill 文件', extensions: ['md'] }],
      title: '选择 Skill 文件或目录'
    })
    if (result.canceled || result.filePaths.length === 0) return null
    return result.filePaths[0]
  })

  ipcMain.handle('agents:list', () => agentManager.list())
  ipcMain.handle('agents:toggle', (_, name: string, enabled: boolean) => agentManager.toggle(name, enabled))
  ipcMain.handle('agents:readDetail', (_, name: string) => agentManager.readDetail(name))

  ipcMain.handle('mcp:list', () => mcpManager.list())
  ipcMain.handle('mcp:save', (_, name: string, server: McpServer) => mcpManager.save(name, server))
  ipcMain.handle('mcp:delete', (_, name: string) => mcpManager.delete(name))
  ipcMain.handle('mcp:test', (_, name: string) => mcpManager.test(name))

  ipcMain.handle('hooks:list', () => hookManager.list())
  ipcMain.handle('hooks:toggle', (_, name: string, enabled: boolean) => hookManager.toggle(name, enabled))

  ipcMain.handle('rules:list', () => ruleManager.list())
  ipcMain.handle('rules:read', (_, filePath: string) => ruleManager.read(filePath))
  ipcMain.handle('rules:save', (_, filePath: string, content: string) => ruleManager.save(filePath, content))

  ipcMain.handle('backup:create', (_, name: string) => backupEngine.create(name))
  ipcMain.handle('backup:list', () => backupEngine.list())
  ipcMain.handle('backup:restore', (_, id: string) => backupEngine.restore(id))
  ipcMain.handle('backup:export', () => backupEngine.exportConfig())
  ipcMain.handle('backup:import', (_, filePath: string) => backupEngine.importConfig(filePath))

  ipcMain.handle('health:check', () => healthChecker.check())

  ipcMain.handle('templates:list', () => store.get('templates'))
  ipcMain.handle('templates:apply', (_, templateId: string) => {
    const templates = store.get('templates')
    const template = templates.find((t) => t.id === templateId)
    return template
      ? { success: true, message: `Template "${template.name}" applied` }
      : { success: false, message: 'Template not found' }
  })

  ipcMain.handle('environments:list', () => environmentManager.list())
  ipcMain.handle('environments:switch', (_, envId: string) => environmentManager.switchTo(envId))

  ipcMain.handle('store:search', (_, query: string) => pluginStore.search(query))
  ipcMain.handle('store:install', (_, repoFullName: string) => pluginStore.install(repoFullName))

  ipcMain.handle('guide:getContent', (_, topic: string) => {
    const guides: Record<string, string> = {
      'getting-started': '# Claude Code 快速入门\n\n## 常用命令\n- `/plan` - 制定实施计划\n- `/tdd` - 测试驱动开发\n- `/code-review` - 代码审查\n- `/build-fix` - 修复构建错误\n\n## Skills 使用\nSkills 是扩展 Claude Code 能力的指令文件，存储在 `~/.claude/skills/` 中。\n\n## MCP 服务器\nMCP 服务器为 Claude Code 提供额外工具和上下文。',
      'api-config': '# API 配置指南\n\n## 设置 API\n1. 点击"添加配置"\n2. 填写 Base URL 和 Auth Token\n3. 选择模型\n4. 点击保存\n\n## 切换配置\n点击配置旁边的单选按钮即可激活。',
      'skills': '# Skills 管理指南\n\n## 什么是 Skills？\nSkills 是基于 Markdown 的指令文件，扩展 Claude Code 的能力。\n\n## 管理\n- 启用/禁用：切换开关\n- 安装：从 GitHub 仓库安装\n- 删除：移除不需要的 Skills',
      'mcp': '# MCP 服务器配置\n\n## 什么是 MCP？\nModel Context Protocol 服务器为 Claude Code 提供额外工具。\n\n## 支持的类型\n- npx: Node.js 包\n- http: 远程 HTTP 服务器\n- python3: Python 脚本',
      'hooks': '# Hooks 指南\n\n## Hook 类型\n- PreToolUse: 工具执行前\n- PostToolUse: 工具执行后\n- Stop: 会话停止时\n- SessionStart: 会话开始时',
      'backup': '# 备份与恢复\n\n## 创建快照\n点击"创建快照"保存当前配置。\n\n## 恢复\n选择快照并点击"恢复"。\n\n## 导出/导入\n- 导出：保存为 JSON 文件\n- 导入：从文件恢复配置'
    }
    return guides[topic] || `# ${topic}\n\n暂无此主题的指南。`
  })
}

// App lifecycle
app.whenReady().then(() => {
  initializePaths()
  registerIpcHandlers()
  console.log('Claude Config Manager started')
  console.log('Config root:', CLAUDE_CONFIG_ROOT)
  createWindow()
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
