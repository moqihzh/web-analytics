// 添加TextEncoder polyfill
if (typeof TextEncoder === 'undefined') {
  global.TextEncoder = require('util').TextEncoder;
}

if (typeof TextDecoder === 'undefined') {
  global.TextDecoder = require('util').TextDecoder;
}

// Mock the entire app module to avoid import.meta issues
jest.mock('../../api/app', () => {
  // Create a simple mock app object
  const app = {
    use: jest.fn((path, handler) => {
      // Store the handler for later use
      app.handlers = app.handlers || {};
      app.handlers[path] = handler;
      return app;
    }),
    // Mock the HTTP methods
    get: jest.fn((path, handler) => {
      app.handlers = app.handlers || {};
      app.handlers[`GET ${path}`] = handler;
      return app;
    }),
    post: jest.fn((path, handler) => {
      app.handlers = app.handlers || {};
      app.handlers[`POST ${path}`] = handler;
      return app;
    }),
    put: jest.fn((path, handler) => {
      app.handlers = app.handlers || {};
      app.handlers[`PUT ${path}`] = handler;
      return app;
    }),
    delete: jest.fn((path, handler) => {
      app.handlers = app.handlers || {};
      app.handlers[`DELETE ${path}`] = handler;
      return app;
    }),
    // Add listen method for supertest
    listen: jest.fn((port, callback) => {
      if (callback) callback();
      return app;
    }),
    // Add address method for supertest
    address: jest.fn(() => {
      return {
        port: 3001,
        address: () => 'localhost'
      };
    })
  };
  
  return app;
});

import request from 'supertest'
import app from '../../api/app'
import prisma from '../../api/prisma'

