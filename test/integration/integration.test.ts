import request from 'supertest'
import app from '../../api/app.js'
import prisma from '../../api/prisma.js'

describe('Integration Tests', () => {
  let testUser: any
  let testWebsite: any
  let authToken: string

  beforeAll(async () => {
    // 清理测试数据
    await prisma.pageViewLog.deleteMany({})
    await prisma.siteVisitor.deleteMany({})
    await prisma.website.deleteMany({})
    await prisma.user.deleteMany({})

    // 创建测试用户
    testUser = await prisma.user.create({
      data: {
        email: 'test@example.com',
        password: '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', // password123
        username: 'testuser'
      }
    })

    // 获取认证token
    const loginResponse = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'test@example.com',
        password: 'password123'
      })
    
    authToken = loginResponse.body.data.token
  })

  afterAll(async () => {
    // 清理测试数据
    await prisma.pageViewLog.deleteMany({})
    await prisma.siteVisitor.deleteMany({})
    await prisma.website.deleteMany({})
    await prisma.user.deleteMany({})
    await prisma.$disconnect()
  })

  describe('User Registration and Login Flow', () => {
    test('should register a new user and login successfully', async () => {
      // 注册新用户
      const registerResponse = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'newuser@example.com',
          password: 'password123',
          username: 'newuser'
        })

      expect(registerResponse.status).toBe(200)
      expect(registerResponse.body.success).toBe(true)
      expect(registerResponse.body.data.user).toBeDefined()
      expect(registerResponse.body.data.token).toBeDefined()

      // 登录新用户
      const loginResponse = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'newuser@example.com',
          password: 'password123'
        })

      expect(loginResponse.status).toBe(200)
      expect(loginResponse.body.success).toBe(true)
      expect(loginResponse.body.data.user).toBeDefined()
      expect(loginResponse.body.data.token).toBeDefined()
    })
  })

  describe('Website Management Flow', () => {
    test('should create a website and get its details', async () => {
      // 创建网站
      const createResponse = await request(app)
        .post('/api/websites')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Test Website',
          domain: 'test.com',
          description: 'Test website description'
        })

      expect(createResponse.status).toBe(200)
      expect(createResponse.body.success).toBe(true)
      expect(createResponse.body.data.name).toBe('Test Website')
      expect(createResponse.body.data.domain).toBe('test.com')
      expect(createResponse.body.data.trackingCode).toBeDefined()

      const websiteId = createResponse.body.data.id

      // 获取网站详情
      const detailsResponse = await request(app)
        .get(`/api/websites/${websiteId}`)
        .set('Authorization', `Bearer ${authToken}`)

      expect(detailsResponse.status).toBe(200)
      expect(detailsResponse.body.success).toBe(true)
      expect(detailsResponse.body.data.id).toBe(websiteId)
      expect(detailsResponse.body.data.name).toBe('Test Website')

      // 获取网站列表
      const listResponse = await request(app)
        .get('/api/websites')
        .set('Authorization', `Bearer ${authToken}`)

      expect(listResponse.status).toBe(200)
      expect(listResponse.body.success).toBe(true)
      expect(Array.isArray(listResponse.body.data)).toBe(true)
      expect(listResponse.body.data.length).toBeGreaterThan(0)
    })
  })

  describe('Data Collection and Stats Flow', () => {
    test('should track a page view and get statistics', async () => {
      // 创建网站
      const createResponse = await request(app)
        .post('/api/websites')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Test Website',
          domain: 'test.com'
        })

      const websiteId = createResponse.body.data.id
      const trackingCode = createResponse.body.data.trackingCode

      // 模拟页面访问
      const trackResponse = await request(app)
        .get('/api/collect/track')
        .query({
          code: trackingCode,
          p: 'https://test.com/page1',
          t: 'Test Page',
          r: 'https://google.com',
          sid: 'session123',
          vid: 'visitor123'
        })

      expect(trackResponse.status).toBe(200)
      expect(trackResponse.body.success).toBe(true)

      // 再次模拟页面访问
      await request(app)
        .get('/api/collect/track')
        .query({
          code: trackingCode,
          p: 'https://test.com/page2',
          t: 'Test Page 2',
          r: 'https://google.com',
          sid: 'session123',
          vid: 'visitor123'
        })

      // 获取统计数据
      const overviewResponse = await request(app)
        .get(`/api/stats/overview/${websiteId}`)
        .set('Authorization', `Bearer ${authToken}`)

      expect(overviewResponse.status).toBe(200)
      expect(overviewResponse.body.success).toBe(true)
      expect(overviewResponse.body.data.pv).toBeGreaterThan(0)
      expect(overviewResponse.body.data.uv).toBeGreaterThan(0)

      // 获取趋势数据
      const trendResponse = await request(app)
        .get(`/api/stats/trend/${websiteId}`)
        .set('Authorization', `Bearer ${authToken}`)

      expect(trendResponse.status).toBe(200)
      expect(trendResponse.body.success).toBe(true)
      expect(Array.isArray(trendResponse.body.data)).toBe(true)

      // 获取来源数据
      const sourcesResponse = await request(app)
        .get(`/api/stats/sources/${websiteId}`)
        .set('Authorization', `Bearer ${authToken}`)

      expect(sourcesResponse.status).toBe(200)
      expect(sourcesResponse.body.success).toBe(true)
      expect(Array.isArray(sourcesResponse.body.data)).toBe(true)
    })
  })

  describe('Export Functionality Flow', () => {
    test('should export statistics data', async () => {
      // 创建网站
      const createResponse = await request(app)
        .post('/api/websites')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Test Website',
          domain: 'test.com'
        })

      const websiteId = createResponse.body.data.id
      const trackingCode = createResponse.body.data.trackingCode

      // 模拟页面访问
      await request(app)
        .get('/api/collect/track')
        .query({
          code: trackingCode,
          p: 'https://test.com/page1',
          t: 'Test Page',
          r: 'https://google.com',
          sid: 'session123',
          vid: 'visitor123'
        })

      // 导出概览数据
      const overviewExportResponse = await request(app)
        .get(`/api/export/overview/${websiteId}`)
        .set('Authorization', `Bearer ${authToken}`)

      expect(overviewExportResponse.status).toBe(200)
      expect(overviewExportResponse.type).toBe('text/csv')

      // 导出来源数据
      const sourcesExportResponse = await request(app)
        .get(`/api/export/sources/${websiteId}`)
        .set('Authorization', `Bearer ${authToken}`)

      expect(sourcesExportResponse.status).toBe(200)
      expect(sourcesExportResponse.type).toBe('text/csv')

      // 导出页面数据
      const pagesExportResponse = await request(app)
        .get(`/api/export/pages/${websiteId}`)
        .set('Authorization', `Bearer ${authToken}`)

      expect(pagesExportResponse.status).toBe(200)
      expect(pagesExportResponse.type).toBe('text/csv')
    })
  })

  describe('Error Handling Flow', () => {
    test('should handle invalid authentication', async () => {
      const response = await request(app)
        .get('/api/websites')
        .set('Authorization', 'Bearer invalid-token')

      expect(response.status).toBe(403)
      expect(response.body.success).toBe(false)
      expect(response.body.error).toBe('Invalid token')
    })

    test('should handle missing required parameters', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({})

      expect(response.status).toBe(400)
      expect(response.body.success).toBe(false)
      expect(response.body.error).toBe('Email and password are required')
    })

    test('should handle non-existent website', async () => {
      const response = await request(app)
        .get('/api/websites/non-existent-id')
        .set('Authorization', `Bearer ${authToken}`)

      expect(response.status).toBe(404)
      expect(response.body.success).toBe(false)
      expect(response.body.error).toBe('Website not found')
    })
  })
})
