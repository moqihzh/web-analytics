# 测试技能

## 1. 单元测试技能

### 1.1 Jest 测试框架

#### 基础测试
- **测试结构**
  - describe 套件
  - it/test 用例
  - before/after 钩子

- **断言方法**
  - 基础断言
  - 对象断言
  - 异步断言

#### 实践技能
```typescript
// 基础测试示例
describe('字符串工具函数', () => {
  describe('capitalize', () => {
    it('应该将首字母大写', () => {
      expect(capitalize('hello')).toBe('Hello');
    });

    it('应该处理空字符串', () => {
      expect(capitalize('')).toBe('');
    });

    it('应该处理单个字符', () => {
      expect(capitalize('a')).toBe('A');
    });
  });

  describe('truncate', () => {
    it('应该截断长字符串', () => {
      expect(truncate('Hello World', 5)).toBe('Hello...');
    });

    it('不应该截断短字符串', () => {
      expect(truncate('Hi', 10)).toBe('Hi');
    });
  });
});
```

### 1.2 异步测试

#### Promise 测试
```typescript
describe('异步函数测试', () => {
  it('应该返回用户数据', async () => {
    const user = await fetchUser('123');
    expect(user).toEqual({
      id: '123',
      name: 'John Doe',
    });
  });

  it('应该抛出错误当用户不存在时', async () => {
    await expect(fetchUser('999')).rejects.toThrow('用户不存在');
  });
});
```

#### 回调测试
```typescript
describe('回调函数测试', () => {
  it('应该调用回调函数', (done) => {
    fetchData((data) => {
      expect(data).toBeDefined();
      done();
    });
  });
});
```

### 1.3 Mock 和 Spy

#### 函数 Mock
```typescript
describe('Mock 函数', () => {
  it('应该调用回调函数', () => {
    const callback = jest.fn();
    processData([1, 2, 3], callback);

    expect(callback).toHaveBeenCalledTimes(3);
    expect(callback).toHaveBeenCalledWith(1);
    expect(callback).toHaveBeenCalledWith(2);
    expect(callback).toHaveBeenCalledWith(3);
  });

  it('应该返回 Mock 值', () => {
    const mockFn = jest.fn()
      .mockReturnValueOnce(10)
      .mockReturnValueOnce(20)
      .mockReturnValue(30);

    expect(mockFn()).toBe(10);
    expect(mockFn()).toBe(20);
    expect(mockFn()).toBe(30);
    expect(mockFn()).toBe(30);
  });
});
```

#### 模块 Mock
```typescript
// Mock 外部模块
jest.mock('axios', () => ({
  get: jest.fn(),
  post: jest.fn(),
}));

describe('API 调用测试', () => {
  it('应该调用 API 获取用户', async () => {
    const mockUser = { id: '123', name: 'John' };
    (axios.get as jest.Mock).mockResolvedValue({ data: mockUser });

    const user = await getUser('123');

    expect(axios.get).toHaveBeenCalledWith('/api/users/123');
    expect(user).toEqual(mockUser);
  });
});
```

### 1.4 测试覆盖率

#### 配置覆盖率
```javascript
// jest.config.js
export default {
  collectCoverage: true,
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/**/*.d.ts',
    '!src/**/*.test.{ts,tsx}',
    '!src/main.tsx',
  ],
  coverageThresholds: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80,
    },
  },
  coverageReporters: ['text', 'html', 'lcov'],
};
```

#### 生成覆盖率报告
```bash
# 运行测试并生成覆盖率报告
npm test -- --coverage

# 查看覆盖率报告
open coverage/lcov-report/index.html
```

## 2. 集成测试技能

### 2.1 Supertest 测试

#### Express 应用测试
```typescript
import request from 'supertest';
import { createApp } from '../api/app';

describe('API 集成测试', () => {
  let app: Express;

  beforeAll(() => {
    app = createApp();
  });

  describe('用户 API', () => {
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
      expect(response.body.data).toHaveProperty('id');
    });

    it('应该返回 400 当邮箱无效时', async () => {
      const response = await request(app)
        .post('/api/users')
        .send({
          name: 'John Doe',
          email: 'invalid-email',
          password: 'password',
        })
        .expect(400);

      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });
  });
});
```

### 2.2 数据库集成测试

#### Prisma 测试
```typescript
import { PrismaClient } from '@prisma/client';

describe('数据库集成测试', () => {
  let prisma: PrismaClient;

  beforeAll(async () => {
    prisma = new PrismaClient({
      datasources: {
        db: { url: process.env.TEST_DATABASE_URL },
      },
    });
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  beforeEach(async () => {
    await prisma.user.deleteMany();
  });

  describe('用户操作', () => {
    it('应该创建用户', async () => {
      const user = await prisma.user.create({
        data: {
          email: 'john@example.com',
          password: 'hashed-password',
          username: 'johndoe',
        },
      });

      expect(user).toHaveProperty('id');
      expect(user.email).toBe('john@example.com');
    });

    it('应该查询用户', async () => {
      const createdUser = await prisma.user.create({
        data: {
          email: 'john@example.com',
          password: 'hashed-password',
          username: 'johndoe',
        },
      });

      const user = await prisma.user.findUnique({
        where: { id: createdUser.id },
      });

      expect(user).toEqual(createdUser);
    });
  });
});
```

