import { test, expect } from '@playwright/test'

test.describe('End-to-End Tests', () => {
  let testEmail: string
  let testPassword: string
  let testUsername: string

  beforeEach(() => {
    // 生成随机测试数据
    const random = Math.floor(Math.random() * 10000)
    testEmail = `test${random}@example.com`
    testPassword = 'password123'
    testUsername = `testuser${random}`
  })

  test('should complete the full user flow', async ({ page }) => {
    // 访问登录页面
    await page.goto('http://localhost:5173')
    
    // 点击注册链接
    await page.click('text=注册')
    
    // 填写注册表单
    await page.fill('input[placeholder="邮箱"]', testEmail)
    await page.fill('input[placeholder="用户名"]', testUsername)
    await page.fill('input[placeholder="密码"]', testPassword)
    await page.click('text=注册')
    
    // 验证注册成功并跳转到仪表盘
    await expect(page).toHaveURL('http://localhost:5173/')
    await expect(page).toHaveText('网站分析')
    
    // 点击添加网站
    await page.click('text=添加网站')
    
    // 填写网站信息
    await page.fill('input[placeholder="网站名称"]', 'Test Website')
    await page.fill('input[placeholder="网站域名"]', 'test.com')
    await page.fill('textarea[placeholder="网站描述"]', 'Test website description')
    await page.click('text=保存')
    
    // 验证网站创建成功
    await expect(page).toHaveText('Test Website')
    
    // 查看网站详情
    await page.click('text=查看详情')
    
    // 验证统计页面加载
    await expect(page).toHaveText('数据统计')
    
    // 切换时间范围
    await page.click('text=昨日')
    await page.click('text=本周')
    await page.click('text=本月')
    
    // 导出数据
    await page.click('text=导出数据')
    
    // 登出
    await page.click('text=退出')
    
    // 验证登出成功并跳转到登录页面
    await expect(page).toHaveURL('http://localhost:5173/login')
    await expect(page).toHaveText('登录')
  })

  test('should test login functionality', async ({ page }) => {
    // 访问登录页面
    await page.goto('http://localhost:5173/login')
    
    // 填写登录表单
    await page.fill('input[placeholder="邮箱"]', testEmail)
    await page.fill('input[placeholder="密码"]', testPassword)
    await page.click('text=登录')
    
    // 验证登录失败（用户不存在）
    await expect(page).toHaveText('Invalid credentials')
  })

  test('should test website management', async ({ page }) => {
    // 先注册用户
    await page.goto('http://localhost:5173')
    await page.click('text=注册')
    await page.fill('input[placeholder="邮箱"]', testEmail)
    await page.fill('input[placeholder="用户名"]', testUsername)
    await page.fill('input[placeholder="密码"]', testPassword)
    await page.click('text=注册')
    
    // 进入网站管理页面
    await page.click('text=管理网站')
    
    // 添加多个网站
    for (let i = 1; i <= 3; i++) {
      await page.click('text=添加网站')
      await page.fill('input[placeholder="网站名称"]', `Website ${i}`)
      await page.fill('input[placeholder="网站域名"]', `website${i}.com`)
      await page.click('text=保存')
    }
    
    // 验证网站列表
    await expect(page).toHaveText('Website 1')
    await expect(page).toHaveText('Website 2')
    await expect(page).toHaveText('Website 3')
  })

  test('should test tracking script functionality', async ({ page }) => {
    // 注册用户并创建网站
    await page.goto('http://localhost:5173')
    await page.click('text=注册')
    await page.fill('input[placeholder="邮箱"]', testEmail)
    await page.fill('input[placeholder="用户名"]', testUsername)
    await page.fill('input[placeholder="密码"]', testPassword)
    await page.click('text=注册')
    
    await page.click('text=添加网站')
    await page.fill('input[placeholder="网站名称"]', 'Test Website')
    await page.fill('input[placeholder="网站域名"]', 'test.com')
    await page.click('text=保存')
    
    // 获取跟踪代码
    await page.click('text=查看代码')
    await expect(page).toHaveText('跟踪代码')
  })

  test('should test error handling', async ({ page }) => {
    // 访问不存在的页面
    await page.goto('http://localhost:5173/non-existent-page')
    
    // 验证重定向到登录页面
    await expect(page).toHaveURL('http://localhost:5173/login')
  })
})
