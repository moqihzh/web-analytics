# 测试规范

## 1. 测试原则

### 1.1 测试金字塔

```
        /\
       /  \
      / E2E \        少量端到端测试
     /--------\
    /  集成测试  \     适量集成测试
   /--------------\
  /    单元测试      \   大量单元测试
 /------------------\
```

#### 测试比例
- 单元测试：70%
- 集成测试：20%
- E2E 测试：10%

### 1.2 测试原则

#### FIRST 原则
- **F**ast - 测试应该快速执行
- **I**ndependent - 测试应该相互独立
- **R**epeatable - 测试应该可重复执行
- **S**elf-Validating - 测试应该有明确的通过/失败结果
- **T**imely - 测试应该及时编写

#### 测试覆盖率
- 代码覆盖率目标：80%
- 关键业务逻辑覆盖率：100%
- 工具函数覆盖率：100%

## 2. 单元测试

### 2.1 单元测试规范

#### 测试文件命名
- 测试文件与源文件同名
- 测试文件放在 `__tests__` 或 `test` 目录
- 使用 `.test.ts` 或 `.spec.ts` 后缀

```
✅ 好的测试文件命名
src/utils/date.test.ts
src/services/user.test.ts
test/unit/auth.test.ts

❌ 不好的测试文件命名
src/utils/dateTests.ts
src/services/user.spec.ts
test/unit/auth-testing.ts
```

#### 测试结构
- 使用 `describe` 组织测试套件
- 使用 `it` 或 `test` 编写测试用例
- 使用 `beforeEach` 和 `afterEach` 进行设置和清理

```typescript
describe('UserService', () => {
  let userService: UserService;
  let mockUserRepository: jest.Mocked<UserRepository>;

  beforeEach(() => {
    mockUserRepository = {
      findById: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };
    userService = new UserService(mockUserRepository);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getUserById', () => {
    it('应该返回用户信息', async () => {
      const mockUser = { id: '1', name: 'John' };
      mockUserRepository.findById.mockResolvedValue(mockUser);

      const user = await userService.getUserById('1');

      expect(user).toEqual(mockUser);
      expect(mockUserRepository.findById).toHaveBeenCalledWith('1');
    });

    it('应该抛出错误当用户不存在时', async () => {
      mockUserRepository.findById.mockResolvedValue(null);

      await expect(userService.getUserById('1')).rejects.toThrow('用户不存在');
    });
  });
});
```

### 2.2 测试断言

#### 使用清晰的断言
- 使用描述性的断言消息
- 避免过度断言

```typescript
// ✅ 好的断言
expect(user.name).toBe('John');
expect(user.email).toContain('@');
expect(user.age).toBeGreaterThan(18);

// ❌ 不好的断言
expect(user).toEqual({
  id: '1',
  name: 'John',
  email: 'john@example.com',
  age: 25,
  // ... 过多的断言
});
```

#### 使用匹配器
- 使用 Jest 匹配器进行灵活断言
- 使用自定义匹配器进行复杂断言

```typescript
// ✅ 好的匹配器使用
expect(user).toMatchObject({
  name: 'John',
  email: expect.stringContaining('@'),
});

expect(users).toEqual(
  expect.arrayContaining([
    expect.objectContaining({ id: '1' }),
  ])
);

// ❌ 不好的匹配器使用
expect(user.name).toBe('John');
expect(user.email).toBe('john@example.com');
```

### 2.3 Mock 和 Stub

#### 使用 Mock 隔离依赖
- Mock 外部依赖
- Mock 数据库调用
- Mock API 调用

```typescript
describe('AuthService', () => {
  let authService: AuthService;
  let mockJwtService: jest.Mocked<JwtService>;
  let mockUserRepository: jest.Mocked<UserRepository>;

  beforeEach(() => {
    mockJwtService = {
      generateToken: jest.fn(),
      verifyToken: jest.fn(),
    };
    mockUserRepository = {
      findByEmail: jest.fn(),
      create: jest.fn(),
    };
    authService = new AuthService(mockJwtService, mockUserRepository);
  });

  it('应该生成 JWT token', async () => {
    const mockUser = { id: '1', email: 'john@example.com' };
    mockUserRepository.findByEmail.mockResolvedValue(mockUser);
    mockJwtService.generateToken.mockReturnValue('mock-token');

    const token = await authService.login('john@example.com', 'password');

    expect(token).toBe('mock-token');
    expect(mockJwtService.generateToken).toHaveBeenCalledWith({ userId: '1' });
  });
});
```

#### 使用测试数据
- 创建测试数据工厂
- 使用固定的测试数据
- 避免随机数据

