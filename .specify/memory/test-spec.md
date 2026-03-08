# 测试规范

> 本文档定义了 Web Analytics 项目的测试标准和最佳实践。

---

## 1. 测试类型

### 1.1 测试金字塔

```
        ┌─────────┐
        │   E2E   │  端到端测试
        ├─────────┤
        │ 集成测试 │  Integration Tests
        ├─────────┤
        │ 单元测试 │  Unit Tests
        └─────────┘
```

### 1.2 测试覆盖要求

| 测试类型 | 覆盖率要求 | 描述 |
|----------|------------|------|
| 单元测试 | ≥ 80% | 函数和模块级别 |
| 集成测试 | ≥ 60% | API 和服务级别 |
| E2E 测试 | 关键流程 | 用户场景级别 |

---

## 2. 单元测试

### 2.1 测试框架

- **前端**：Jest + React Testing Library
- **后端**：Jest + Supertest

### 2.2 测试文件命名

```
源文件：utils.ts
测试文件：utils.test.ts

源文件：UserService.ts
测试文件：UserService.test.ts
```

### 2.3 测试结构

```typescript
describe('UserService', () => {
  describe('getUserById', () => {
    it('应该返回用户信息', async () => {
      // Arrange
      const userId = '123';
      const expectedUser = { id: '123', name: 'John' };

      // Act
      const result = await userService.getUserById(userId);

      // Assert
      expect(result).toEqual(expectedUser);
    });

    it('应该抛出错误当用户不存在', async () => {
      // Arrange
      const userId = 'non-existent';

      // Act & Assert
      await expect(userService.getUserById(userId))
        .rejects.toThrow(NotFoundError);
    });
  });
});
```

### 2.4 AAA 模式

```typescript
it('应该正确计算总价', () => {
  // Arrange - 准备测试数据
  const items = [
    { price: 100, quantity: 2 },
    { price: 50, quantity: 1 },
  ];

  // Act - 执行被测试的代码
  const total = calculateTotal(items);

  // Assert - 验证结果
  expect(total).toBe(250);
});
```

---

## 3. 集成测试

### 3.1 API 测试

```typescript
import request from 'supertest';
import app from '../app';

describe('User API', () => {
  describe('GET /api/v1/users', () => {
    it('应该返回用户列表', async () => {
      const response = await request(app)
        .get('/api/v1/users')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(response.body.data).toBeInstanceOf(Array);
      expect(response.body.pagination).toBeDefined();
    });

    it('应该返回 401 当未认证时', async () => {
      await request(app)
        .get('/api/v1/users')
        .expect(401);
    });
  });

  describe('POST /api/v1/users', () => {
    it('应该创建新用户', async () => {
      const response = await request(app)
        .post('/api/v1/users')
        .set('Authorization', `Bearer ${token}`)
        .send({
          name: 'John Doe',
          email: 'john@example.com',
          password: 'securepassword',
        })
        .expect(201);

      expect(response.body.data.id).toBeDefined();
      expect(response.body.data.name).toBe('John Doe');
    });

    it('应该返回 400 当参数无效时', async () => {
      await request(app)
        .post('/api/v1/users')
        .set('Authorization', `Bearer ${token}`)
        .send({
          name: '',
          email: 'invalid-email',
        })
        .expect(400);
    });
  });
});
```

### 3.2 数据库测试

```typescript
import { PrismaClient } from '@prisma/client';
import { UserService } from '../services/UserService';

const prisma = new PrismaClient();
const userService = new UserService(prisma);

describe('UserService Integration Tests', () => {
  beforeAll(async () => {
    // 连接测试数据库
    await prisma.$connect();
  });

  afterAll(async () => {
    // 断开连接
    await prisma.$disconnect();
  });

  beforeEach(async () => {
    // 清理测试数据
    await prisma.user.deleteMany();
  });

  it('应该创建并获取用户', async () => {
    // 创建用户
    const user = await userService.create({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'securepassword',
    });

    // 获取用户
    const found = await userService.findById(user.id);

    expect(found).toBeDefined();
    expect(found?.email).toBe('john@example.com');
  });
});
```

