import express, { type Request, type Response } from 'express'
import jwt from 'jsonwebtoken'
import prisma from '../prisma.js'
import { getCache, setCache, clearCacheByPattern } from '../lib/redis.js'

const router = express.Router()

function authenticateToken(req: Request, res: Response, next: express.NextFunction) {
  const authHeader = req.headers['authorization']
  const token = authHeader && authHeader.split(' ')[1]

  if (!token) {
    return res.status(401).json({ success: false, error: 'Token required' })
  }

  try {
    const secret = process.env.JWT_SECRET || 'your-secret-key'
    const decoded = jwt.verify(token, secret) as { userId: string }
    ;(req as any).userId = decoded.userId
    next()
  } catch {
    return res.status(403).json({ success: false, error: 'Invalid token' })
  }
}

function getDateRange(period: string) {
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  
  let startDate: Date
  let endDate = now

  switch (period) {
    case 'today':
      startDate = today
      break
    case 'yesterday':
      startDate = new Date(today.getTime() - 24 * 60 * 60 * 1000)
      endDate = today
      break
    case 'week':
      startDate = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)
      break
    case 'month':
      startDate = new Date(today.getFullYear(), today.getMonth(), 1)
      break
    default:
      startDate = today
  }

  return { startDate, endDate }
}

router.get('/overview/:siteId', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId
    const { siteId } = req.params
    const { period = 'today' } = req.query

    const website = await prisma.website.findFirst({
      where: { id: siteId, userId }
    })

    if (!website) {
      return res.status(404).json({ success: false, error: 'Website not found' })
    }

    // 尝试从缓存获取
    const cacheKey = `stats:overview:${siteId}:${period}`
    const cachedData = await getCache(cacheKey)
    if (cachedData) {
      return res.json({
        success: true,
        data: cachedData
      })
    }

    const { startDate, endDate } = getDateRange(period as string)

    const pvCount = await prisma.pageViewLog.count({
      where: {
        siteId,
        visitTime: { gte: startDate, lt: endDate }
      }
    })

    const uvCount = await prisma.pageViewLog.groupBy({
      by: ['visitorId'],
      where: {
        siteId,
        visitTime: { gte: startDate, lt: endDate },
        visitorId: { not: null }
      }
    })

    const visitCount = await prisma.siteVisitor.count({
      where: {
        siteId,
        lastVisit: { gte: startDate, lt: endDate }
      }
    })

    const avgDurationResult = await prisma.pageViewLog.aggregate({
      where: {
        siteId,
        visitTime: { gte: startDate, lt: endDate },
        duration: { not: null }
      },
      _avg: { duration: true }
    })

    const bounceCount = await prisma.pageViewLog.count({
      where: {
        siteId,
        visitTime: { gte: startDate, lt: endDate },
        isBounce: true
      }
    })

    const bounceRate = pvCount > 0 ? ((bounceCount / pvCount) * 100).toFixed(2) : '0'

    const result = {
      pv: pvCount,
      uv: uvCount.length,
      visits: visitCount,
      avgDuration: Math.round(avgDurationResult._avg.duration || 0),
      bounceRate: parseFloat(bounceRate),
      period
    }

    // 缓存结果
    await setCache(cacheKey, result, 300) // 5分钟缓存

    res.json({
      success: true,
      data: result
    })
  } catch (error) {
    console.error('Overview error:', error)
    res.status(500).json({ success: false, error: 'Internal error' })
  }
})

router.get('/trend/:siteId', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId
    const { siteId } = req.params
    const { period = 'today' } = req.query

    const website = await prisma.website.findFirst({
      where: { id: siteId, userId }
    })

    if (!website) {
      return res.status(404).json({ success: false, error: 'Website not found' })
    }

    // 尝试从缓存获取
    const cacheKey = `stats:trend:${siteId}:${period}`
    const cachedData = await getCache(cacheKey)
    if (cachedData) {
      return res.json({ success: true, data: cachedData })
    }

    const { startDate, endDate } = getDateRange(period as string)

    const pageViews = await prisma.pageViewLog.findMany({
      where: {
        siteId,
        visitTime: { gte: startDate, lt: endDate }
      },
      select: { visitTime: true, visitorId: true },
      orderBy: { visitTime: 'asc' }
    })

    const pvByHour: Record<string, number> = {}
    const uvSet = new Set()
    
    pageViews.forEach(pv => {
      const date = new Date(pv.visitTime)
      const key = `${date.getHours().toString().padStart(2, '0')}:00`
      pvByHour[key] = (pvByHour[key] || 0) + 1
      if (pv.visitorId) uvSet.add(pv.visitorId)
    })

    const trend = Object.entries(pvByHour).map(([hour, pv]) => ({
      hour,
      pv,
      uv: uvSet.size
    }))

    // 缓存结果
    await setCache(cacheKey, trend, 300) // 5分钟缓存

    res.json({ success: true, data: trend })
  } catch (error) {
    console.error('Trend error:', error)
    res.status(500).json({ success: false, error: 'Internal error' })
  }
})

