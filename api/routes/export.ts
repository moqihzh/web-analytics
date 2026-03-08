import express, { type Request, type Response } from 'express'
import jwt from 'jsonwebtoken'
import prisma from '../prisma.js'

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

function generateCSV(data: any[], headers: string[]): string {
  const csvHeader = headers.join(',')
  const csvRows = data.map(row => {
    return headers.map(header => {
      const value = row[header]
      return typeof value === 'string' && value.includes(',') ? `"${value}"` : value
    }).join(',')
  })
  return [csvHeader, ...csvRows].join('\n')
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

    const { startDate, endDate } = getDateRange(period as string)

    const pageViews = await prisma.pageViewLog.findMany({
      where: {
        siteId,
        visitTime: { gte: startDate, lt: endDate }
      },
      select: {
        url: true,
        title: true,
        visitTime: true,
        duration: true,
        referrer: true,
        deviceType: true,
        os: true,
        browser: true
      }
    })

    const csvData = pageViews.map(pv => ({
      url: pv.url,
      title: pv.title || '',
      visitTime: pv.visitTime.toISOString(),
      duration: pv.duration || 0,
      referrer: pv.referrer || '',
      deviceType: pv.deviceType || 'Unknown',
      os: pv.os || 'Unknown',
      browser: pv.browser || 'Unknown'
    }))

    const headers = ['url', 'title', 'visitTime', 'duration', 'referrer', 'deviceType', 'os', 'browser']
    const csv = generateCSV(csvData, headers)

    res.setHeader('Content-Type', 'text/csv')
    res.setHeader('Content-Disposition', `attachment; filename="overview_${period}_${Date.now()}.csv"`)
    res.send(csv)
  } catch (error) {
    console.error('Export overview error:', error)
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

    const csvData = sources.map(s => ({
      domain: s.referrerDomain || '直接访问',
      count: s._count
    }))

    const headers = ['domain', 'count']
    const csv = generateCSV(csvData, headers)

    res.setHeader('Content-Type', 'text/csv')
    res.setHeader('Content-Disposition', `attachment; filename="sources_${period}_${Date.now()}.csv"`)
    res.send(csv)
  } catch (error) {
    console.error('Export sources error:', error)
    res.status(500).json({ success: false, error: 'Internal error' })
  }
})

router.get('/pages/:siteId', authenticateToken, async (req: Request, res: Response) => {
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

    const pages = await prisma.pageViewLog.groupBy({
      by: ['path', 'title'],
      where: {
        siteId,
        visitTime: { gte: startDate, lt: endDate }
      },
      _count: true,
      _avg: { duration: true },
      orderBy: { _count: { id: 'desc' } }
    })

    const csvData = pages.map(p => ({
      path: p.path,
      title: p.title || p.path,
      pv: p._count,
      avgDuration: Math.round(p._avg.duration || 0)
    }))

    const headers = ['path', 'title', 'pv', 'avgDuration']
    const csv = generateCSV(csvData, headers)

    res.setHeader('Content-Type', 'text/csv')
    res.setHeader('Content-Disposition', `attachment; filename="pages_${period}_${Date.now()}.csv"`)
    res.send(csv)
  } catch (error) {
    console.error('Export pages error:', error)
    res.status(500).json({ success: false, error: 'Internal error' })
  }
})

export default router
