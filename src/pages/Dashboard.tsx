import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { websites as websitesApi } from '@/api/client'
import { stats as statsApi } from '@/api/client'
import { useAuthStore } from '@/stores/auth'
import { BarChart3, Plus, LogOut, Globe, ArrowRight, TrendingUp, Users, Eye, Clock } from 'lucide-react'

interface Website {
  id: string
  name: string
  domain: string
  trackingCode: string
  status: string
  createdAt: string
}

interface OverviewStats {
  pv: number
  uv: number
  visits: number
  avgDuration: number
  bounceRate: number
}

export default function Dashboard() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()
  const [websites, setWebsites] = useState<Website[]>([])
  const [stats, setStats] = useState<Record<string, OverviewStats>>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const { data } = await websitesApi.list()
      if (data && data.success) {
        setWebsites(data.data || [])
        for (const site of data.data || []) {
          try {
            const statsRes = await statsApi.overview(site.id, 'today')
            if (statsRes && statsRes.data && statsRes.data.success) {
              setStats(prev => ({ ...prev, [site.id]: statsRes.data.data }))
            }
          } catch (statsError) {
            console.error(`Failed to fetch stats for site ${site.id}:`, statsError)
          }
        }
      }
    } catch (error) {
      console.error('Failed to fetch data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const formatDuration = (seconds: number) => {
    if (seconds < 60) return `${Math.round(seconds)}秒`
    const minutes = Math.floor(seconds / 60)
    const secs = Math.round(seconds % 60)
    return `${minutes}分${secs}秒`
  }

  const getTotalStats = () => {
    let pv = 0, uv = 0, visits = 0, duration = 0, bounce = 0
    Object.values(stats).forEach(s => {
      pv += s.pv
      uv += s.uv
      visits += s.visits
      duration += s.avgDuration
      bounce += s.bounceRate
    })
    const count = Object.keys(stats).length || 1
    return {
      totalPV: pv,
      totalUV: uv,
      totalVisits: visits,
      avgDuration: count > 0 ? duration / count : 0,
      bounceRate: count > 0 ? bounce / count : 0
    }
  }

  const totalStats = getTotalStats()

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-white">加载中...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-900">
      <header className="bg-slate-800/50 border-b border-slate-700/50 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center">
                <BarChart3 className="text-white" size={22} />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">网站分析</h1>
                <p className="text-xs text-slate-400">Website Analytics</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-slate-300 text-sm">{user?.username}</span>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 text-slate-400 hover:text-white hover:bg-slate-700/50 rounded-lg transition-all"
              >
                <LogOut size={18} />
                退出
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-gradient-to-br from-cyan-500/20 to-cyan-600/10 rounded-2xl border border-cyan-500/20 p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-cyan-500/20 rounded-lg flex items-center justify-center">
                <Eye className="text-cyan-400" size={20} />
              </div>
              <span className="text-slate-400 text-sm">浏览量 (PV)</span>
            </div>
            <p className="text-3xl font-bold text-white">{totalStats.totalPV.toLocaleString()}</p>
          </div>
          <div className="bg-gradient-to-br from-blue-500/20 to-blue-600/10 rounded-2xl border border-blue-500/20 p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
                <Users className="text-blue-400" size={20} />
              </div>
              <span className="text-slate-400 text-sm">访客数 (UV)</span>
            </div>
            <p className="text-3xl font-bold text-white">{totalStats.totalUV.toLocaleString()}</p>
          </div>
          <div className="bg-gradient-to-br from-violet-500/20 to-violet-600/10 rounded-2xl border border-violet-500/20 p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-violet-500/20 rounded-lg flex items-center justify-center">
                <TrendingUp className="text-violet-400" size={20} />
              </div>
              <span className="text-slate-400 text-sm">访问次数</span>
            </div>
            <p className="text-3xl font-bold text-white">{totalStats.totalVisits.toLocaleString()}</p>
          </div>
          <div className="bg-gradient-to-br from-emerald-500/20 to-emerald-600/10 rounded-2xl border border-emerald-500/20 p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-emerald-500/20 rounded-lg flex items-center justify-center">
                <Clock className="text-emerald-400" size={20} />
              </div>
              <span className="text-slate-400 text-sm">平均时长</span>
            </div>
            <p className="text-3xl font-bold text-white">{formatDuration(totalStats.avgDuration)}</p>
          </div>
        </div>

        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-white">我的网站</h2>
          <Link
            to="/websites"
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-lg hover:from-cyan-400 hover:to-blue-400 transition-all"
          >
            <Plus size={18} />
            管理网站
          </Link>
        </div>

        {websites.length === 0 ? (
          <div className="bg-slate-800/50 rounded-2xl border border-slate-700/50 p-12 text-center">
            <div className="w-16 h-16 bg-slate-700/50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Globe className="text-slate-400" size={32} />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">暂无网站</h3>
            <p className="text-slate-400 mb-6">添加您的第一个网站开始追踪分析</p>
            <Link
              to="/websites"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-lg hover:from-cyan-400 hover:to-blue-400 transition-all"
            >
              <Plus size={20} />
              添加网站
            </Link>
          </div>
        ) : (
          <div className="grid gap-4">
            {websites.map((website) => {
              const siteStats = stats[website.id] || { pv: 0, uv: 0, visits: 0, avgDuration: 0, bounceRate: 0 }
              return (
                <div
                  key={website.id}
                  className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-5 hover:border-slate-600 transition-all"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-slate-700 to-slate-600 rounded-xl flex items-center justify-center">
                        <Globe className="text-slate-400" size={24} />
                      </div>
                      <div>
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
                        </a>
                      </div>
                    </div>
                    <div className="flex items-center gap-6 text-sm">
                      <div className="text-center">
                        <p className="text-slate-400">浏览量</p>
                        <p className="text-white font-semibold">{siteStats.pv.toLocaleString()}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-slate-400">访客数</p>
                        <p className="text-white font-semibold">{siteStats.uv.toLocaleString()}</p>
                      </div>
                      <Link
                        to={`/stats/${website.id}`}
                        className="flex items-center gap-1 px-4 py-2 text-cyan-400 hover:text-cyan-300 hover:bg-cyan-500/10 rounded-lg transition-all"
                      >
                        查看详情
                        <ArrowRight size={16} />
                      </Link>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}