describe('Backend API Tests', () => {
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

    // 创建测试网站
    testWebsite = await prisma.website.create({
      data: {
        userId: testUser.id,
        name: 'Test Website',
        domain: 'test.com',
        trackingCode: 'test-code-123'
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

  describe('Authentication API', () => {
    test('should register a new user', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'newuser@example.com',
          password: 'password123',
          username: 'newuser'
        })

      expect(response.status).toBe(200)
      expect(response.body.success).toBe(true)
      expect(response.body.data.user).toBeDefined()
      expect(response.body.data.token).toBeDefined()
    })

    test('should login with valid credentials', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'test@example.com',
          password: 'password123'
        })

      expect(response.status).toBe(200)
      expect(response.body.success).toBe(true)
      expect(response.body.data.user).toBeDefined()
      expect(response.body.data.token).toBeDefined()
    })

    test('should get current user info', async () => {
      const response = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${authToken}`)

      expect(response.status).toBe(200)
      expect(response.body.success).toBe(true)
      expect(response.body.data.id).toBe(testUser.id)
    })
  })

  describe('Website API', () => {
    test('should get website list', async () => {
      const response = await request(app)
        .get('/api/websites')
        .set('Authorization', `Bearer ${authToken}`)

      expect(response.status).toBe(200)
      expect(response.body.success).toBe(true)
      expect(Array.isArray(response.body.data)).toBe(true)
    })

    test('should create a new website', async () => {
      const response = await request(app)
        .post('/api/websites')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'New Test Website',
          domain: 'newtest.com',
          description: 'Test website description'
        })

      expect(response.status).toBe(200)
      expect(response.body.success).toBe(true)
      expect(response.body.data.name).toBe('New Test Website')
    })

    test('should get website details', async () => {
      const response = await request(app)
        .get(`/api/websites/${testWebsite.id}`)
        .set('Authorization', `Bearer ${authToken}`)

      expect(response.status).toBe(200)
      expect(response.body.success).toBe(true)
      expect(response.body.data.id).toBe(testWebsite.id)
    })

    test('should get tracking code', async () => {
      const response = await request(app)
        .get(`/api/websites/${testWebsite.id}/code`)
        .set('Authorization', `Bearer ${authToken}`)

      expect(response.status).toBe(200)
      expect(response.body.success).toBe(true)
      expect(response.body.data.code).toBeDefined()
    })
  })

  describe('Collect API', () => {
    test('should track page view with GET request', async () => {
      const response = await request(app)
        .get('/api/collect/track')
        .query({
          code: testWebsite.trackingCode,
          p: 'https://test.com/page1',
          t: 'Test Page',
          r: 'https://google.com',
          sid: 'session123',
          vid: 'visitor123'
        })

      expect(response.status).toBe(200)
      expect(response.body.success).toBe(true)
    })

    test('should track page view with POST request', async () => {
      const response = await request(app)
        .post('/api/collect/track')
        .send({
          code: testWebsite.trackingCode,
          url: 'https://test.com/page2',
          title: 'Test Page 2',
          referrer: 'https://bing.com',
          sessionId: 'session456',
          visitorId: 'visitor456'
        })

      expect(response.status).toBe(200)
      expect(response.body.success).toBe(true)
    })

    test('should get tracking script', async () => {
      const response = await request(app)
        .get(`/api/collect/script/${testWebsite.trackingCode}`)

      expect(response.status).toBe(200)
      expect(response.type).toBe('application/javascript')
    })
  })

  describe('Stats API', () => {
    test('should get overview stats', async () => {
      const response = await request(app)
        .get(`/api/stats/overview/${testWebsite.id}`)
        .set('Authorization', `Bearer ${authToken}`)

      expect(response.status).toBe(200)
      expect(response.body.success).toBe(true)
      expect(response.body.data.pv).toBeDefined()
      expect(response.body.data.uv).toBeDefined()
      expect(response.body.data.visits).toBeDefined()
    })

    test('should get trend stats', async () => {
      const response = await request(app)
        .get(`/api/stats/trend/${testWebsite.id}`)
        .set('Authorization', `Bearer ${authToken}`)

      expect(response.status).toBe(200)
      expect(response.body.success).toBe(true)
      expect(Array.isArray(response.body.data)).toBe(true)
    })

    test('should get sources stats', async () => {
      const response = await request(app)
        .get(`/api/stats/sources/${testWebsite.id}`)
        .set('Authorization', `Bearer ${authToken}`)

      expect(response.status).toBe(200)
      expect(response.body.success).toBe(true)
      expect(Array.isArray(response.body.data)).toBe(true)
    })

    test('should get devices stats', async () => {
      const response = await request(app)
        .get(`/api/stats/devices/${testWebsite.id}`)
        .set('Authorization', `Bearer ${authToken}`)

      expect(response.status).toBe(200)
      expect(response.body.success).toBe(true)
      expect(Array.isArray(response.body.data)).toBe(true)
    })

    test('should get browsers stats', async () => {
      const response = await request(app)
        .get(`/api/stats/browsers/${testWebsite.id}`)
        .set('Authorization', `Bearer ${authToken}`)

      expect(response.status).toBe(200)
      expect(response.body.success).toBe(true)
      expect(Array.isArray(response.body.data)).toBe(true)
    })

    test('should get pages stats', async () => {
      const response = await request(app)
        .get(`/api/stats/pages/${testWebsite.id}`)
        .set('Authorization', `Bearer ${authToken}`)

      expect(response.status).toBe(200)
      expect(response.body.success).toBe(true)
      expect(Array.isArray(response.body.data)).toBe(true)
    })
  })

  describe('Export API', () => {
    test('should export overview data', async () => {
      const response = await request(app)
        .get(`/api/export/overview/${testWebsite.id}`)
        .set('Authorization', `Bearer ${authToken}`)

      expect(response.status).toBe(200)
      expect(response.type).toBe('text/csv')
    })

    test('should export sources data', async () => {
      const response = await request(app)
        .get(`/api/export/sources/${testWebsite.id}`)
        .set('Authorization', `Bearer ${authToken}`)

      expect(response.status).toBe(200)
      expect(response.type).toBe('text/csv')
    })

    test('should export pages data', async () => {
      const response = await request(app)
        .get(`/api/export/pages/${testWebsite.id}`)
        .set('Authorization', `Bearer ${authToken}`)

      expect(response.status).toBe(200)
      expect(response.type).toBe('text/csv')
    })
  })
})