```typescript
// 测试数据工厂
const createMockUser = (overrides: Partial<User> = {}): User => ({
  id: '1',
  name: 'John Doe',
  email: 'john@example.com',
  password: 'hashed-password',
  createdAt: new Date('2026-01-01'),
  ...overrides,
});

describe('UserService', () => {
  it('应该创建用户', async () => {
    const mockUser = createMockUser({ name: 'Jane Doe' });
    mockUserRepository.create.mockResolvedValue(mockUser);

    const user = await userService.createUser({
      name: 'Jane Doe',
      email: 'jane@example.com',
      password: 'password',
    });

    expect(user).toEqual(mockUser);
  });
});
```

## 3. 集成测试

### 3.1 集成测试规范

#### 测试数据库集成
- 使用测试数据库
- 在测试前清理数据库
- 使用事务回滚

```typescript
describe('User API Integration Tests', () => {
  let app: Express;
  let prisma: PrismaClient;

  beforeAll(async () => {
    prisma = new PrismaClient({
      datasources: {
        db: { url: process.env.TEST_DATABASE_URL },
      },
    });
    app = createApp(prisma);
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  beforeEach(async () => {
    await prisma.$transaction(async (tx) => {
      await tx.user.deleteMany();
    });
  });

  describe('POST /api/users', () => {
    it('应该创建用户', async () => {
      const response = await request(app)
        .post('/api/users')
        .send({
          name: 'John Doe',
          email: 'john@example.com',
          password: 'password',
        })
        .expect(201);

      expect(response.body.data).toMatchObject({
        name: 'John Doe',
        email: 'john@example.com',
      });
      expect(response.body.data).not.toHaveProperty('password');
    });
  });
});
```

#### 测试 API 集成
- 使用 Supertest 测试 Express 应用
- 测试完整的请求-响应周期
- 测试错误处理

```typescript
describe('API Integration Tests', () => {
  let app: Express;

  beforeAll(() => {
    app = createApp();
  });

  describe('Authentication', () => {
    it('应该返回 401 当未认证时', async () => {
      await request(app)
        .get('/api/users')
        .expect(401);
    });

    it('应该返回用户数据当认证成功时', async () => {
      const token = generateTestToken();

      const response = await request(app)
        .get('/api/users')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(response.body.data).toBeInstanceOf(Array);
    });
  });
});
```

### 3.2 测试环境配置

#### 环境变量
- 使用测试环境变量
- 隔离测试环境

```env
# .env.test
NODE_ENV=test
DATABASE_URL="file:./test.db"
JWT_SECRET="test-secret"
REDIS_URL="redis://localhost:6379/1"
```

#### 测试配置
```typescript
// jest.config.js
export default {
  testEnvironment: 'node',
  setupFilesAfterEnv: ['<rootDir>/test/setup.ts'],
  testMatch: ['**/test/integration/**/*.test.ts'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
};
```

## 4. E2E 测试

### 4.1 E2E 测试规范

#### 使用 Playwright
- 测试用户流程
- 测试跨页面交互
- 测试真实浏览器行为

```typescript
import { test, expect } from '@playwright/test';

test.describe('用户登录流程', () => {
  test('应该成功登录', async ({ page }) => {
    await page.goto('http://localhost:3000/login');

    await page.fill('input[name="email"]', 'john@example.com');
    await page.fill('input[name="password"]', 'password');
    await page.click('button[type="submit"]');

    await expect(page).toHaveURL('http://localhost:3000/dashboard');
    await expect(page.locator('h1')).toContainText('欢迎');
  });

  test('应该显示错误信息当凭证无效时', async ({ page }) => {
    await page.goto('http://localhost:3000/login');

    await page.fill('input[name="email"]', 'invalid@example.com');
    await page.fill('input[name="password"]', 'wrong-password');
    await page.click('button[type="submit"]');

    await expect(page.locator('.error-message')).toContainText('邮箱或密码错误');
  });
});
```

#### 测试关键用户流程
- 用户注册流程
- 用户登录流程
- 数据查看流程
- 数据导出流程

```typescript
test.describe('网站流量分析流程', () => {
  test('应该完整展示流量分析数据', async ({ page }) => {
    // 登录
    await page.goto('http://localhost:3000/login');
    await page.fill('input[name="email"]', 'john@example.com');
    await page.fill('input[name="password"]', 'password');
    await page.click('button[type="submit"]');

    // 选择网站
    await page.click('text=我的网站');
    await page.click('text=example.com');

    // 查看概览数据
    await expect(page.locator('.pv-count')).toBeVisible();
    await expect(page.locator('.uv-count')).toBeVisible();

    // 查看趋势图
    await page.click('text=趋势分析');
    await expect(page.locator('.trend-chart')).toBeVisible();

    // 查看来源分析
    await page.click('text=来源分析');
    await expect(page.locator('.source-chart')).toBeVisible();
  });
});
```

### 4.2 E2E 测试配置

#### Playwright 配置
```typescript
// playwright.config.ts
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './test/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { browserName: 'chromium' },
    },
    {
      name: 'firefox',
      use: { browserName: 'firefox' },
    },
    {
      name: 'webkit',
      use: { browserName: 'webkit' },
    },
  ],
});
```

