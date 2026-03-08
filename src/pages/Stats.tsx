import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { stats, websites, exportApi } from '@/api/client'
import { 
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend 
} from 'recharts'
import { ArrowLeft, Users, Eye, Clock, TrendingUp, Monitor, Globe, FileText, Download } from 'lucide-react'

const COLORS = ['#06b6d4', '#8b5cf6', '#f59e0b', '#10b981', '#ef4444', '#ec4899']

interface OverviewData {
  pv: number
  uv: number
  visits: number
  avgDuration: number
  bounceRate: number
}

export default function Stats() {
  const { siteId } = useParams<{ siteId: string }>()
  const [loading, setLoading] = useState(true)
  const [period, setPeriod] = useState('today')
  const [websiteName, setWebsiteName] = useState('')
  const [overview, setOverview] = useState<OverviewData | null>(null)
  const [trend, setTrend] = useState<any[]>([])
  const [sources, setSources] = useState<any[]>([])
  const [devices, setDevices] = useState<any[]>([])
  const [browsers, setBrowsers] = useState<any[]>([])
  const [pages, setPages] = useState<any[]>([])

  useEffect(() => {
    if (siteId) {
      fetchData()
    }
  }, [siteId, period])

  const fetchData = async () => {
    if (!siteId) return
    setLoading(true)
    
    try {
      const siteRes = await websites.get(siteId)
      if (siteRes.data.success) {
        setWebsiteName(siteRes.data.data.name)
      }

      const [overviewRes, trendRes, sourcesRes, devicesRes, browsersRes, pagesRes] = await Promise.all([
        stats.overview(siteId, period),
        stats.trend(siteId, period),
        stats.sources(siteId, period),
        stats.devices(siteId, period),
        stats.browsers(siteId, period),
        stats.pages(siteId, period, 10)
      ])

      if (overviewRes.data.success) setOverview(overviewRes.data.data)
      if (trendRes.data.success) setTrend(trendRes.data.data)
      if (sourcesRes.data.success) setSources(sourcesRes.data.data)
      if (devicesRes.data.success) setDevices(devicesRes.data.data)
      if (browsersRes.data.success) setBrowsers(browsersRes.data.data)
      if (pagesRes.data.success) setPages(pagesRes.data.data)
    } catch (error) {
      console.error('Failed to fetch stats:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatDuration = (seconds: number) => {
    if (!seconds) return '0秒'
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return mins > 0 ? `${mins}分${secs}秒` : `${secs}秒`
  }

  const handleExport = async (type: string) => {
    if (!siteId) return
    
    try {
      let response
      switch (type) {
        case 'overview':
          response = await exportApi.overview(siteId, period)
          break
        case 'sources':
          response = await exportApi.sources(siteId, period)
          break
        case 'pages':
          response = await exportApi.pages(siteId, period)
          break
        default:
          return
      }

      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `${type}_${period}_${Date.now()}.csv`)
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    } catch (error) {
      console.error('Export error:', error)
    }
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
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <Link
            to="/websites"
            className="p-2 bg-slate-800 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700 transition-all"
          >
            <ArrowLeft size={20} />
          </Link>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-white">{websiteName} - 数据统计</h1>
            <p className="text-slate-400 mt-1">网站流量分析</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex bg-slate-800 rounded-lg p-1">
              {['today', 'yesterday', 'week', 'month'].map((p) => (
                <button
                  key={p}
                  onClick={() => setPeriod(p)}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                    period === p 
                      ? 'bg-cyan-500 text-white' 
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {p === 'today' ? '今日' : p === 'yesterday' ? '昨日' : p === 'week' ? '本周' : '本月'}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleExport('overview')}
                className="flex items-center gap-1 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-all"
              >
                <Download size={16} />
                导出数据
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-5">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-cyan-500/20 rounded-lg">
                <Eye className="text-cyan-400" size={20} />
              </div>
              <span className="text-slate-400 text-sm">页面浏览量</span>
            </div>
            <div className="text-2xl font-bold text-white">{overview?.pv || 0}</div>
          </div>
          <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-5">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-purple-500/20 rounded-lg">
                <Users className="text-purple-400" size={20} />
              </div>
              <span className="text-slate-400 text-sm">独立访客</span>
            </div>
            <div className="text-2xl font-bold text-white">{overview?.uv || 0}</div>
          </div>
          <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-5">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-green-500/20 rounded-lg">
                <TrendingUp className="text-green-400" size={20} />
              </div>
              <span className="text-slate-400 text-sm">访问次数</span>
            </div>
            <div className="text-2xl font-bold text-white">{overview?.visits || 0}</div>
          </div>
          <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-5">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-amber-500/20 rounded-lg">
                <Clock className="text-amber-400" size={20} />
              </div>
              <span className="text-slate-400 text-sm">平均停留</span>
            </div>
            <div className="text-2xl font-bold text-white">{formatDuration(overview?.avgDuration || 0)}</div>
          </div>
          <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-5">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-red-500/20 rounded-lg">
                <TrendingUp className="text-red-400" size={20} />
              </div>
              <span className="text-slate-400 text-sm">跳出率</span>
            </div>
            <div className="text-2xl font-bold text-white">{overview?.bounceRate || 0}%</div>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6 mb-6">
          <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-5">
            <h3 className="text-lg font-semibold text-white mb-4">流量趋势</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="hour" stroke="#64748b" fontSize={12} />
                  <YAxis stroke="#64748b" fontSize={12} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                    labelStyle={{ color: '#fff' }}
                  />
                  <Line type="monotone" dataKey="pv" stroke="#06b6d4" strokeWidth={2} dot={false} name="浏览量" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-5">
            <h3 className="text-lg font-semibold text-white mb-4">访问来源</h3>
            <div className="h-64">
              {sources.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={sources.slice(0, 6)}
                      dataKey="count"
                      nameKey="domain"
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      labelLine={false}
                    >
                      {sources.slice(0, 6).map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-slate-500">暂无数据</div>
              )}
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6 mb-6">
          <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-5">
            <div className="flex items-center gap-2 mb-4">
              <Monitor className="text-cyan-400" size={20} />
              <h3 className="text-lg font-semibold text-white">设备分布</h3>
            </div>
            <div className="space-y-3">
              {devices.length > 0 ? devices.map((d, i) => (
                <div key={i} className="flex items-center justify-between">
                  <span className="text-slate-300">{d.type}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-24 h-2 bg-slate-700 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-cyan-500 rounded-full" 
                        style={{ width: `${(d.count / Math.max(...devices.map(x => x.count))) * 100}%` }}
                      />
                    </div>
                    <span className="text-slate-400 text-sm">{d.count}</span>
                  </div>
                </div>
              )) : <div className="text-slate-500 text-center py-4">暂无数据</div>}
            </div>
          </div>

          <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-5">
            <div className="flex items-center gap-2 mb-4">
              <Globe className="text-purple-400" size={20} />
              <h3 className="text-lg font-semibold text-white">浏览器分布</h3>
            </div>
            <div className="space-y-3">
              {browsers.length > 0 ? browsers.slice(0, 5).map((b, i) => (
                <div key={i} className="flex items-center justify-between">
                  <span className="text-slate-300">{b.name}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-24 h-2 bg-slate-700 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-purple-500 rounded-full" 
                        style={{ width: `${(b.count / Math.max(...browsers.map(x => x.count))) * 100}%` }}
                      />
                    </div>
                    <span className="text-slate-400 text-sm">{b.count}</span>
                  </div>
                </div>
              )) : <div className="text-slate-500 text-center py-4">暂无数据</div>}
            </div>
          </div>

          <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 p-5">
            <div className="flex items-center gap-2 mb-4">
              <FileText className="text-green-400" size={20} />
              <h3 className="text-lg font-semibold text-white">受访页面 TOP 10</h3>
            </div>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {pages.length > 0 ? pages.map((p, i) => (
                <div key={i} className="flex items-center justify-between text-sm">
                  <span className="text-slate-300 truncate flex-1 mr-2" title={p.path}>
                    {i + 1}. {p.title || p.path}
                  </span>
                  <span className="text-slate-400">{p.pv}</span>
                </div>
              )) : <div className="text-slate-500 text-center py-4">暂无数据</div>}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}