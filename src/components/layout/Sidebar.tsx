import { NavLink, useLocation } from 'react-router-dom'
import { Zap, Puzzle, Bot, Server, Webhook, Shield, BookOpen, HeartPulse, Layout, Layers, Store, Database, PanelLeftClose, PanelLeftOpen, Sparkles } from 'lucide-react'
import { useConfigStore } from '../../stores/configStore'

const NAV_ITEMS = [
  { id: 'api', label: 'API 切换器', icon: <Zap size={18} />, path: '/api' },
  { id: 'skills', label: 'Skills 管理', icon: <Puzzle size={18} />, path: '/skills' },
  { id: 'agents', label: 'Agents 管理', icon: <Bot size={18} />, path: '/agents' },
  { id: 'mcp', label: 'MCP 服务器', icon: <Server size={18} />, path: '/mcp' },
  { id: 'hooks', label: 'Hooks 管理', icon: <Webhook size={18} />, path: '/hooks' },
  { id: 'rules', label: 'Rules 管理', icon: <Shield size={18} />, path: '/rules' },
  { id: 'divider-1', label: '', icon: null, path: '' },
  { id: 'guide', label: '使用指南', icon: <BookOpen size={18} />, path: '/guide' },
  { id: 'health', label: '健康检查', icon: <HeartPulse size={18} />, path: '/health' },
  { id: 'templates', label: '配置模板', icon: <Layout size={18} />, path: '/templates' },
  { id: 'environments', label: '环境切换', icon: <Layers size={18} />, path: '/environments' },
  { id: 'divider-2', label: '', icon: null, path: '' },
  { id: 'store', label: '插件商店', icon: <Store size={18} />, path: '/store' },
  { id: 'backup', label: '备份恢复', icon: <Database size={18} />, path: '/backup' },
]

export default function Sidebar() {
  const location = useLocation()
  const { sidebarCollapsed, toggleSidebar, skills, agents } = useConfigStore()
  const skillsCount = skills.filter((s) => s.isEnabled).length
  const agentsCount = agents.filter((a) => a.isEnabled).length

  const getBadge = (id: string) => {
    if (id === 'skills' && skillsCount > 0) return skillsCount
    if (id === 'agents' && agentsCount > 0) return agentsCount
    return undefined
  }

  return (
    <aside className={`flex h-full flex-col border-r border-white/5 bg-claude-sidebar transition-all duration-300 ${sidebarCollapsed ? 'w-16' : 'w-60'}`}>
      <div className="flex h-14 items-center gap-2 border-b border-white/5 px-4">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-claude-accent">
          <Sparkles size={18} className="text-white" />
        </div>
        {!sidebarCollapsed && (
          <div className="animate-fade-in overflow-hidden">
            <h1 className="text-sm font-bold text-claude-text whitespace-nowrap">Claude Config</h1>
            <p className="text-[10px] text-claude-muted whitespace-nowrap">Configuration Manager</p>
          </div>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto py-2 px-2">
        {NAV_ITEMS.map((item) => {
          if (item.id.startsWith('divider')) return <div key={item.id} className="my-2 border-t border-white/5" />
          const badge = getBadge(item.id)
          const isActive = location.pathname === item.path || (item.path === '/api' && location.pathname === '/')
          return (
            <NavLink key={item.id} to={item.path}
              className={`group mb-0.5 flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all duration-200 ${isActive ? 'bg-claude-accent/10 text-claude-accent' : 'text-claude-muted hover:bg-white/5 hover:text-claude-text'} ${sidebarCollapsed ? 'justify-center' : ''}`}
              title={sidebarCollapsed ? item.label : undefined}>
              <span className={`shrink-0 ${isActive ? 'text-claude-accent' : 'text-claude-muted group-hover:text-claude-text'}`}>{item.icon}</span>
              {!sidebarCollapsed && (
                <>
                  <span className="flex-1 truncate">{item.label}</span>
                  {badge !== undefined && (
                    <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-claude-accent/20 px-1.5 text-[10px] font-bold text-claude-accent">{badge}</span>
                  )}
                </>
              )}
            </NavLink>
          )
        })}
      </nav>

      <div className="border-t border-white/5 p-2">
        <button onClick={toggleSidebar} className="flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm text-claude-muted transition-all duration-200 hover:bg-white/5 hover:text-claude-text">
          {sidebarCollapsed ? <PanelLeftOpen size={18} /> : <><PanelLeftClose size={18} /><span>收起</span></>}
        </button>
      </div>
    </aside>
  )
}
