import { create } from 'zustand'
import type { ApiConfig, Skill, Agent, McpServer, Hook, Rule, Environment, BackupSnapshot, HealthCheckResult, GitHubRepo, ConfigTemplate } from '../types'

// Type declarations for window.api (provided by Electron preload)
declare global {
  interface Window {
    api: {
      getSettings(): Promise<Record<string, unknown>>
      updateSettings(settings: Record<string, unknown>): Promise<Record<string, unknown>>
      getApiConfigs(): Promise<ApiConfig[]>
      saveApiConfig(config: ApiConfig): Promise<ApiConfig>
      deleteApiConfig(id: string): Promise<void>
      activateApiConfig(id: string): Promise<ApiConfig[]>
      getSkills(): Promise<Skill[]>
      toggleSkill(name: string, enabled: boolean): Promise<void>
      deleteSkill(name: string): Promise<void>
      installSkill(url: string): Promise<{ success: boolean; message: string }>
      installSkillLocal(sourcePath: string): Promise<{ success: boolean; message: string }>
      openDirectoryDialog(): Promise<string | null>
      listLocalSkills(): Promise<{ name: string; description: string; isInstalled: boolean }[]>
      installFromLocal(name: string): Promise<{ success: boolean; message: string }>
      readSkillDetail(name: string): Promise<string>
      getAgents(): Promise<Agent[]>
      toggleAgent(name: string, enabled: boolean): Promise<void>
      readAgentDetail(name: string): Promise<string>
      getMcpServers(): Promise<McpServer[]>
      saveMcpServer(name: string, server: McpServer): Promise<void>
      deleteMcpServer(name: string): Promise<void>
      testMcpServer(name: string): Promise<{ success: boolean; message: string }>
      getHooks(): Promise<Hook[]>
      toggleHook(name: string, enabled: boolean): Promise<void>
      getRules(): Promise<Rule[]>
      readRule(filePath: string): Promise<string>
      saveRule(filePath: string, content: string): Promise<void>
      createBackup(name: string): Promise<BackupSnapshot>
      getBackupSnapshots(): Promise<BackupSnapshot[]>
      restoreBackup(id: string): Promise<{ success: boolean; message: string }>
      exportConfig(): Promise<string>
      importConfig(filePath: string): Promise<{ success: boolean; message: string }>
      getHealthResults(): Promise<HealthCheckResult[]>
      getTemplates(): Promise<ConfigTemplate[]>
      applyTemplate(templateId: string): Promise<{ success: boolean; message: string }>
      getEnvironments(): Promise<Environment[]>
      switchEnvironment(envId: string): Promise<{ success: boolean; message: string }>
      searchGitHub(query: string): Promise<GitHubRepo[]>
      installFromStore(repoFullName: string): Promise<{ success: boolean; message: string }>
      getGuideContent(topic: string): Promise<string>
    }
  }
}

interface ConfigState {
  currentSettings: Record<string, unknown>
  apiConfigs: ApiConfig[]
  activeApiConfigId: string | null
  skills: Skill[]
  agents: Agent[]
  mcpServers: McpServer[]
  hooks: Hook[]
  rules: Rule[]
  environments: Environment[]
  templates: ConfigTemplate[]
  backupSnapshots: BackupSnapshot[]
  healthResults: HealthCheckResult[]
  searchResults: GitHubRepo[]
  localSkills: { name: string; description: string; isInstalled: boolean }[]
  sidebarCollapsed: boolean
  isLoading: boolean
  lastSyncTime: string | null
  error: string | null
  fetchAll: () => Promise<void>
  fetchSkills: () => Promise<void>
  fetchLocalSkills: () => Promise<void>
  installFromLocal: (name: string) => Promise<{ success: boolean; message: string }>
  fetchAgents: () => Promise<void>
  setActiveApiConfig: (id: string) => Promise<void>
  addApiConfig: (config: ApiConfig) => Promise<void>
  deleteApiConfig: (id: string) => Promise<void>
  deleteSkill: (name: string) => Promise<void>
  installSkillLocal: (sourcePath: string) => Promise<{ success: boolean; message: string }>
  openDirectoryDialog: () => Promise<string | null>
  toggleSkill: (name: string) => Promise<void>
  toggleAgent: (name: string) => Promise<void>
  saveMcpServer: (name: string, server: McpServer) => Promise<void>
  deleteMcpServer: (name: string) => Promise<void>
  updateSettings: (settings: Record<string, unknown>) => Promise<void>
  toggleSidebar: () => void
  setError: (error: string | null) => void
  searchGitHub: (query: string) => Promise<void>
  installFromStore: (repoFullName: string) => Promise<{ success: boolean; message: string }>
  createBackup: (name: string) => Promise<void>
  restoreBackup: (id: string) => Promise<{ success: boolean; message: string }>
  exportConfig: () => Promise<string>
  importConfig: (filePath: string) => Promise<{ success: boolean; message: string }>
  runHealthCheck: () => Promise<void>
  applyTemplate: (templateId: string) => Promise<{ success: boolean; message: string }>
  switchEnvironment: (envId: string) => Promise<{ success: boolean; message: string }>
}

