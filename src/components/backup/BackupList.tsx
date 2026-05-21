import { useState } from 'react'
import { Database, Plus, RotateCcw, Download, Upload, Trash2, Clock } from 'lucide-react'
import { useConfigStore } from '../../stores/configStore'

export default function BackupList() {
  const { backupSnapshots, createBackup, restoreBackup, exportConfig, importConfig } = useConfigStore()
  const [backupName, setBackupName] = useState('')
  const [showCreate, setShowCreate] = useState(false)
  const [isCreating, setIsCreating] = useState(false)
  const [restoringId, setRestoringId] = useState<string | null>(null)

  const handleCreate = async () => {
    if (!backupName) return
    setIsCreating(true)
    try {
      await createBackup(backupName)
      setBackupName('')
      setShowCreate(false)
    } finally {
      setIsCreating(false)
    }
  }

  const handleRestore = async (id: string) => {
    const snapshot = backupSnapshots.find(s => s.id === id)
    if (!confirm(`确定要恢复快照"${snapshot?.name ?? id}"吗？当前配置将被覆盖。`)) return
    setRestoringId(id)
    try {
      const result = await restoreBackup(id)
      if (result.success) {
        await useConfigStore.getState().fetchAll()
      }
    } finally {
      setRestoringId(null)
    }
  }

  const handleExport = async () => {
    const api = window.api
    if (!api) return
    try {
      const path = await api.exportConfig()
      alert(`配置已导出到: ${path}`)
    } catch {
      // error handled by store
    }
  }

  const handleImport = async () => {
    const api = window.api
    if (!api) return
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.json'
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (!file) return
      const filePath = (file as unknown as { path: string }).path
      const result = await importConfig(filePath)
      if (result.success) {
        await useConfigStore.getState().fetchAll()
      }
    }
    input.click()
  }

  const formatDate = (iso: string) => {
    try {
      const d = new Date(iso)
      return `${d.getFullYear()}-${(d.getMonth() + 1).toString().padStart(2, '0')}-${d.getDate().toString().padStart(2, '0')} ${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`
    } catch { return iso }
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">备份恢复</h1>
          <p className="page-subtitle">管理配置快照，支持导出和恢复</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowCreate(!showCreate)} className="btn-primary"><Plus size={16} /> 创建快照</button>
          <button onClick={handleExport} className="btn-secondary"><Download size={16} /> 导出</button>
          <button onClick={handleImport} className="btn-secondary"><Upload size={16} /> 导入</button>
        </div>
      </div>

      {showCreate && (
        <div className="card animate-fade-in flex gap-2">
          <input className="input flex-1" value={backupName} onChange={e => setBackupName(e.target.value)}
            placeholder="输入快照名称（如：修改前的配置）" onKeyDown={e => e.key === 'Enter' && handleCreate()} />
          <button onClick={handleCreate} className="btn-primary" disabled={!backupName || isCreating}>
            {isCreating ? '创建中...' : '创建'}
          </button>
        </div>
      )}

      {backupSnapshots.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon"><Database className="h-16 w-16" /></div>
          <p className="empty-state-title">暂无备份快照</p>
          <p className="empty-state-desc">创建快照以保存当前配置状态，随时可以恢复</p>
        </div>
      ) : (
        <div className="grid gap-3">
          {backupSnapshots.map((snapshot) => (
            <div key={snapshot.id} className="card-hover flex items-center gap-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-claude-accent/10">
                <Database size={20} className="text-claude-accent" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-claude-text">{snapshot.name}</h3>
                <div className="flex items-center gap-3 mt-1">
                  <span className="flex items-center gap-1 text-xs text-claude-muted">
                    <Clock size={12} /> {formatDate(snapshot.timestamp)}
                  </span>
                  <span className="text-xs text-claude-muted">{snapshot.files.length} 个文件</span>
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => handleRestore(snapshot.id)} className="btn-success text-xs" disabled={restoringId === snapshot.id}>
                  <RotateCcw size={14} /> {restoringId === snapshot.id ? '恢复中...' : '恢复'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
