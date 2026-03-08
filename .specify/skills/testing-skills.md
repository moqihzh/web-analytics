# 测试技能

> 本文档定义了 Web Analytics 项目的测试技能和最佳实践。

---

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
describe('字符串工具函数', () => {
  describe('capitalize', () => {
    it('应该将首字母大写', () => {
      expect(capitalize('hello')).toBe('Hello');
    });

    it('应该处理空字符串', () => {
      expect(capitalize('')).toBe('');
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

### 1.3 Mock 和 Spy

#### 函数 Mock
```typescript
describe('Mock 函数', () => {
  it('应该调用回调函数', () => {
    const callback = jest.fn();
    processData([1, 2, 3], callback);

    expect(callback).toHaveBeenCalledTimes(3);
    expect(callback).toHaveBeenCalledWith(1);
  });
});
```

---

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
    });
  });
});
```

### 2.2 数据库集成测试

#### Prisma 测试
```typescript
describe('数据库集成测试', () => {
  let prisma: PrismaClient;

  beforeAll(async () => {
    prisma = new PrismaClient();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  beforeEach(async () => {
    await prisma.user.deleteMany();
  });
});
```

---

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
  });
});
```

### 3.2 Page Object 模式

#### Page Object 实现
```typescript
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
}
```

---

## 4. 性能测试技能

### 4.1 负载测试

#### 使用 k6
```javascript
import http from 'k6/http';
import { check, sleep } from 'k6';

export let options = {
  stages: [
    { duration: '30s', target: 20 },
    { duration: '1m', target: 50 },
    { duration: '20s', target: 0 },
  ],
};

export default function () {
  let response = http.get('http://localhost:3000/api/users');
  check(response, {
    'status is 200': (r) => r.status === 200,
  });
  sleep(1);
}
```

---

## 5. 测试工具技能

### 5.1 测试数据管理

#### 测试数据工厂
```typescript
export class UserFactory {
  private static counter = 0;

  static create(overrides: Partial<User> = {}): User {
    this.counter++;
    return {
      id: `user-${this.counter}`,
      email: `user${this.counter}@example.com`,
      ...overrides,
    };
  }
}
```

---

## 6. 测试最佳实践

### 6.1 测试组织

#### 测试文件结构
```
test/
├── unit/              # 单元测试
├── integration/       # 集成测试
├── e2e/               # E2E 测试
├── helpers/           # 测试辅助
└── setup/             # 测试设置
```

### 6.2 测试命名

#### 描述性测试名称
```typescript
// ✅ 好的测试名称
describe('UserService', () => {
  describe('getUserById', () => {
    it('应该返回用户信息当用户存在时', async () => {});
    it('应该抛出错误当用户不存在时', async () => {});
  });
});
```

---

## 7. 测试检查清单

### 7.1 测试编写检查
- [ ] 测试名称具有描述性
- [ ] 测试相互独立
- [ ] 测试可重复执行
- [ ] Mock 正确设置
- [ ] 异步测试正确处理
- [ ] 错误情况被测试
- [ ] 边界情况被测试

### 7.2 测试质量检查
- [ ] 测试覆盖率达标
- [ ] 测试执行速度快
- [ ] 测试维护成本低
- [ ] 测试文档完整
- [ ] 测试失败原因明确
