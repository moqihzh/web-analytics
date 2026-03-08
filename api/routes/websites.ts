import express, { type Request, type Response } from 'express'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import prisma from '../prisma.js'

const router = express.Router()

function generateTrackingCode(): string {
  return Math.random().toString(36).substring(2, 10) + Date.now().toString(36)
}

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

router.get('/', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId
    const websites = await prisma.website.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    })
    res.json({ success: true, data: websites })
  } catch (error) {
    console.error('Get websites error:', error)
    res.status(500).json({ success: false, error: 'Internal error' })
  }
})

router.post('/', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId
    const { name, domain, description } = req.body

    if (!name || !domain) {
      return res.status(400).json({ success: false, error: 'Name and domain are required' })
    }

    const trackingCode = generateTrackingCode()

    const website = await prisma.website.create({
      data: {
        userId,
        name,
        domain,
        trackingCode,
        description: description || null,
        status: 'active'
      }
    })

    res.json({ success: true, data: website })
  } catch (error) {
    console.error('Create website error:', error)
    res.status(500).json({ success: false, error: 'Internal error' })
  }
})

router.get('/:id', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId
    const { id } = req.params

    const website = await prisma.website.findFirst({
      where: { id, userId }
    })

    if (!website) {
      return res.status(404).json({ success: false, error: 'Website not found' })
    }

    res.json({ success: true, data: website })
  } catch (error) {
    console.error('Get website error:', error)
    res.status(500).json({ success: false, error: 'Internal error' })
  }
})

router.put('/:id', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId
    const { id } = req.params
    const { name, domain, description, status } = req.body

    const existing = await prisma.website.findFirst({
      where: { id, userId }
    })

    if (!existing) {
      return res.status(404).json({ success: false, error: 'Website not found' })
    }

    const website = await prisma.website.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(domain && { domain }),
        ...(description !== undefined && { description }),
        ...(status && { status })
      }
    })

    res.json({ success: true, data: website })
  } catch (error) {
    console.error('Update website error:', error)
    res.status(500).json({ success: false, error: 'Internal error' })
  }
})

router.delete('/:id', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId
    const { id } = req.params

    const existing = await prisma.website.findFirst({
      where: { id, userId }
    })

    if (!existing) {
      return res.status(404).json({ success: false, error: 'Website not found' })
    }

    await prisma.website.delete({
      where: { id }
    })

    res.json({ success: true })
  } catch (error) {
    console.error('Delete website error:', error)
    res.status(500).json({ success: false, error: 'Internal error' })
  }
})

router.get('/:id/code', authenticateToken, async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId
    const { id } = req.params

    const website = await prisma.website.findFirst({
      where: { id, userId }
    })

    if (!website) {
      return res.status(404).json({ success: false, error: 'Website not found' })
    }

    const apiUrl = process.env.VITE_API_URL || 'http://localhost:3001/api'
    const trackingCode = `<script async defer src="${apiUrl}/collect/script/${website.trackingCode}.js"></script>`

    res.json({ 
      success: true, 
      data: {
        trackingCode: website.trackingCode,
        embedCode: trackingCode,
        website
      }
    })
  } catch (error) {
    console.error('Get tracking code error:', error)
    res.status(500).json({ success: false, error: 'Internal error' })
  }
})

export default router