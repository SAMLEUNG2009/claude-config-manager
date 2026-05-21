import { FolderOpen, Clock, Puzzle, Bot } from 'lucide-react'
import { useConfigStore } from '../../stores/configStore'

export default function StatusBar() {
  const { skills, agents, lastSyncTime } = useConfigStore()
  const enabledSkills = skills.filter((s) => s.isEnabled).length
  const enabledAgents = agents.filter((a) => a.isEnabled).length

  const formatTime = (iso: string | null) => {
    if (!iso) return '未同步'
    try {
      const d = new Date(iso)
      return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}:${d.getSeconds().toString().padStart(2, '0')}`
    } catch { return '未同步' }
  }

  return (
    <footer className="flex h-7 shrink-0 items-center justify-between border-t border-white/5 bg-claude-sidebar/80 px-3 text-[11px] text-claude-muted">
      <div className="flex items-center gap-1.5 overflow-hidden">
        <FolderOpen size={12} className="shrink-0" />
        <span className="truncate">~/.claude/settings.json</span>
      </div>
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-1"><Puzzle size={12} /><span>Skills: <span className="text-claude-text">{enabledSkills}</span>/{skills.length}</span></div>
        <div className="flex items-center gap-1"><Bot size={12} /><span>Agents: <span className="text-claude-text">{enabledAgents}</span>/{agents.length}</span></div>
        <div className="h-3 w-px bg-white/10" />
        <div className="flex items-center gap-1"><Clock size={12} /><span>{formatTime(lastSyncTime)}</span></div>
      </div>
    </footer>
  )
}