---

## 4. E2E 测试

### 4.1 测试框架

- **Playwright** 或 **Cypress**

### 4.2 测试示例

```typescript
import { test, expect } from '@playwright/test';

test.describe('用户登录流程', () => {
  test('应该成功登录', async ({ page }) => {
    // 访问登录页面
    await page.goto('/login');

    // 填写表单
    await page.fill('input[name="email"]', 'test@example.com');
    await page.fill('input[name="password"]', 'password123');

    // 提交表单
    await page.click('button[type="submit"]');

    // 验证跳转
    await expect(page).toHaveURL('/dashboard');

    // 验证用户信息显示
    await expect(page.locator('.user-name')).toContainText('Test User');
  });

  test('应该显示错误当凭证无效', async ({ page }) => {
    await page.goto('/login');

    await page.fill('input[name="email"]', 'wrong@example.com');
    await page.fill('input[name="password"]', 'wrongpassword');

    await page.click('button[type="submit"]');

    // 验证错误消息
    await expect(page.locator('.error-message')).toContainText('邮箱或密码错误');
  });
});
```

---

## 5. 测试最佳实践

### 5.1 测试原则

- **独立性**：测试之间不应有依赖
- **可重复性**：每次运行结果一致
- **自解释性**：测试名称清晰描述意图
- **快速性**：测试应该快速执行

### 5.2 测试命名

```typescript
// ✅ 好的命名
it('应该返回 404 当用户不存在', () => {});
it('应该拒绝无效的邮箱格式', () => {});

// ❌ 不好的命名
it('test1', () => {});
it('works', () => {});
```

### 5.3 Mock 使用

```typescript
// Mock 外部依赖
jest.mock('../services/EmailService');

it('应该发送欢迎邮件', async () => {
  const emailService = new EmailService();
  emailService.send = jest.fn().mockResolvedValue(true);

  await userService.register({
    email: 'test@example.com',
    name: 'Test User',
    password: 'password123',
  });

  expect(emailService.send).toHaveBeenCalledWith({
    to: 'test@example.com',
    subject: '欢迎加入',
    template: 'welcome',
  });
});
```

### 5.4 测试数据管理

```typescript
// 使用工厂函数创建测试数据
function createTestUser(overrides = {}) {
  return {
    id: '123',
    name: 'Test User',
    email: 'test@example.com',
    ...overrides,
  };
}

it('应该获取用户', async () => {
  const user = createTestUser({ name: 'Custom Name' });
  // 使用 user 进行测试
});
```

---

## 6. 测试覆盖率

### 6.1 配置

```javascript
// jest.config.js
module.exports = {
  collectCoverage: true,
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'lcov', 'html'],
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80,
    },
  },
};
```

### 6.2 运行覆盖率

```bash
# 运行测试并生成覆盖率报告
npm run test:coverage

# 查看覆盖率报告
open coverage/lcov-report/index.html
```

---

## 7. 测试命令

### 7.1 常用命令

```bash
# 运行所有测试
npm test

# 运行特定文件
npm test -- UserService.test.ts

# 监听模式
npm test -- --watch

# 运行覆盖率
npm run test:coverage

# 运行 E2E 测试
npm run test:e2e

# 更新快照
npm test -- -u
```

---

## 8. CI/CD 集成

### 8.1 GitHub Actions

```yaml
name: Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest

    services:
      postgres:
        image: postgres:14
        env:
          POSTGRES_PASSWORD: postgres
        options: >-
          --health-cmd pg_isready
          --health-interval 10s

    steps:
      - uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'

      - name: Install dependencies
        run: npm ci

      - name: Run tests
        run: npm run test:coverage

      - name: Upload coverage
        uses: codecov/codecov-action@v3
```

---

## 9. 测试检查清单

在提交代码前，请确认：

- [ ] 所有测试通过
- [ ] 新代码有对应的测试
- [ ] 测试覆盖率达标
- [ ] 测试命名清晰
- [ ] 没有跳过的测试（除非有充分理由）
- [ ] Mock 使用合理
- [ ] 测试数据清理完成
