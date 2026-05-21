import { useEffect } from 'react'
import { HeartPulse, CheckCircle, AlertTriangle, XCircle, RefreshCw, Wrench } from 'lucide-react'
import { useConfigStore } from '../../stores/configStore'

const STATUS_ICONS = {
  ok: <CheckCircle size={18} className="text-claude-success" />,
  warning: <AlertTriangle size={18} className="text-claude-warning" />,
  error: <XCircle size={18} className="text-claude-error" />
}

const STATUS_COLORS = {
  ok: 'border-claude-success/20 bg-claude-success/5',
  warning: 'border-claude-warning/20 bg-claude-warning/5',
  error: 'border-claude-error/20 bg-claude-error/5'
}

export default function HealthCheck() {
  const { healthResults, runHealthCheck } = useConfigStore()

  useEffect(() => {
    if (healthResults.length === 0) runHealthCheck()
  }, [])

  const errorCount = healthResults.filter(r => r.status === 'error').length
  const warningCount = healthResults.filter(r => r.status === 'warning').length
  const okCount = healthResults.filter(r => r.status === 'ok').length

  const grouped = healthResults.reduce((acc, r) => {
    if (!acc[r.category]) acc[r.category] = []
    acc[r.category].push(r)
    return acc
  }, {} as Record<string, typeof healthResults>)

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">健康检查</h1>
          <p className="page-subtitle">检查配置完整性和系统状态</p>
        </div>
        <button onClick={runHealthCheck} className="btn-primary"><RefreshCw size={16} /> 重新检查</button>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="card flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-claude-success/10"><CheckCircle size={20} className="text-claude-success" /></div>
          <div><p className="text-2xl font-bold text-claude-text">{okCount}</p><p className="text-xs text-claude-muted">正常</p></div>
        </div>
        <div className="card flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-claude-warning/10"><AlertTriangle size={20} className="text-claude-warning" /></div>
          <div><p className="text-2xl font-bold text-claude-text">{warningCount}</p><p className="text-xs text-claude-muted">警告</p></div>
        </div>
        <div className="card flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-claude-error/10"><XCircle size={20} className="text-claude-error" /></div>
          <div><p className="text-2xl font-bold text-claude-text">{errorCount}</p><p className="text-xs text-claude-muted">错误</p></div>
        </div>
      </div>

      {Object.entries(grouped).map(([category, results]) => (
        <div key={category} className="space-y-2">
          <h2 className="text-sm font-semibold text-claude-muted uppercase tracking-wider">{category}</h2>
          {results.map((result, i) => (
            <div key={i} className={`card flex items-start gap-3 border ${STATUS_COLORS[result.status]}`}>
              <div className="shrink-0 mt-0.5">{STATUS_ICONS[result.status]}</div>
              <div className="flex-1">
                <p className="text-sm text-claude-text">{result.message}</p>
                {result.fix && (
                  <div className="flex items-center gap-1.5 mt-1.5 text-xs text-claude-warning">
                    <Wrench size={12} />
                    <span>{result.fix}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}
