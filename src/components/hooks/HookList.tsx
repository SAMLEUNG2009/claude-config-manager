import { useState } from 'react'
import { Search, ToggleLeft, ToggleRight, Webhook } from 'lucide-react'
import { useConfigStore } from '../../stores/configStore'

const TYPE_COLORS: Record<string, string> = {
  PreToolUse: 'badge-info', PostToolUse: 'badge-success', Stop: 'badge-warning', SessionStart: 'badge-info', SessionEnd: 'badge-warning'
}

export default function HookList() {
  const { hooks } = useConfigStore()
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState<string>('all')

  const filtered = hooks.filter(h => {
    const matchesSearch = h.name.toLowerCase().includes(search.toLowerCase())
    const matchesType = typeFilter === 'all' || h.type === typeFilter
    return matchesSearch && matchesType
  })

  const types = ['all', 'PreToolUse', 'PostToolUse', 'Stop', 'SessionStart', 'SessionEnd']

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Hooks 管理</h1>
          <p className="page-subtitle">配置 Claude Code 工具调用前后的钩子脚本</p>
        </div>
      </div>

      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-claude-muted" />
          <input className="input pl-9" value={search} onChange={e => setSearch(e.target.value)} placeholder="搜索 Hooks..." />
        </div>
        <div className="flex gap-1">
          {types.map(t => (
            <button key={t} onClick={() => setTypeFilter(t)} className={`btn-ghost h-9 px-3 text-xs ${typeFilter === t ? 'bg-claude-accent/10 text-claude-accent' : ''}`}>
              {t === 'all' ? '全部' : t}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-2">
        {filtered.map((hook) => (
          <div key={hook.name} className="card-hover flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-claude-accent/10 text-claude-accent"><Webhook size={16} /></div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-medium text-claude-text text-sm">{hook.name}</h3>
                <span className={TYPE_COLORS[hook.type] || 'badge-info'}>{hook.type}</span>
              </div>
              <p className="text-xs text-claude-muted mt-0.5 truncate">{hook.description || '无描述'}</p>
            </div>
            <div className="flex items-center gap-2">
              {hook.isEnabled ? (
                <span className="flex items-center gap-1 text-xs text-claude-success"><ToggleRight size={16} /> 已启用</span>
              ) : (
                <span className="flex items-center gap-1 text-xs text-claude-muted"><ToggleLeft size={16} /> 已禁用</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
