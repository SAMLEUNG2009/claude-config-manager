import { useLocation } from 'react-router-dom'
import { RefreshCw, Settings, Wifi, WifiOff } from 'lucide-react'
import { useConfigStore } from '../../stores/configStore'
import { useState, useCallback } from 'react'

const PAGE_TITLES: Record<string, string> = {
  '/': 'API 切换器', '/api': 'API 切换器', '/skills': 'Skills 管理', '/agents': 'Agents 管理',
  '/mcp': 'MCP 服务器', '/hooks': 'Hooks 管理', '/rules': 'Rules 管理', '/guide': '使用指南',
  '/health': '健康检查', '/templates': '配置模板', '/environments': '环境切换', '/store': '插件商店', '/backup': '备份恢复',
}

export default function Header() {
  const location = useLocation()
  const { fetchAll, isLoading, currentSettings, error } = useConfigStore()
  const [isRefreshing, setIsRefreshing] = useState(false)
  const pageTitle = PAGE_TITLES[location.pathname] || 'Claude Config Manager'
  const isConnected = Boolean(currentSettings && Object.keys(currentSettings).length > 0)

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true)
    await fetchAll()
    setTimeout(() => setIsRefreshing(false), 600)
  }, [fetchAll])

  return (
    <header className="flex h-12 shrink-0 items-center justify-between border-b border-white/5 bg-claude-sidebar/50 px-4 backdrop-blur-sm">
      <div className="flex items-center gap-3">
        <h2 className="text-sm font-semibold text-claude-text">{pageTitle}</h2>
        {isLoading && <div className="flex items-center gap-1.5 text-claude-muted"><div className="spinner" /><span className="text-xs">加载中...</span></div>}
        {error && <span className="text-xs text-claude-error truncate max-w-[300px]">{error}</span>}
      </div>
      <div className="flex items-center gap-1">
        <div className={`flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs ${isConnected ? 'text-claude-success' : 'text-claude-error'}`}>
          {isConnected ? <Wifi size={14} /> : <WifiOff size={14} />}
          <span className="hidden sm:inline">{isConnected ? '已连接' : '未连接'}</span>
        </div>
        <button onClick={handleRefresh} disabled={isLoading} className="btn-ghost h-8 w-8 p-0" title="刷新数据">
          <RefreshCw size={16} className={isRefreshing ? 'animate-spin' : ''} />
        </button>
        <button className="btn-ghost h-8 w-8 p-0" title="设置"><Settings size={16} /></button>
      </div>
    </header>
  )
}
