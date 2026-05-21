import { Layers, Check, Plus } from 'lucide-react'
import { useConfigStore } from '../../stores/configStore'

export default function EnvironmentList() {
  const { environments, switchEnvironment } = useConfigStore()

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">环境切换</h1>
          <p className="page-subtitle">管理不同的工作环境配置（开发/测试/生产）</p>
        </div>
        <button className="btn-primary"><Plus size={16} /> 添加环境</button>
      </div>

      {environments.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon"><Layers className="h-16 w-16" /></div>
          <p className="empty-state-title">暂无环境配置</p>
          <p className="empty-state-desc">创建不同的环境配置，快速在开发、测试、生产之间切换</p>
        </div>
      ) : (
        <div className="grid gap-3">
          {environments.map((env) => (
            <div key={env.id} className={`card-hover flex items-center gap-4 ${env.isActive ? 'border-claude-accent/50 glow-accent' : ''}`}>
              <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${env.isActive ? 'bg-claude-accent' : 'bg-claude-accent/10'}`}>
                {env.isActive ? <Check size={20} className="text-white" /> : <Layers size={20} className="text-claude-accent" />}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-claude-text">{env.name}</h3>
                  {env.isActive && <span className="badge-success">当前环境</span>}
                </div>
                <p className="text-xs text-claude-muted mt-0.5">{env.description}</p>
                <p className="text-xs text-claude-muted">API: {env.apiConfig?.baseUrl || '未配置'}</p>
              </div>
              {!env.isActive && (
                <button onClick={() => switchEnvironment(env.id)} className="btn-secondary">切换</button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
