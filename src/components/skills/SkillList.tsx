import { useState, useEffect } from 'react'
import { Search, ToggleLeft, ToggleRight, Trash2, Download, Eye, X, FolderOpen, Package, CheckCircle } from 'lucide-react'
import { useConfigStore } from '../../stores/configStore'
import { generateSkillNote } from '../../utils/skillNotes'
import type { Skill } from '../../types'

export default function SkillList() {
  const { skills, localSkills, toggleSkill, deleteSkill, installFromStore, installSkillLocal, openDirectoryDialog, fetchLocalSkills, installFromLocal } = useConfigStore()
  const [search, setSearch] = useState('')
  const [detailSkill, setDetailSkill] = useState<Skill | null>(null)
  const [installUrl, setInstallUrl] = useState('')
  const [showInstall, setShowInstall] = useState(false)
  const [isInstalling, setIsInstalling] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [localInstalling, setLocalInstalling] = useState<string | null>(null)
  const [showLocalLib, setShowLocalLib] = useState(false)

  useEffect(() => { fetchLocalSkills() }, [])

  const filtered = skills.filter(s => s.name.toLowerCase().includes(search.toLowerCase()) || s.description.toLowerCase().includes(search.toLowerCase()))

  const handleInstall = async () => {
    if (!installUrl) return
    setIsInstalling(true)
    setMessage(null)
    try {
      const result = await installFromStore(installUrl)
      if (result.success) {
        setInstallUrl('')
        setShowInstall(false)
        setMessage({ type: 'success', text: result.message })
      } else {
        setMessage({ type: 'error', text: result.message })
      }
      await useConfigStore.getState().fetchSkills()
    } catch {
      setMessage({ type: 'error', text: '安装失败' })
    } finally {
      setIsInstalling(false)
    }
  }

  const handleLocalInstall = async () => {
    const path = await openDirectoryDialog()
    if (!path) return
    setIsInstalling(true)
    setMessage(null)
    try {
      const result = await installSkillLocal(path)
      setMessage({ type: result.success ? 'success' : 'error', text: result.message })
    } catch {
      setMessage({ type: 'error', text: '本地安装失败' })
    } finally {
      setIsInstalling(false)
    }
  }

  const handleDelete = async (name: string) => {
    if (!confirm(`确定要删除 Skill "${name}" 吗？`)) return
    await deleteSkill(name)
  }

  const handleInstallFromLocal = async (name: string) => {
    setLocalInstalling(name)
    setMessage(null)
    try {
      const result = await installFromLocal(name)
      setMessage({ type: result.success ? 'success' : 'error', text: result.message })
    } catch {
      setMessage({ type: 'error', text: '安装失败' })
    } finally {
      setLocalInstalling(null)
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Skills 管理</h1>
          <p className="page-subtitle">已安装 {skills.length} 个 Skills，已启用 {skills.filter(s => s.isEnabled).length} 个</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => { setShowLocalLib(!showLocalLib); setMessage(null) }} className="btn-primary"><Package size={16} /> 本地技能库</button>
          <button onClick={() => { setShowInstall(!showInstall); setMessage(null) }} className="btn-secondary"><Download size={16} /> 从 GitHub 安装</button>
          <button onClick={handleLocalInstall} className="btn-secondary" disabled={isInstalling}>
            <FolderOpen size={16} /> 从本地导入
          </button>
        </div>
      </div>

      {message && (
        <div className={`rounded-lg px-4 py-2 text-sm ${message.type === 'success' ? 'bg-claude-success/10 text-claude-success border border-claude-success/20' : 'bg-claude-error/10 text-claude-error border border-claude-error/20'}`}>
          {message.text}
        </div>
      )}

      {showInstall && (
        <div className="card animate-fade-in flex gap-2">
          <input className="input flex-1" value={installUrl} onChange={e => setInstallUrl(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleInstall()} placeholder="输入 GitHub 仓库 URL，如 owner/repo 或完整 URL..." />
          <button onClick={handleInstall} className="btn-primary" disabled={!installUrl || isInstalling}>
            {isInstalling ? '安装中...' : '安装'}
          </button>
          <button onClick={() => setShowInstall(false)} className="btn-secondary"><X size={16} /></button>
        </div>
      )}

      {showLocalLib && (
        <div className="card animate-fade-in">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-semibold text-claude-text">本地技能库</h2>
              <p className="text-xs text-claude-muted mt-0.5">程序内置的 Skills，点击安装到 ~/.claude/skills/</p>
            </div>
            <button onClick={() => setShowLocalLib(false)} className="btn-ghost h-8 w-8 p-0"><X size={16} /></button>
          </div>
          {localSkills.length === 0 ? (
            <p className="text-sm text-claude-muted text-center py-4">暂无本地技能</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {localSkills.map((ls) => (
                <div key={ls.name} className="bg-white/5 rounded-lg p-3 border border-white/10 hover:border-claude-accent/30 transition-colors">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="font-medium text-claude-text text-sm truncate">{ls.name}</h3>
                      <p className="text-xs text-claude-muted mt-1 line-clamp-2">{ls.description || '无描述'}</p>
                    </div>
                    {ls.isInstalled ? (
                      <span className="flex items-center gap-1 text-xs text-claude-success shrink-0"><CheckCircle size={14} /> 已安装</span>
                    ) : (
                      <button
                        onClick={() => handleInstallFromLocal(ls.name)}
                        disabled={localInstalling === ls.name}
                        className="btn-primary text-xs px-2 py-1 shrink-0"
                      >
                        {localInstalling === ls.name ? '安装中...' : '安装'}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-claude-muted" />
        <input className="input pl-9" value={search} onChange={e => setSearch(e.target.value)} placeholder="搜索 Skills..." />
      </div>

      {detailSkill && (
        <div className="card animate-fade-in">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-semibold text-claude-text">{detailSkill.name}</h3>
            <button onClick={() => setDetailSkill(null)} className="btn-ghost h-8 w-8 p-0"><X size={16} /></button>
          </div>
          <pre className="whitespace-pre-wrap text-sm text-claude-muted bg-white/5 rounded-lg p-4 max-h-96 overflow-y-auto">{detailSkill.content || '无内容'}</pre>
        </div>
      )}

      <div className="grid gap-2">
        {filtered.map((skill) => (
          <div key={skill.name} className="card-hover flex items-center gap-3">
            <button onClick={() => toggleSkill(skill.name)} className="shrink-0">
              {skill.isEnabled ? <ToggleRight size={24} className="text-claude-accent" /> : <ToggleLeft size={24} className="text-claude-muted" />}
            </button>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-medium text-claude-text text-sm">{skill.name}</h3>
                {skill.isEnabled ? <span className="badge-success">已启用</span> : <span className="badge-warning">已禁用</span>}
              </div>
              <p className="text-xs text-claude-muted mt-0.5 truncate">{skill.description || '无描述'}</p>
              {generateSkillNote(skill.name, skill.description) && (
                <p className="text-xs text-claude-accent/60 mt-0.5">{generateSkillNote(skill.name, skill.description)}</p>
              )}
            </div>
            <button onClick={() => setDetailSkill(skill)} className="btn-ghost h-8 w-8 p-0" title="查看详情"><Eye size={16} /></button>
            <button onClick={() => handleDelete(skill.name)} className="btn-ghost h-8 w-8 p-0 text-claude-error hover:bg-claude-error/10" title="删除"><Trash2 size={16} /></button>
          </div>
        ))}
      </div>
    </div>
  )
}
