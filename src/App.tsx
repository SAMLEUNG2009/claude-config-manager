import { Routes, Route } from 'react-router-dom'
import { useEffect } from 'react'
import Sidebar from './components/layout/Sidebar'
import Header from './components/layout/Header'
import StatusBar from './components/layout/StatusBar'
import ApiSwitcher from './components/api-switcher/ApiSwitcher'
import SkillList from './components/skills/SkillList'
import AgentList from './components/agents/AgentList'
import McpServerList from './components/mcp/McpServerList'
import HookList from './components/hooks/HookList'
import RuleList from './components/rules/RuleList'
import GuidePage from './components/guide/GuidePage'
import HealthCheck from './components/health/HealthCheck'
import TemplateList from './components/templates/TemplateList'
import EnvironmentList from './components/environments/EnvironmentList'
import StoreBrowser from './components/store/StoreBrowser'
import BackupList from './components/backup/BackupList'
import { useConfigStore } from './stores/configStore'

function App() {
  const { fetchAll, error } = useConfigStore()

  useEffect(() => {
    fetchAll()
  }, [])

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-claude-bg">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header />
        {error && (
          <div className="bg-claude-error/10 border-b border-claude-error/20 px-4 py-2 text-xs text-claude-error">
            错误: {error}
          </div>
        )}
        <main className="flex-1 overflow-hidden">
          <Routes>
            <Route path="/" element={<ApiSwitcher />} />
            <Route path="/api" element={<ApiSwitcher />} />
            <Route path="/skills" element={<SkillList />} />
            <Route path="/agents" element={<AgentList />} />
            <Route path="/mcp" element={<McpServerList />} />
            <Route path="/hooks" element={<HookList />} />
            <Route path="/rules" element={<RuleList />} />
            <Route path="/guide" element={<GuidePage />} />
            <Route path="/health" element={<HealthCheck />} />
            <Route path="/templates" element={<TemplateList />} />
            <Route path="/environments" element={<EnvironmentList />} />
            <Route path="/store" element={<StoreBrowser />} />
            <Route path="/backup" element={<BackupList />} />
          </Routes>
        </main>
        <StatusBar />
      </div>
    </div>
  )
}

export default App