const getApi = () => (typeof window !== 'undefined' && window.api) || null

export const useConfigStore = create<ConfigState>((set, get) => ({
  currentSettings: {},
  apiConfigs: [],
  activeApiConfigId: null,
  skills: [],
  agents: [],
  mcpServers: [],
  hooks: [],
  rules: [],
  environments: [],
  templates: [],
  backupSnapshots: [],
  healthResults: [],
  searchResults: [],
  localSkills: [],
  sidebarCollapsed: false,
  isLoading: false,
  lastSyncTime: null,
  error: null,

  fetchAll: async () => {
    const api = getApi()
    if (!api) {
      console.warn('window.api not available')
      set({ isLoading: false, error: '未连接到 Electron 主进程，请重启应用' })
      return
    }
    set({ isLoading: true, error: null })
    try {
      const [settings, configs, skills, agents, mcpServers, hooks, rules, envs, templates, snapshots] = await Promise.all([
        api.getSettings(),
        api.getApiConfigs(),
        api.getSkills(),
        api.getAgents(),
        api.getMcpServers(),
        api.getHooks(),
        api.getRules(),
        api.getEnvironments(),
        api.getTemplates(),
        api.getBackupSnapshots()
      ])
      const active = configs?.find((c) => c.isActive)
      set({
        currentSettings: settings ?? {},
        apiConfigs: configs ?? [],
        activeApiConfigId: active?.id ?? null,
        skills: skills ?? [],
        agents: agents ?? [],
        mcpServers: mcpServers ?? [],
        hooks: hooks ?? [],
        rules: rules ?? [],
        environments: envs ?? [],
        templates: templates ?? [],
        backupSnapshots: snapshots ?? [],
        isLoading: false,
        lastSyncTime: new Date().toISOString()
      })
    } catch (err: unknown) {
      set({ isLoading: false, error: err instanceof Error ? err.message : 'Failed to fetch data' })
    }
  },

  fetchSkills: async () => {
    const api = getApi()
    if (!api) return
    const skills = await api.getSkills()
    set({ skills: skills ?? [] })
  },

  fetchLocalSkills: async () => {
    const api = getApi()
    if (!api) return
    try {
      const localSkills = await api.listLocalSkills()
      set({ localSkills: localSkills ?? [] })
    } catch (err: unknown) {
      set({ error: err instanceof Error ? err.message : '获取本地技能失败' })
    }
  },

  installFromLocal: async (name: string) => {
    const api = getApi()
    if (!api) return { success: false, message: 'Not connected' }
    try {
      const result = await api.installFromLocal(name)
      if (result.success) {
        await get().fetchSkills()
        await get().fetchLocalSkills()
      }
      return result
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '安装失败'
      set({ error: msg })
      return { success: false, message: msg }
    }
  },

  fetchAgents: async () => {
    const api = getApi()
    if (!api) return
    const agents = await api.getAgents()
    set({ agents: agents ?? [] })
  },

  setActiveApiConfig: async (id: string) => {
    const api = getApi()
    if (!api) return
    try {
      await api.activateApiConfig(id)
      set((s) => ({
        activeApiConfigId: id,
        apiConfigs: s.apiConfigs.map((c) => ({ ...c, isActive: c.id === id }))
      }))
    } catch (err: unknown) {
      set({ error: err instanceof Error ? err.message : '切换配置失败' })
    }
  },

  addApiConfig: async (config: ApiConfig) => {
    const api = getApi()
    if (!api) return
    try {
      await api.saveApiConfig(config)
      set((s) => ({ apiConfigs: [...s.apiConfigs, config] }))
    } catch (err: unknown) {
      set({ error: err instanceof Error ? err.message : '保存配置失败' })
    }
  },

  deleteApiConfig: async (id: string) => {
    const api = getApi()
    if (!api) return
    try {
      await api.deleteApiConfig(id)
      set((s) => ({
        apiConfigs: s.apiConfigs.filter((c) => c.id !== id),
        activeApiConfigId: s.activeApiConfigId === id ? null : s.activeApiConfigId
      }))
    } catch (err: unknown) {
      set({ error: err instanceof Error ? err.message : '删除配置失败' })
    }
  },

  deleteSkill: async (name: string) => {
    const api = getApi()
    if (!api) return
    try {
      await api.deleteSkill(name)
      set((s) => ({ skills: s.skills.filter((sk) => sk.name !== name) }))
    } catch (err: unknown) {
      set({ error: err instanceof Error ? err.message : '删除 Skill 失败' })
    }
  },

  installSkillLocal: async (sourcePath: string) => {
    const api = getApi()
    if (!api) return { success: false, message: 'Not connected' }
    try {
      const result = await api.installSkillLocal(sourcePath)
      if (result.success) {
        const skills = await api.getSkills()
        set({ skills: skills ?? [] })
      }
      return result
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '本地安装失败'
      set({ error: msg })
      return { success: false, message: msg }
    }
  },

  openDirectoryDialog: async () => {
    const api = getApi()
    if (!api) return null
    return api.openDirectoryDialog()
  },

  toggleSkill: async (name: string) => {
    const api = getApi()
    if (!api) return
    const skill = get().skills.find((s) => s.name === name)
    if (!skill) return
    try {
      await api.toggleSkill(name, !skill.isEnabled)
      set((s) => ({
        skills: s.skills.map((sk) => sk.name === name ? { ...sk, isEnabled: !sk.isEnabled } : sk)
      }))
    } catch (err: unknown) {
      set({ error: err instanceof Error ? err.message : '切换 Skill 状态失败' })
    }
  },

  toggleAgent: async (name: string) => {
    const api = getApi()
    if (!api) return
    const agent = get().agents.find((a) => a.name === name)
    if (!agent) return
    try {
      await api.toggleAgent(name, !agent.isEnabled)
      set((s) => ({
        agents: s.agents.map((a) => a.name === name ? { ...a, isEnabled: !a.isEnabled } : a)
      }))
    } catch (err: unknown) {
      set({ error: err instanceof Error ? err.message : '切换 Agent 状态失败' })
    }
  },

  saveMcpServer: async (name: string, server: McpServer) => {
    const api = getApi()
    if (!api) return
    try {
      await api.saveMcpServer(name, server)
      const servers = await api.getMcpServers()
      set({ mcpServers: servers ?? [] })
    } catch (err: unknown) {
      set({ error: err instanceof Error ? err.message : '保存 MCP 服务器失败' })
    }
  },

  deleteMcpServer: async (name: string) => {
    const api = getApi()
    if (!api) return
    try {
      await api.deleteMcpServer(name)
      set((s) => ({ mcpServers: s.mcpServers.filter((m) => m.name !== name) }))
    } catch (err: unknown) {
      set({ error: err instanceof Error ? err.message : '删除 MCP 服务器失败' })
    }
  },

  updateSettings: async (settings: Record<string, unknown>) => {
    const api = getApi()
    if (!api) return
    try {
      await api.updateSettings(settings)
      set({ currentSettings: settings })
    } catch (err: unknown) {
      set({ error: err instanceof Error ? err.message : '更新设置失败' })
    }
  },

  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),

  setError: (error: string | null) => set({ error }),

  searchGitHub: async (query: string) => {
    const api = getApi()
    if (!api) return
    try {
      const results = await api.searchGitHub(query)
      set({ searchResults: results ?? [] })
    } catch (err: unknown) {
      set({ error: err instanceof Error ? err.message : '搜索失败' })
    }
  },

  installFromStore: async (repoFullName: string) => {
    const api = getApi()
    if (!api) return { success: false, message: 'Not connected' }
    try {
      return await api.installFromStore(repoFullName)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '安装失败'
      set({ error: msg })
      return { success: false, message: msg }
    }
  },

  createBackup: async (name: string) => {
    const api = getApi()
    if (!api) return
    try {
      await api.createBackup(name)
      const snapshots = await api.getBackupSnapshots()
      set({ backupSnapshots: snapshots ?? [] })
    } catch (err: unknown) {
      set({ error: err instanceof Error ? err.message : '创建备份失败' })
    }
  },

  restoreBackup: async (id: string) => {
    const api = getApi()
    if (!api) return { success: false, message: 'Not connected' }
    try {
      return await api.restoreBackup(id)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '恢复备份失败'
      set({ error: msg })
      return { success: false, message: msg }
    }
  },

  exportConfig: async () => {
    const api = getApi()
    if (!api) return ''
    try {
      return await api.exportConfig()
    } catch (err: unknown) {
      set({ error: err instanceof Error ? err.message : '导出失败' })
      return ''
    }
  },

  importConfig: async (filePath: string) => {
    const api = getApi()
    if (!api) return { success: false, message: 'Not connected' }
    try {
      return await api.importConfig(filePath)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '导入失败'
      set({ error: msg })
      return { success: false, message: msg }
    }
  },

  runHealthCheck: async () => {
    const api = getApi()
    if (!api) return
    try {
      const results = await api.getHealthResults()
      set({ healthResults: results ?? [] })
    } catch (err: unknown) {
      set({ error: err instanceof Error ? err.message : '健康检查失败' })
    }
  },

  applyTemplate: async (templateId: string) => {
    const api = getApi()
    if (!api) return { success: false, message: 'Not connected' }
    try {
      return await api.applyTemplate(templateId)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '应用模板失败'
      set({ error: msg })
      return { success: false, message: msg }
    }
  },

  switchEnvironment: async (envId: string) => {
    const api = getApi()
    if (!api) return { success: false, message: 'Not connected' }
    try {
      return await api.switchEnvironment(envId)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '切换环境失败'
      set({ error: msg })
      return { success: false, message: msg }
    }
  }
}))