## 5. 测试工具

### 5.1 Jest 配置

#### 基础配置
```typescript
// jest.config.js
export default {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/test'],
  testMatch: ['**/*.test.ts'],
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/**/*.d.ts',
    '!src/**/*.test.{ts,tsx}',
  ],
  coverageThresholds: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80,
    },
  },
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  setupFilesAfterEnv: ['<rootDir>/test/setup.ts'],
};
```

#### 测试设置
```typescript
// test/setup.ts
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

beforeAll(async () => {
  // 设置测试环境
  process.env.NODE_ENV = 'test';
});

afterAll(async () => {
  // 清理测试环境
  await prisma.$disconnect();
});

beforeEach(async () => {
  // 清理测试数据
  await prisma.user.deleteMany();
  await prisma.website.deleteMany();
});
```

### 5.2 测试辅助函数

#### 创建测试应用
```typescript
// test/helpers/app.ts
import express from 'express';
import { createApp } from '../../api/app';

export async function createTestApp() {
  const app = express();
  await createApp(app);
  return app;
}
```

#### 生成测试 Token
```typescript
// test/helpers/auth.ts
import jwt from 'jsonwebtoken';

export function generateTestToken(userId: string = 'test-user-id'): string {
  return jwt.sign(
    { userId },
    process.env.JWT_SECRET || 'test-secret',
    { expiresIn: '1h' }
  );
}
```

#### 创建测试数据
```typescript
// test/helpers/data.ts
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function createTestUser(overrides: any = {}) {
  return prisma.user.create({
    data: {
      email: 'test@example.com',
      password: 'hashed-password',
      username: 'testuser',
      ...overrides,
    },
  });
}

export async function createTestWebsite(userId: string, overrides: any = {}) {
  return prisma.website.create({
    data: {
      userId,
      name: 'Test Website',
      domain: 'test.com.example',
      trackingCode: 'test-tracking-code',
      ...overrides,
    },
  });
}
```

## 6. 测试最佳实践

### 6.1 编写可维护的测试

#### 使用 Page Object 模式
```typescript
// test/pages/LoginPage.ts
export class LoginPage {
  constructor(private page: Page) {}

  async goto() {
    await this.page.goto('http://localhost:3000/login');
  }

  async login(email: string, password: string) {
    await this.page.fill('input[name="email"]', email);
    await this.page.fill('input[name="password"]', password);
    await this.page.click('button[type="submit"]');
  }

  async getErrorMessage() {
    return this.page.locator('.error-message').textContent();
  }
}

// 使用
test('应该成功登录', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login('john@example.com', 'password');
  await expect(page).toHaveURL('http://localhost:3000/dashboard');
});
```

#### 使用测试数据构建器
```typescript
// test/builders/UserBuilder.ts
export class UserBuilder {
  private user: Partial<User> = {
    id: '1',
    name: 'John Doe',
    email: 'john@example.com',
    password: 'hashed-password',
    createdAt: new Date('2026-01-01'),
  };

  withId(id: string) {
    this.user.id = id;
    return this;
  }

  withName(name: string) {
    this.user.name = name;
    return this;
  }

  withEmail(email: string) {
    this.user.email = email;
    return this;
  }

  build(): User {
    return this.user as User;
  }
}

// 使用
const user = new UserBuilder()
  .withId('2')
  .withName('Jane Doe')
  .build();
```

### 6.2 测试性能

#### 并行执行测试
```typescript
// jest.config.js
export default {
  maxWorkers: '50%',
};
```

#### 跳过慢速测试
```typescript
describe('慢速测试', () => {
  it.skip('应该处理大量数据', async () => {
    // 慢速测试
  });
});
```

#### 使用测试超时
```typescript
it('应该在 5 秒内完成', async () => {
  jest.setTimeout(5000);
  // 测试代码
}, 5000);
```

## 7. 测试报告

### 7.1 生成测试报告

#### Jest 报告
```bash
# 生成覆盖率报告
npm test -- --coverage

# 生成 HTML 报告
npm test -- --coverage --coverageReporters=html
```

#### Playwright 报告
```bash
# 生成 HTML 报告
npm run test:e2e -- --reporter=html

# 查看报告
npx playwright show-report
```

### 7.2 CI/CD 集成

#### GitHub Actions 配置
```yaml
name: Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: npm ci
      - run: npm test -- --coverage
      - uses: codecov/codecov-action@v3
        with:
          files: ./coverage/lcov.info
```

## 8. 测试清单

在提交代码之前，请检查以下项目：

- [ ] 单元测试通过
- [ ] 集成测试通过
- [ ] E2E 测试通过
- [ ] 测试覆盖率达标
- [ ] 测试数据清理
- [ ] Mock 正确设置
- [ ] 测试环境隔离
- [ ] 测试文档更新