### 2.3 Redis 集成测试

#### Redis 测试
```typescript
import { Redis } from 'ioredis';

describe('Redis 集成测试', () => {
  let redis: Redis;

  beforeAll(() => {
    redis = new Redis(process.env.REDIS_URL);
  });

  afterAll(async () => {
    await redis.quit();
  });

  beforeEach(async () => {
    await redis.flushdb();
  });

  describe('缓存操作', () => {
    it('应该设置和获取值', async () => {
      await redis.set('key', 'value');
      const value = await redis.get('key');

      expect(value).toBe('value');
    });

    it('应该设置过期时间', async () => {
      await redis.setex('key', 1, 'value');
      await new Promise(resolve => setTimeout(resolve, 1100));

      const value = await redis.get('key');
      expect(value).toBeNull();
    });
  });
});
```

## 3. E2E 测试技能

### 3.1 Playwright 测试

#### 基础测试
```typescript
import { test, expect } from '@playwright/test';

test.describe('用户登录', () => {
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

### 3.2 Page Object 模式

#### Page Object 实现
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

  async isLoggedIn() {
    return this.page.url().includes('/dashboard');
  }
}

// 使用 Page Object
test('应该成功登录', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login('john@example.com', 'password');

  expect(await loginPage.isLoggedIn()).toBe(true);
});
```

### 3.3 多浏览器测试

#### 跨浏览器测试
```typescript
test.describe('跨浏览器测试', () => {
  test('应该在所有浏览器中正常工作', async ({ page, browserName }) => {
    await page.goto('http://localhost:3000');

    const title = await page.title();
    expect(title).toBe('网站流量分析系统');

    console.log(`测试在 ${browserName} 浏览器中通过`);
  });
 });
```

### 3.4 响应式测试

#### 移动端测试
```typescript
test.describe('移动端测试', () => {
  test.use({ viewport: { width: 375, height: 667 } });

  test('应该在移动设备上正常显示', async ({ page }) => {
    await page.goto('http://localhost:3000');

    const mobileMenu = page.locator('.mobile-menu');
    await expect(mobileMenu).toBeVisible();

    await mobileMenu.click();
    await expect(page.locator('.mobile-menu-items')).toBeVisible();
  });
});
```

## 4. 性能测试技能

### 4.1 负载测试

#### 使用 k6
```javascript
// load-test.js
import http from 'k6/http';
import { check, sleep } from 'k6';

export let options = {
  stages: [
    { duration: '30s', target: 20 },  // 20 用户
    { duration: '1m', target: 50 },   // 增加到 50 用户
    { duration: '20s', target: 0 },   // 降到 0 用户
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'], // 95% 请求在 500ms 内完成
    http_req_failed: ['rate<0.01'],   // 错误率低于 1%
  },
};

export default function () {
  let response = http.get('http://localhost:3000/api/users');

  check(response, {
    'status is 200': (r) => r.status === 200,
    'response time < 500ms': (r) => r.timings.duration < 500,
  });

  sleep(1);
}
```

### 4.2 压力测试

#### 使用 Artillery
```yaml
# load-test.yml
config:
  target: 'http://localhost:3000'
  phases:
    - duration: 60
      arrivalRate: 10
    - duration: 120
      arrivalRate: 50
    - duration: 60
      arrivalRate: 100
  processor: './load-test-processor.js'

scenarios:
  - name: '用户登录流程'
    flow:
      - post:
          url: '/api/auth/login'
          json:
            email: 'test@example.com'
            password: 'password'
          capture:
            - json: '$.data.token'
              as: 'token'
      - get:
          url: '/api/users/me'
          headers:
            Authorization: 'Bearer {{ token }}'
```

## 5. 测试工具技能

### 5.1 测试数据管理

#### 测试数据工厂
```typescript
// test/factories/UserFactory.ts
export class UserFactory {
  private static counter = 0;

  static create(overrides: Partial<User> = {}): User {
    this.counter++;
    return {
      id: `user-${this.counter}`,
      email: `user${this.counter}@example.com`,
      password: 'hashed-password',
      username: `user${this.counter}`,
      createdAt: new Date(),
      updatedAt: new Date(),
      ...overrides,
    };
  }

  static createMany(count: number, overrides: Partial<User> = {}): User[] {
    return Array.from({ length: count }, () => this.create(overrides));
  }
}

// 使用
const user = UserFactory.create({ email: 'custom@example.com' });
const users = UserFactory.createMany(5);
```

