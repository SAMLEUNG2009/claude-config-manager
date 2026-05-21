export interface ElectronApi {
  // Settings
  getSettings(): Promise<Record<string, unknown>>
  updateSettings(settings: Record<string, unknown>): Promise<Record<string, unknown>>

  // API Configs
  getApiConfigs(): Promise<import('./index').ApiConfig[]>
  saveApiConfig(config: import('./index').ApiConfig): Promise<import('./index').ApiConfig>
  deleteApiConfig(id: string): Promise<void>
  activateApiConfig(id: string): Promise<import('./index').ApiConfig[]>

  // Skills
  getSkills(): Promise<import('./index').Skill[]>
  toggleSkill(name: string, enabled: boolean): Promise<void>
  deleteSkill(name: string): Promise<void>
  installSkill(url: string): Promise<{ success: boolean; message: string }>
  readSkillDetail(name: string): Promise<string>

  // Agents
  getAgents(): Promise<import('./index').Agent[]>
  toggleAgent(name: string, enabled: boolean): Promise<void>
  readAgentDetail(name: string): Promise<string>

  // MCP
  getMcpServers(): Promise<import('./index').McpServer[]>
  saveMcpServer(name: string, server: import('./index').McpServer): Promise<void>
  deleteMcpServer(name: string): Promise<void>
  testMcpServer(name: string): Promise<{ success: boolean; message: string }>

  // Hooks
  getHooks(): Promise<import('./index').Hook[]>
  toggleHook(name: string, enabled: boolean): Promise<void>

  // Rules
  getRules(): Promise<import('./index').Rule[]>
  readRule(filePath: string): Promise<string>
  saveRule(filePath: string, content: string): Promise<void>

  // Backup
  createBackup(name: string): Promise<import('./index').BackupSnapshot>
  getBackupSnapshots(): Promise<import('./index').BackupSnapshot[]>
  restoreBackup(id: string): Promise<{ success: boolean; message: string }>
  exportConfig(): Promise<string>
  importConfig(filePath: string): Promise<{ success: boolean; message: string }>

  // Health
  getHealthResults(): Promise<import('./index').HealthCheckResult[]>

  // Templates
  getTemplates(): Promise<import('./index').ConfigTemplate[]>
  applyTemplate(templateId: string): Promise<{ success: boolean; message: string }>

  // Environments
  getEnvironments(): Promise<import('./index').Environment[]>
  switchEnvironment(envId: string): Promise<{ success: boolean; message: string }>

  // Store
  searchGitHub(query: string): Promise<import('./index').GitHubRepo[]>
  installFromStore(repoFullName: string): Promise<{ success: boolean; message: string }>

  // Guide
  getGuideContent(topic: string): Promise<string>
}

declare global {
  interface Window {
    api: ElectronApi
  }
}
