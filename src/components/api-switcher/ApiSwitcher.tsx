import { useState } from 'react'
import { Plus, Trash2, Check, Radio, Edit3 } from 'lucide-react'
import { useConfigStore } from '../../stores/configStore'
import type { ApiConfig } from '../../types'

export default function ApiSwitcher() {
  const { apiConfigs, activeApiConfigId, setActiveApiConfig, addApiConfig, deleteApiConfig, currentSettings } = useConfigStore()
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({
    name: '', baseUrl: '', authToken: '', model: 'claude-sonnet-4-20250514',
    haikuModel: 'claude-haiku-4-5-20251001', sonnetModel: 'claude-sonnet-4-20250514',
    opusModel: 'claude-opus-4-20250514', group: 'custom' as ApiConfig['group']
  })

  const handleSave = async () => {
    const config: ApiConfig = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      ...form, isActive: false, createdAt: new Date().toISOString()
    }
    await addApiConfig(config)
    setShowForm(false)
    setForm({ name: '', baseUrl: '', authToken: '', model: 'claude-sonnet-4-20250514', haikuModel: 'claude-haiku-4-5-20251001', sonnetModel: 'claude-sonnet-4-20250514', opusModel: 'claude-opus-4-20250514', group: 'custom' })
  }

  const handleActivate = async (id: string) => {
    await setActiveApiConfig(id)
    const config = apiConfigs.find(c => c.id === id)
    if (config) {
      const env: Record<string, string> = {
        ANTHROPIC_BASE_URL: config.baseUrl,
        ANTHROPIC_AUTH_TOKEN: config.authToken,
        ANTHROPIC_MODEL: config.model,
        ANTHROPIC_DEFAULT_HAIKU_MODEL: config.haikuModel,
        ANTHROPIC_DEFAULT_SONNET_MODEL: config.sonnetModel,
        ANTHROPIC_DEFAULT_OPUS_MODEL: config.opusModel
      }
      const settings = { ...currentSettings, env }
      await useConfigStore.getState().updateSettings(settings)
    }
  }

  const groupColors: Record<string, string> = {
    production: 'badge-error', testing: 'badge-warning', local: 'badge-info', custom: 'badge-success'
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">API 切换器</h1>
          <p className="page-subtitle">管理和切换不同的 API 配置，一键切换生效</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary">
          <Plus size={16} /> 添加配置
        </button>
      </div>

      {showForm && (
        <div className="card animate-fade-in space-y-4">
          <h3 className="text-lg font-semibold text-claude-text">新建 API 配置</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="input-group">
              <label className="input-label">配置名称</label>
              <input className="input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="我的 API 配置" />
            </div>
            <div className="input-group">
              <label className="input-label">分组</label>
              <select className="input" value={form.group} onChange={e => setForm({ ...form, group: e.target.value as ApiConfig['group'] })}>
                <option value="production">生产环境</option>
                <option value="testing">测试环境</option>
                <option value="local">本地环境</option>
                <option value="custom">自定义</option>
              </select>
            </div>
            <div className="input-group col-span-2">
              <label className="input-label">Base URL</label>
              <input className="input" value={form.baseUrl} onChange={e => setForm({ ...form, baseUrl: e.target.value })} placeholder="https://api.anthropic.com" />
            </div>
            <div className="input-group col-span-2">
              <label className="input-label">Auth Token</label>
              <input className="input" type="password" value={form.authToken} onChange={e => setForm({ ...form, authToken: e.target.value })} placeholder="sk-ant-..." />
            </div>
            <div className="input-group">
              <label className="input-label">默认模型</label>
              <input className="input" value={form.model} onChange={e => setForm({ ...form, model: e.target.value })} />
            </div>
            <div className="input-group">
              <label className="input-label">Haiku 模型</label>
              <input className="input" value={form.haikuModel} onChange={e => setForm({ ...form, haikuModel: e.target.value })} />
            </div>
            <div className="input-group">
              <label className="input-label">Sonnet 模型</label>
              <input className="input" value={form.sonnetModel} onChange={e => setForm({ ...form, sonnetModel: e.target.value })} />
            </div>
            <div className="input-group">
              <label className="input-label">Opus 模型</label>
              <input className="input" value={form.opusModel} onChange={e => setForm({ ...form, opusModel: e.target.value })} />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button onClick={() => setShowForm(false)} className="btn-secondary">取消</button>
            <button onClick={handleSave} className="btn-primary" disabled={!form.name || !form.baseUrl}>保存配置</button>
          </div>
        </div>
      )}

      {apiConfigs.length === 0 && !showForm ? (
        <div className="empty-state">
          <div className="empty-state-icon"><Edit3 className="h-16 w-16" /></div>
          <p className="empty-state-title">暂无 API 配置</p>
          <p className="empty-state-desc">点击"添加配置"创建你的第一个 API 配置</p>
        </div>
      ) : (
        <div className="grid gap-3">
          {apiConfigs.map((config) => (
            <div key={config.id} className={`card-hover flex items-center gap-4 ${config.isActive ? 'border-claude-accent/50 glow-accent' : ''}`}>
              <button onClick={() => handleActivate(config.id)} className="shrink-0" title="点击激活">
                {config.isActive ? (
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-claude-accent"><Check size={14} className="text-white" /></div>
                ) : (
                  <Radio size={20} className="text-claude-muted hover:text-claude-accent transition-colors" />
                )}
              </button>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-claude-text">{config.name}</h3>
                  <span className={groupColors[config.group] || 'badge-info'}>{config.group}</span>
                  {config.isActive && <span className="badge-success">当前使用</span>}
                </div>
                <p className="text-xs text-claude-muted mt-1 truncate">{config.baseUrl}</p>
                <p className="text-xs text-claude-muted">模型: {config.model}</p>
              </div>
              <button onClick={() => deleteApiConfig(config.id)} className="btn-ghost h-8 w-8 p-0 text-claude-error hover:bg-claude-error/10" title="删除">
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
