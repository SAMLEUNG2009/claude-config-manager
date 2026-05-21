import { contextBridge, ipcRenderer } from 'electron'

console.log('Preload script loaded')

contextBridge.exposeInMainWorld('api', {
  // Settings
  getSettings: () => ipcRenderer.invoke('config:getSettings'),
  updateSettings: (settings: Record<string, unknown>) => ipcRenderer.invoke('config:updateSettings', settings),

  // API Configs
  getApiConfigs: () => ipcRenderer.invoke('config:getApiConfigs'),
  saveApiConfig: (config: Record<string, unknown>) => ipcRenderer.invoke('config:saveApiConfig', config),
  deleteApiConfig: (id: string) => ipcRenderer.invoke('config:deleteApiConfig', id),
  activateApiConfig: (id: string) => ipcRenderer.invoke('config:activateApiConfig', id),

  // Skills
  getSkills: () => ipcRenderer.invoke('skills:list'),
  toggleSkill: (name: string, enabled: boolean) => ipcRenderer.invoke('skills:toggle', name, enabled),
  deleteSkill: (name: string) => ipcRenderer.invoke('skills:delete', name),
  installSkill: (url: string) => ipcRenderer.invoke('skills:install', url),
  installSkillLocal: (sourcePath: string) => ipcRenderer.invoke('skills:installLocal', sourcePath),
  openDirectoryDialog: () => ipcRenderer.invoke('dialog:openDirectory'),
  listLocalSkills: () => ipcRenderer.invoke('skills:listLocal'),
  installFromLocal: (name: string) => ipcRenderer.invoke('skills:installFromLocal', name),
  readSkillDetail: (name: string) => ipcRenderer.invoke('skills:readDetail', name),

  // Agents
  getAgents: () => ipcRenderer.invoke('agents:list'),
  toggleAgent: (name: string, enabled: boolean) => ipcRenderer.invoke('agents:toggle', name, enabled),
  readAgentDetail: (name: string) => ipcRenderer.invoke('agents:readDetail', name),

  // MCP
  getMcpServers: () => ipcRenderer.invoke('mcp:list'),
  saveMcpServer: (name: string, server: Record<string, unknown>) => ipcRenderer.invoke('mcp:save', name, server),
  deleteMcpServer: (name: string) => ipcRenderer.invoke('mcp:delete', name),
  testMcpServer: (name: string) => ipcRenderer.invoke('mcp:test', name),

  // Hooks
  getHooks: () => ipcRenderer.invoke('hooks:list'),
  toggleHook: (name: string, enabled: boolean) => ipcRenderer.invoke('hooks:toggle', name, enabled),

  // Rules
  getRules: () => ipcRenderer.invoke('rules:list'),
  readRule: (filePath: string) => ipcRenderer.invoke('rules:read', filePath),
  saveRule: (filePath: string, content: string) => ipcRenderer.invoke('rules:save', filePath, content),

  // Backup
  createBackup: (name: string) => ipcRenderer.invoke('backup:create', name),
  getBackupSnapshots: () => ipcRenderer.invoke('backup:list'),
  restoreBackup: (id: string) => ipcRenderer.invoke('backup:restore', id),
  exportConfig: () => ipcRenderer.invoke('backup:export'),
  importConfig: (filePath: string) => ipcRenderer.invoke('backup:import', filePath),

  // Health
  getHealthResults: () => ipcRenderer.invoke('health:check'),

  // Templates
  getTemplates: () => ipcRenderer.invoke('templates:list'),
  applyTemplate: (templateId: string) => ipcRenderer.invoke('templates:apply', templateId),

  // Environments
  getEnvironments: () => ipcRenderer.invoke('environments:list'),
  switchEnvironment: (envId: string) => ipcRenderer.invoke('environments:switch', envId),

  // Store
  searchGitHub: (query: string) => ipcRenderer.invoke('store:search', query),
  installFromStore: (repoFullName: string) => ipcRenderer.invoke('store:install', repoFullName),

  // Guide
  getGuideContent: (topic: string) => ipcRenderer.invoke('guide:getContent', topic)
})
