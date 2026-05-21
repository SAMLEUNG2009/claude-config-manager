import { useConfigStore } from '../../stores/configStore'
import { Check, Puzzle, Bot, Server, Shield, FileText } from 'lucide-react'

export default function TemplateList() {
  const { templates, applyTemplate } = useConfigStore()

  const handleApply = async (templateId: string) => {
    const result = await applyTemplate(templateId)
    if (result.success) {
      useConfigStore.getState().fetchAll()
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">配置模板</h1>
          <p className="page-subtitle">使用预设模板快速配置 Claude Code 环境</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {templates.map((template) => (
          <div key={template.id} className="card-hover flex flex-col">
            <div className="flex items-center gap-3 mb-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-claude-accent/10 text-2xl">
                {template.icon || '📦'}
              </div>
              <div>
                <h3 className="font-semibold text-claude-text">{template.name}</h3>
                <p className="text-xs text-claude-muted">{template.description}</p>
              </div>
            </div>

            <div className="flex-1 space-y-2 mb-4">
              {template.skills.length > 0 && (
                <div className="flex items-start gap-2">
                  <Puzzle size={14} className="text-claude-accent mt-0.5 shrink-0" />
                  <div className="text-xs text-claude-muted">{template.skills.join(', ')}</div>
                </div>
              )}
              {template.agents.length > 0 && (
                <div className="flex items-start gap-2">
                  <Bot size={14} className="text-claude-accent mt-0.5 shrink-0" />
                  <div className="text-xs text-claude-muted">{template.agents.join(', ')}</div>
                </div>
              )}
              {template.mcpServers.length > 0 && (
                <div className="flex items-start gap-2">
                  <Server size={14} className="text-claude-accent mt-0.5 shrink-0" />
                  <div className="text-xs text-claude-muted">{template.mcpServers.join(', ')}</div>
                </div>
              )}
              {template.rules && template.rules.length > 0 && (
                <div className="flex items-start gap-2">
                  <FileText size={14} className="text-claude-accent mt-0.5 shrink-0" />
                  <div className="text-xs text-claude-muted">规则: {template.rules.join(', ')}</div>
                </div>
              )}
            </div>

            <button onClick={() => handleApply(template.id)} className="btn-primary w-full">
              <Check size={16} /> 应用模板
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
