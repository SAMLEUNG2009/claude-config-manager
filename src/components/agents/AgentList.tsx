import { useState } from 'react'
import { Search, ToggleLeft, ToggleRight, Eye, X } from 'lucide-react'
import { useConfigStore } from '../../stores/configStore'
import { generateSkillNote } from '../../utils/skillNotes'
import type { Agent } from '../../types'

export default function AgentList() {
  const { agents, toggleAgent } = useConfigStore()
  const [search, setSearch] = useState('')
  const [detailAgent, setDetailAgent] = useState<Agent | null>(null)

  const filtered = agents.filter(a => a.name.toLowerCase().includes(search.toLowerCase()) || a.description.toLowerCase().includes(search.toLowerCase()))

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Agents 管理</h1>
          <p className="page-subtitle">已安装 {agents.length} 个 Agents，已启用 {agents.filter(a => a.isEnabled).length} 个</p>
        </div>
      </div>

      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-claude-muted" />
        <input className="input pl-9" value={search} onChange={e => setSearch(e.target.value)} placeholder="搜索 Agents..." />
      </div>

      {detailAgent && (
        <div className="card animate-fade-in">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-semibold text-claude-text">{detailAgent.name}</h3>
            <button onClick={() => setDetailAgent(null)} className="btn-ghost h-8 w-8 p-0"><X size={16} /></button>
          </div>
          <pre className="whitespace-pre-wrap text-sm text-claude-muted bg-white/5 rounded-lg p-4 max-h-96 overflow-y-auto">{detailAgent.content || '无内容'}</pre>
        </div>
      )}

      <div className="grid gap-2">
        {filtered.map((agent) => (
          <div key={agent.name} className="card-hover flex items-center gap-3">
            <button onClick={() => toggleAgent(agent.name)} className="shrink-0">
              {agent.isEnabled ? <ToggleRight size={24} className="text-claude-accent" /> : <ToggleLeft size={24} className="text-claude-muted" />}
            </button>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-medium text-claude-text text-sm">{agent.name}</h3>
                {agent.isEnabled ? <span className="badge-success">已启用</span> : <span className="badge-warning">已禁用</span>}
              </div>
              <p className="text-xs text-claude-muted mt-0.5 truncate">{agent.description || '无描述'}</p>
              {generateSkillNote(agent.name, agent.description) && (
                <p className="text-xs text-claude-accent/60 mt-0.5">{generateSkillNote(agent.name, agent.description)}</p>
              )}
            </div>
            <button onClick={() => setDetailAgent(agent)} className="btn-ghost h-8 w-8 p-0" title="查看详情"><Eye size={16} /></button>
          </div>
        ))}
      </div>
    </div>
  )
}
