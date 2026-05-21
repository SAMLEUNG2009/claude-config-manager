import { useState } from 'react'
import { Plus, Trash2, Zap, X } from 'lucide-react'
import { useConfigStore } from '../../stores/configStore'
import type { McpServer } from '../../types'

export default function McpServerList() {
  const { mcpServers, saveMcpServer, deleteMcpServer } = useConfigStore()
  const [showForm, setShowForm] = useState(false)
  const [testResults, setTestResults] = useState<Record<string, { success: boolean; message: string }>>({})
  const [testingServer, setTestingServer] = useState<string | null>(null)
  const [form, setForm] = useState({ name: '', type: 'npx' as McpServer['type'], command: '', args: '', url: '', description: '' })

  const handleSave = async () => {
    if (!form.name) return
    const server: McpServer = {
      name: form.name,
      type: form.type,
      command: form.command || undefined,
      args: form.args ? form.args.split(',').map(s => s.trim()) : undefined,
      url: form.url || undefined,
      description: form.description,
      isEnabled: true
    }
    await saveMcpServer(form.name, server)
    setForm({ name: '', type: 'npx', command: '', args: '', url: '', description: '' })
    setShowForm(false)
  }

  const handleDelete = async (name: string) => {
    if (!confirm(`确定要删除 MCP 服务器 "${name}" 吗？`)) return
    await deleteMcpServer(name)
  }

  const handleTest = async (name: string) => {
    setTestingServer(name)
    try {
      const api = window.api
      if (!api) return
      const result = await api.testMcpServer(name)
      setTestResults(prev => ({ ...prev, [name]: result }))
    } catch {
      setTestResults(prev => ({ ...prev, [name]: { success: false, message: '测试失败' } }))
    } finally {
      setTestingServer(null)
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">MCP 服务器</h1>
          <p className="page-subtitle">管理 Model Context Protocol 服务器配置</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary"><Plus size={16} /> 添加服务器</button>
      </div>

      {showForm && (
        <div className="card animate-fade-in space-y-4">
          <h3 className="text-lg font-semibold text-claude-text">添加 MCP 服务器</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="input-group">
              <label className="input-label">名称</label>
              <input className="input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="my-server" />
            </div>
            <div className="input-group">
              <label className="input-label">类型</label>
              <select className="input" value={form.type} onChange={e => setForm({ ...form, type: e.target.value as McpServer['type'] })}>
                <option value="npx">npx (Node.js)</option>
                <option value="http">HTTP</option>
                <option value="python3">Python</option>
                <option value="node">Node.js</option>
              </select>
            </div>
            {(form.type === 'npx' || form.type === 'node') && (
              <>
                <div className="input-group">
                  <label className="input-label">命令</label>
                  <input className="input" value={form.command} onChange={e => setForm({ ...form, command: e.target.value })} placeholder="npx" />
                </div>
                <div className="input-group">
                  <label className="input-label">参数 (逗号分隔)</label>
                  <input className="input" value={form.args} onChange={e => setForm({ ...form, args: e.target.value })} placeholder="-y, @anthropic/mcp-server" />
                </div>
              </>
            )}
            {form.type === 'http' && (
              <div className="input-group col-span-2">
                <label className="input-label">URL</label>
                <input className="input" value={form.url} onChange={e => setForm({ ...form, url: e.target.value })} placeholder="http://localhost:3000" />
              </div>
            )}
            <div className="input-group col-span-2">
              <label className="input-label">描述</label>
              <input className="input" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="服务器用途描述" />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button onClick={() => setShowForm(false)} className="btn-secondary">取消</button>
            <button onClick={handleSave} className="btn-primary" disabled={!form.name}>保存</button>
          </div>
        </div>
      )}

      <div className="grid gap-2">
        {mcpServers.map((server) => (
          <div key={server.name} className="card-hover flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-claude-accent/10 text-claude-accent"><Zap size={16} /></div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-medium text-claude-text text-sm">{server.name}</h3>
                <span className="badge-info">{server.type}</span>
              </div>
              <p className="text-xs text-claude-muted mt-0.5 truncate">{server.description || server.url || server.command || '无描述'}</p>
            </div>
            {testResults[server.name] && (
              <span className={testResults[server.name].success ? 'badge-success' : 'badge-error'}>
                {testResults[server.name].success ? '连接成功' : '连接失败'}
              </span>
            )}
            <button onClick={() => handleTest(server.name)} className="btn-ghost h-8 px-2 text-xs" title="测试连接" disabled={testingServer === server.name}>
              <Zap size={14} /> {testingServer === server.name ? '测试中...' : '测试'}
            </button>
            <button onClick={() => handleDelete(server.name)} className="btn-ghost h-8 w-8 p-0 text-claude-error hover:bg-claude-error/10" title="删除"><Trash2 size={16} /></button>
          </div>
        ))}
      </div>
    </div>
  )
}
