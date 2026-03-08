import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { websites as websitesApi } from '@/api/client'
import { Plus, ExternalLink, Copy, Trash2, BarChart3 } from 'lucide-react'

interface Website {
  id: string
  name: string
  domain: string
  trackingCode: string
  status: string
  createdAt: string
}

export default function Websites() {
  const [websites, setWebsites] = useState<Website[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [selectedSite, setSelectedSite] = useState<Website | null>(null)
  const [embedCode, setEmbedCode] = useState('')
  const [formData, setFormData] = useState({ name: '', domain: '', description: '' })

  useEffect(() => {
    fetchWebsites()
  }, [])

  const fetchWebsites = async () => {
    try {
      const { data } = await websitesApi.list()
      if (data.success) {
        setWebsites(data.data)
      }
    } catch (error) {
      console.error('Failed to fetch websites:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await websitesApi.create(formData)
      setShowModal(false)
      setFormData({ name: '', domain: '', description: '' })
      fetchWebsites()
    } catch (error) {
      console.error('Failed to create website:', error)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('确定要删除这个网站吗？')) return
    try {
      await websitesApi.delete(id)
      fetchWebsites()
    } catch (error) {
      console.error('Failed to delete website:', error)
    }
  }

  const showTrackingCode = async (website: Website) => {
    try {
      const { data } = await websitesApi.getCode(website.id)
      if (data.success) {
        setSelectedSite(website)
        setEmbedCode(data.data.embedCode)
      }
    } catch (error) {
      console.error('Failed to get tracking code:', error)
    }
  }

  const copyToClipboard = () => {
    navigator.clipboard.writeText(embedCode)
    alert('已复制到剪贴板')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-white">加载中...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-900 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white">网站管理</h1>
            <p className="text-slate-400 mt-1">管理您的网站并获取追踪代码</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-lg hover:from-cyan-400 hover:to-blue-400 transition-all"
          >
            <Plus size={20} />
            添加网站
          </button>
        </div>

        {websites.length === 0 ? (
          <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-12 text-center">
            <div className="w-16 h-16 bg-slate-700/50 rounded-full flex items-center justify-center mx-auto mb-4">
              <BarChart3 className="text-slate-400" size={32} />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">暂无网站</h3>
            <p className="text-slate-400 mb-6">添加您的第一个网站开始追踪分析</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {websites.map((website) => (
              <div
                key={website.id}
                className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-5 hover:border-slate-600 transition-all"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <h3 className="text-lg font-semibold text-white">{website.name}</h3>
                      <span className={`px-2 py-0.5 text-xs rounded-full ${
                        website.status === 'active' 
                          ? 'bg-green-500/20 text-green-400' 
                          : 'bg-slate-600 text-slate-300'
                      }`}>
                        {website.status === 'active' ? '运行中' : '已暂停'}
                      </span>
                    </div>
                    <a
                      href={`https://${website.domain}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-cyan-400 hover:text-cyan-300 mt-1 text-sm"
                    >
                      {website.domain}
                      <ExternalLink size={14} />
                    </a>
                    <p className="text-slate-500 text-sm mt-1">
                      添加于 {new Date(website.createdAt).toLocaleDateString('zh-CN')}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link
                      to={`/stats/${website.id}`}
                      className="p-2 text-slate-400 hover:text-cyan-400 hover:bg-slate-700/50 rounded-lg transition-all"
                      title="查看统计"
                    >
                      <BarChart3 size={20} />
                    </Link>
                    <button
                      onClick={() => showTrackingCode(website)}
                      className="p-2 text-slate-400 hover:text-cyan-400 hover:bg-slate-700/50 rounded-lg transition-all"
                      title="获取追踪代码"
                    >
                      <Copy size={20} />
                    </button>
                    <button
                      onClick={() => handleDelete(website.id)}
                      className="p-2 text-slate-400 hover:text-red-400 hover:bg-slate-700/50 rounded-lg transition-all"
                      title="删除网站"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-800 rounded-xl border border-slate-700 p-6 w-full max-w-md">
            <h2 className="text-xl font-semibold text-white mb-5">添加网站</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">网站名称</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2.5 bg-slate-700/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  placeholder="例如：我的博客"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">域名</label>
                <input
                  type="text"
                  value={formData.domain}
                  onChange={(e) => setFormData({ ...formData, domain: e.target.value })}
                  className="w-full px-4 py-2.5 bg-slate-700/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  placeholder="例如：example.com"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">描述（可选）</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-2.5 bg-slate-700/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500 resize-none"
                  placeholder="网站描述..."
                  rows={3}
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 px-4 py-2.5 bg-slate-700 text-slate-300 rounded-lg hover:bg-slate-600 transition-all"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-lg hover:from-cyan-400 hover:to-blue-400 transition-all"
                >
                  添加
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedSite && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-800 rounded-xl border border-slate-700 p-6 w-full max-w-lg">
            <h2 className="text-xl font-semibold text-white mb-2">{selectedSite.name} - 追踪代码</h2>
            <p className="text-slate-400 text-sm mb-4">将以下代码添加到您网站的 &lt;head&gt; 标签中</p>
            <div className="bg-slate-900 rounded-lg p-4 overflow-x-auto">
              <code className="text-cyan-400 text-sm break-all">{embedCode}</code>
            </div>
            <div className="flex gap-3 mt-5">
              <button
                onClick={() => copyToClipboard()}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-cyan-500 text-white rounded-lg hover:bg-cyan-400 transition-all"
              >
                <Copy size={18} />
                复制代码
              </button>
              <button
                onClick={() => setSelectedSite(null)}
                className="flex-1 px-4 py-2.5 bg-slate-700 text-slate-300 rounded-lg hover:bg-slate-600 transition-all"
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}