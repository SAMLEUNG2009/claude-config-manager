import { useState, useMemo } from 'react'
import { Search, Star, Download, ExternalLink, Loader2, Sparkles, Globe } from 'lucide-react'
import { useConfigStore } from '../../stores/configStore'
import { popularPlugins, PLUGIN_TAGS, type PopularPlugin } from '../../data/popularPlugins'

type Tab = 'recommended' | 'search'

export default function StoreBrowser() {
  const { skills, searchResults, searchGitHub, installFromStore } = useConfigStore()
  const [tab, setTab] = useState<Tab>('recommended')
  const [query, setQuery] = useState('')
  const [activeTag, setActiveTag] = useState('all')
  const [isSearching, setIsSearching] = useState(false)
  const [installing, setInstalling] = useState<string | null>(null)

  const installedRepos = useMemo(() => {
    return new Set(skills.map(s => s.name.toLowerCase()))
  }, [skills])

  const isInstalled = (plugin: PopularPlugin) => {
    const repoName = plugin.repo.split('/')[1]?.toLowerCase()
    return installedRepos.has(repoName)
  }

  const filteredPlugins = useMemo(() => {
    let list = popularPlugins
    if (activeTag !== 'all') {
      list = list.filter(p => p.tags.includes(activeTag as PopularPlugin['tags'][number]))
    }
    if (query) {
      const q = query.toLowerCase()
      list = list.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.descriptionCN.includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.tags.some(t => t.includes(q))
      )
    }
    return list
  }, [activeTag, query])

  const handleSearch = async () => {
    if (!query) return
    setIsSearching(true)
    try {
      await searchGitHub(query)
    } finally {
      setIsSearching(false)
    }
  }

  const handleInstall = async (repoFullName: string) => {
    setInstalling(repoFullName)
    try {
      const result = await installFromStore(repoFullName)
      if (result.success) {
        await useConfigStore.getState().fetchSkills()
      }
    } finally {
      setInstalling(null)
    }
  }

  const formatStars = (n: number) => {
    if (n >= 1000) return `${(n / 1000).toFixed(1)}k`
    return String(n)
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">插件商店</h1>
          <p className="page-subtitle">浏览推荐插件或从 GitHub 搜索安装</p>
        </div>
      </div>

      {/* Tab 切换 */}
      <div className="flex gap-1 rounded-lg bg-white/5 p-1 w-fit">
        <button
          onClick={() => setTab('recommended')}
          className={`flex items-center gap-1.5 rounded-md px-4 py-1.5 text-sm font-medium transition-all ${
            tab === 'recommended' ? 'bg-claude-accent text-white' : 'text-claude-muted hover:text-claude-text'
          }`}
        >
          <Sparkles size={14} /> 推荐
        </button>
        <button
          onClick={() => setTab('search')}
          className={`flex items-center gap-1.5 rounded-md px-4 py-1.5 text-sm font-medium transition-all ${
            tab === 'search' ? 'bg-claude-accent text-white' : 'text-claude-muted hover:text-claude-text'
          }`}
        >
          <Globe size={14} /> 搜索
        </button>
      </div>

      {tab === 'recommended' ? (
        <>
          {/* 分类筛选 */}
          <div className="flex flex-wrap gap-1.5">
            {PLUGIN_TAGS.map(tag => (
              <button
                key={tag.id}
                onClick={() => setActiveTag(tag.id)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-all ${
                  activeTag === tag.id
                    ? 'bg-claude-accent text-white'
                    : 'bg-white/5 text-claude-muted hover:bg-white/10 hover:text-claude-text'
                }`}
              >
                {tag.label}
              </button>
            ))}
          </div>

          {/* 搜索过滤 */}
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-claude-muted" />
            <input
              className="input pl-9"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="搜索推荐插件..."
            />
          </div>

          {/* 插件列表 */}
          {filteredPlugins.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon"><Search className="h-16 w-16" /></div>
              <p className="empty-state-title">未找到匹配的插件</p>
              <p className="empty-state-desc">尝试其他关键词或分类</p>
            </div>
          ) : (
            <div className="grid gap-2">
              {filteredPlugins.map((plugin) => {
                const installed = isInstalled(plugin)
                return (
                  <div key={plugin.repo} className="card-hover">
                    <div className="flex items-start gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-claude-accent/10 text-claude-accent">
                        {plugin.category === 'mcp' ? '🔌' : plugin.category === 'agent' ? '🤖' : plugin.category === 'collection' ? '📦' : '⚡'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-semibold text-claude-text text-sm">{plugin.name}</h3>
                          <div className="flex items-center gap-1 text-claude-warning text-xs">
                            <Star size={11} /> {formatStars(plugin.stars)}
                          </div>
                          {installed && <span className="badge-success text-[10px]">已安装</span>}
                        </div>
                        <p className="text-xs text-claude-muted mt-0.5">{plugin.descriptionCN}</p>
                        <div className="flex items-center gap-2 mt-1.5">
                          <span className="text-[10px] text-claude-muted/60">{plugin.repo}</span>
                          <div className="flex gap-1">
                            {plugin.tags.slice(0, 3).map(tag => (
                              <span key={tag} className="rounded bg-white/5 px-1.5 py-0.5 text-[10px] text-claude-muted">{tag}</span>
                            ))}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <a
                          href={`https://github.com/${plugin.repo}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-ghost h-7 w-7 p-0"
                          title="在 GitHub 查看"
                        >
                          <ExternalLink size={13} />
                        </a>
                        <button
                          onClick={() => handleInstall(plugin.repo)}
                          className="btn-primary text-xs h-7 px-2.5"
                          disabled={installing === plugin.repo || installed}
                        >
                          {installing === plugin.repo ? (
                            <><Loader2 size={12} className="animate-spin" /> 安装中</>
                          ) : installed ? (
                            '已安装'
                          ) : (
                            <><Download size={12} /> 安装</>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </>
      ) : (
        <>
          {/* GitHub 在线搜索 */}
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-claude-muted" />
              <input
                className="input pl-9"
                value={query}
                onChange={e => setQuery(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSearch()}
                placeholder="搜索 GitHub 上的 Claude Code 插件..."
              />
            </div>
            <button onClick={handleSearch} className="btn-primary" disabled={isSearching || !query}>
              {isSearching ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}
              搜索
            </button>
          </div>

          {searchResults.length === 0 && !isSearching ? (
            <div className="empty-state">
              <div className="empty-state-icon"><Globe className="h-16 w-16" /></div>
              <p className="empty-state-title">搜索在线插件</p>
              <p className="empty-state-desc">输入关键词搜索 GitHub 上的 Claude Code 插件、Skills、MCP 服务器</p>
            </div>
          ) : (
            <div className="grid gap-3">
              {searchResults.map((repo) => (
                <div key={repo.fullName} className="card-hover">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-claude-text">{repo.name}</h3>
                        <a href={repo.url} target="_blank" rel="noopener noreferrer" className="text-claude-muted hover:text-claude-accent">
                          <ExternalLink size={14} />
                        </a>
                      </div>
                      <p className="text-xs text-claude-muted mt-1">{repo.fullName}</p>
                      <p className="text-sm text-claude-muted mt-2">{repo.description || '无描述'}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1 text-claude-warning">
                        <Star size={14} />
                        <span className="text-sm font-medium">{repo.stars}</span>
                      </div>
                      <button onClick={() => handleInstall(repo.fullName)} className="btn-primary text-xs"
                        disabled={installing === repo.fullName}>
                        {installing === repo.fullName ? (
                          <><Loader2 size={14} className="animate-spin" /> 安装中...</>
                        ) : (
                          <><Download size={14} /> 安装</>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}