router.get('/sources/:siteId', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId
    const { siteId } = req.params
    const { period = 'today' } = req.query

    const website = await prisma.website.findFirst({
      where: { id: siteId, userId }
    })

    if (!website) {
      return res.status(404).json({ success: false, error: 'Website not found' })
    }

    // 尝试从缓存获取
    const cacheKey = `stats:sources:${siteId}:${period}`
    const cachedData = await getCache(cacheKey)
    if (cachedData) {
      return res.json({ success: true, data: cachedData })
    }

    const { startDate, endDate } = getDateRange(period as string)

    const sources = await prisma.pageViewLog.groupBy({
      by: ['referrerDomain'],
      where: {
        siteId,
        visitTime: { gte: startDate, lt: endDate }
      },
      _count: true,
      orderBy: { _count: { id: 'desc' } }
    })

    const result = sources.map(s => ({
      domain: s.referrerDomain || '直接访问',
      count: s._count
    }))

    // 缓存结果
    await setCache(cacheKey, result, 300) // 5分钟缓存

    res.json({ success: true, data: result })
  } catch (error) {
    console.error('Sources error:', error)
    res.status(500).json({ success: false, error: 'Internal error' })
  }
})

router.get('/devices/:siteId', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId
    const { siteId } = req.params
    const { period = 'today' } = req.query

    const website = await prisma.website.findFirst({
      where: { id: siteId, userId }
    })

    if (!website) {
      return res.status(404).json({ success: false, error: 'Website not found' })
    }

    const { startDate, endDate } = getDateRange(period as string)

    const devices = await prisma.pageViewLog.groupBy({
      by: ['deviceType'],
      where: {
        siteId,
        visitTime: { gte: startDate, lt: endDate }
      },
      _count: true
    })

    const result = devices.map(d => ({
      type: d.deviceType || 'Unknown',
      count: d._count
    }))

    res.json({ success: true, data: result })
  } catch (error) {
    console.error('Devices error:', error)
    res.status(500).json({ success: false, error: 'Internal error' })
  }
})

router.get('/browsers/:siteId', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId
    const { siteId } = req.params
    const { period = 'today' } = req.query

    const website = await prisma.website.findFirst({
      where: { id: siteId, userId }
    })

    if (!website) {
      return res.status(404).json({ success: false, error: 'Website not found' })
    }

    const { startDate, endDate } = getDateRange(period as string)

    const browsers = await prisma.pageViewLog.groupBy({
      by: ['browser'],
      where: {
        siteId,
        visitTime: { gte: startDate, lt: endDate }
      },
      _count: true,
      orderBy: { _count: { id: 'desc' } }
    })

    const result = browsers.map(b => ({
      name: b.browser || 'Unknown',
      count: b._count
    }))

    res.json({ success: true, data: result })
  } catch (error) {
    console.error('Browsers error:', error)
    res.status(500).json({ success: false, error: 'Internal error' })
  }
})

router.get('/os/:siteId', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId
    const { siteId } = req.params
    const { period = 'today' } = req.query

    const website = await prisma.website.findFirst({
      where: { id: siteId, userId }
    })

    if (!website) {
      return res.status(404).json({ success: false, error: 'Website not found' })
    }

    const { startDate, endDate } = getDateRange(period as string)

    const osList = await prisma.pageViewLog.groupBy({
      by: ['os'],
      where: {
        siteId,
        visitTime: { gte: startDate, lt: endDate }
      },
      _count: true,
      orderBy: { _count: { id: 'desc' } }
    })

    const result = osList.map(o => ({
      name: o.os || 'Unknown',
      count: o._count
    }))

    res.json({ success: true, data: result })
  } catch (error) {
    console.error('OS error:', error)
    res.status(500).json({ success: false, error: 'Internal error' })
  }
})

router.get('/pages/:siteId', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId
    const { siteId } = req.params
    const { period = 'today', limit = 10 } = req.query

    const website = await prisma.website.findFirst({
      where: { id: siteId, userId }
    })

    if (!website) {
      return res.status(404).json({ success: false, error: 'Website not found' })
    }

    const { startDate, endDate } = getDateRange(period as string)

    const pages = await prisma.pageViewLog.groupBy({
      by: ['path', 'title'],
      where: {
        siteId,
        visitTime: { gte: startDate, lt: endDate }
      },
      _count: true,
      _avg: { duration: true },
      orderBy: { _count: { id: 'desc' } },
      take: parseInt(limit as string)
    })

    const result = pages.map(p => ({
      path: p.path,
      title: p.title || p.path,
      pv: p._count,
      avgDuration: Math.round(p._avg.duration || 0)
    }))

    res.json({ success: true, data: result })
  } catch (error) {
    console.error('Pages error:', error)
    res.status(500).json({ success: false, error: 'Internal error' })
  }
})

export default router