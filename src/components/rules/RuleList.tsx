import { useState } from 'react'
import { Search, FolderOpen, FileText, ChevronRight, ChevronDown } from 'lucide-react'
import { useConfigStore } from '../../stores/configStore'
import type { Rule } from '../../types'

export default function RuleList() {
  const { rules } = useConfigStore()
  const [search, setSearch] = useState('')
  const [expanded, setExpanded] = useState<Set<string>>(new Set())

  const filtered = rules.filter(r => r.language.toLowerCase().includes(search.toLowerCase()))

  const toggleExpand = (lang: string) => {
    const next = new Set(expanded)
    next.has(lang) ? next.delete(lang) : next.add(lang)
    setExpanded(next)
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Rules 管理</h1>
          <p className="page-subtitle">管理按语言分类的编码规则和约定</p>
        </div>
      </div>

      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-claude-muted" />
        <input className="input pl-9" value={search} onChange={e => setSearch(e.target.value)} placeholder="搜索语言规则..." />
      </div>

      <div className="grid gap-2">
        {filtered.map((rule) => (
          <div key={rule.language} className="card">
            <button onClick={() => toggleExpand(rule.language)} className="flex w-full items-center gap-3 text-left">
              {expanded.has(rule.language) ? <ChevronDown size={16} className="text-claude-muted" /> : <ChevronRight size={16} className="text-claude-muted" />}
              <FolderOpen size={18} className="text-claude-accent" />
              <div className="flex-1">
                <h3 className="font-medium text-claude-text text-sm">{rule.language}</h3>
                <p className="text-xs text-claude-muted">{rule.files.length} 个规则文件</p>
              </div>
              <span className="badge-info">{rule.files.length}</span>
            </button>
            {expanded.has(rule.language) && (
              <div className="mt-3 ml-7 space-y-1 animate-fade-in">
                {rule.files.map((file) => (
                  <div key={file.name} className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm hover:bg-white/5">
                    <FileText size={14} className="text-claude-muted" />
                    <span className="text-claude-text">{file.name}</span>
                    <span className="text-xs text-claude-muted ml-auto">{(file.content.length / 1024).toFixed(1)} KB</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