### 5.2 测试环境管理

#### 测试数据库设置
```typescript
// test/setup/database.ts
import { PrismaClient } from '@prisma/client';

export async function setupTestDatabase() {
  const prisma = new PrismaClient({
    datasources: {
      db: { url: process.env.TEST_DATABASE_URL },
    },
  });

  // 清理数据库
  await prisma.$transaction(async (tx) => {
    await tx.user.deleteMany();
    await tx.website.deleteMany();
    await tx.pageViewLog.deleteMany();
  });

  return prisma;
}

export async function teardownTestDatabase(prisma: PrismaClient) {
  await prisma.$disconnect();
}
```

### 5.3 测试辅助函数

#### 断言辅助函数
```typescript
// test/helpers/assertions.ts
export function assertSuccessResponse(response: any) {
  expect(response.statusCode).toBe(200);
  expect(response.body.data).toBeDefined();
}

export function assertErrorResponse(response: any, expectedCode: string) {
  expect(response.statusCode).toBeGreaterThanOrEqual(400);
  expect(response.body.error.code).toBe(expectedCode);
}

export function assertUserShape(user: any) {
  expect(user).toHaveProperty('id');
  expect(user).toHaveProperty('email');
  expect(user).toHaveProperty('username');
  expect(user).not.toHaveProperty('password');
}
`````

## 6. 测试最佳实践

### 6.1 测试组织

#### 测试文件结构
```
test/
├── unit/              # 单元测试
│   ├── utils/
│   │   └── date.test.ts
│   └── services/
│       └── user.test.ts
├── integration/       # 集成测试
│   ├── api/
│   │   └── users.test.ts
│   └── database/
│       └── prisma.test.ts
├── e2e/              # E2E 测试
│   ├── login.spec.ts
│   └── dashboard.spec.ts
├── helpers/           # 测试辅助
│   ├── assertions.ts
│   └── factories.ts
└── setup/             # 测试设置
    └── database.ts
```

### 6.2 测试命名

#### 描述性测试名称
```typescript
// ✅ 好的测试名称
describe('UserService', () => {
  describe('getUserById', () => {
    it('应该返回用户信息当用户存在时', async () => {});
    it('应该抛出错误当用户不存在时', async () => {});
    it('应该返回 null 当用户被删除时', async () => {});
  });
});

// ❌ 不好的测试名称
describe('UserService', () => {
  it('test 1', async () => {});
  it('test 2', async () => {});
  it('test 3', async () => {});
});
```

### 6.3 测试隔离

#### 独立测试
```typescript
describe('独立测试示例', () => {
  let userService: UserService;
  let mockUserRepository: jest.Mocked<UserRepository>;

  beforeEach(() => {
    // 每个测试前重新创建实例
    mockUserRepository = {
      findById: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };
    userService = new UserService(mockUserRepository);
  });

  afterEach(() => {
    // 清理 Mock
    jest.clearAllMocks();
  });

  it('测试 1', async () => {
    mockUserRepository.findById.mockResolvedValue({ id: '1', name: 'John' });
    const user = await userService.getUserById('1');
    expect(user.name).toBe('John');
  });

  it('测试 2', async () => {
    mockUserRepository.findById.mockResolvedValue({ id: '2', name: 'Jane' });
    const user = await userService.getUserById('2');
    expect(user.name).toBe('Jane');
  });
});
```

## 7. 测试调试技能

### 7.1 调试测试

#### 使用调试器
```typescript
describe('调试测试', () => {
  it('应该正确计算结果', () => {
    const result = complexCalculation(10, 20);

    // 使用 debugger 断点
    debugger;

    expect(result).toBe(30);
  });
});
```

#### 只运行特定测试
```bash
# 只运行特定的测试套件
npm test -- --testNamePattern="UserService"

# 只运行特定的测试用例
npm test -- --testNamePattern="应该返回用户信息"

# 只运行匹配模式的测试
npm test -- user.test.ts
```

### 7.2 测试日志

#### 添加测试日志
```typescript
describe('带日志的测试', () => {
  it('应该处理用户数据', () => {
    console.log('开始测试');

    const user = processUserData({ name: 'John', age: 25 });
    console.log('处理后的用户:', user);

    expect(user).toBeDefined();
  });
});
```

## 8. 测试检查清单

### 8.1 测试编写检查
- [ ] 测试名称具有描述性
- [ ] 测试相互独立
- [ ] 测试可重复执行
- [ ] Mock 正确设置
- [ ] 异步测试正确处理
- [ ] 错误情况被测试
- [ ] 边界情况被测试

### 8.2 测试质量检查
- [ ] 测试覆盖率达标
- [ ] 测试执行速度快
- [ ] 测试维护成本低
- [ ] 测试文档完整
- [ ] 测试失败原因明确