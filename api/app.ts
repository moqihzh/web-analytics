/**
 * This is a API server
 */

import express, {
  type Request,
  type Response,
  type NextFunction,
} from 'express'
import cors from 'cors'
import path from 'path'
import dotenv from 'dotenv'
import { fileURLToPath } from 'url'
import rateLimit from 'express-rate-limit'
import authRoutes from './routes/auth.js'
import collectRoutes from './routes/collect.js'
import websiteRoutes from './routes/websites.js'
import statsRoutes from './routes/stats.js'
import exportRoutes from './routes/export.js'

// for esm mode
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// load env
dotenv.config()

const app: express.Application = express()

app.use(cors())
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

// 速率限制
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15分钟
  max: 10, // 每个IP限制10个请求
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many authentication attempts, please try again later' }
})

const collectLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15分钟
  max: 100, // 每个IP限制100个请求
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many tracking requests, please try again later' }
})

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15分钟
  max: 60, // 每个IP限制60个请求
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many API requests, please try again later' }
})

/**
 * API Routes
 */
app.use('/api/auth', authLimiter, authRoutes)
app.use('/api/collect', collectLimiter, collectRoutes)
app.use('/api/websites', apiLimiter, websiteRoutes)
app.use('/api/stats', apiLimiter, statsRoutes)
app.use('/api/export', apiLimiter, exportRoutes)

/**
 * health
 */
app.use(
  '/api/health',
  (req: Request, res: Response, next: NextFunction): void => {
    res.status(200).json({
      success: true,
      message: 'ok',
    })
  },
)

/**
 * error handler middleware
 */
app.use((error: Error, req: Request, res: Response, next: NextFunction) => {
  res.status(500).json({
    success: false,
    error: 'Server internal error',
  })
})

/**
 * 404 handler
 */
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: 'API not found',
  })
})

export default app
