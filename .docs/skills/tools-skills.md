# 工具技能

## 1. 开发工具

### 1.1 VS Code

#### 基础配置
- **工作区设置**
  - 编辑器配置
  - 文件关联
  - 排除文件

- **用户设置**
  - 主题配置
  - 键盘快捷键
  - 扩展配置

#### 实践技能
```json
// .vscode/settings.json
{
  "editor.formatOnSave": true,
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  },
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.tabSize": 2,
  "editor.insertSpaces": true,
  "editor.rulers": [100],
  "files.eol": "\n",
  "files.trimTrailingWhitespace": true,
  "files.insertFinalNewline": true,
  "typescript.tsdk": "node_modules/typescript/lib",
  "typescript.preferences.importModuleSpecifier": "relative",
  "eslint.validate": [
    "javascript",
    "javascriptreact",
    "typescript",
    "typescriptreact"
  ],
  "[typescript]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  },
  "[typescriptreact]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  }
}
```

#### 推荐扩展
```json
// .vscode/extensions.json
{
  "recommendations": [
    "dbaeumer.vscode-eslint",
    "esbenp.prettier-vscode",
    "bradlc.vscode-tailwindcss",
    "ms-vscode.vscode-typescript-next",
    "prisma.prisma",
    "firsttris.vscode-jest-runner",
    "ms-playwright.playwright",
    "eamodio.gitlens",
    "github.copilot",
    "github.copilot-chat"
  ]
}
```

### 1.2 Git 工具

#### Git 配置
```bash
# 全局配置
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"
git config --global core.autocrlf true
git config --global core.eol lf
git config --global init.defaultBranch main

# 别名配置
git config --global alias.co checkout
git config --global alias.br branch
git config --global alias.ci commit
git config --global alias.st status
git config --global alias.unstage 'reset HEAD --'
git config --global alias.last 'log -1 HEAD'
git config --global alias.visual '!gitk'
```

#### Git 工作流
```bash
# 功能开发流程
git checkout develop
git pull origin develop
git checkout -b feature/new-feature
# 开发代码
git add .
git commit -m "feat: add new feature"
git push origin feature/new-feature
# 创建 Pull Request

# 修复流程
git checkout develop
git pull origin develop
git checkout -b bugfix/issue
# 修复代码
git add .
git commit -m "fix: resolve issue"
git push origin bugfix/issue
# 创建 Pull Request
```

### 1.3 包管理工具

#### npm 使用
```bash
# 安装依赖
npm install
npm install --save-dev typescript
npm install --save-exact react@18.0.0

# 运行脚本
npm run dev
npm run build
npm test

# 查看信息
npm list
npm outdated
npm audit
```

#### yarn 使用
```bash
# 安装依赖
yarn install
yarn add --dev typescript
yarn add react@18.0.0

# 运行脚本
yarn dev
yarn build
yarn test

# 查看信息
yarn list
yarn outdated
yarn audit
```

## 2. 调试工具

### 2.1 浏览器开发者工具

#### Chrome DevTools
- **Elements 面板**
  - 检查和编辑 DOM
  - 查看和修改 CSS
  - 调试布局问题

- **Console 面板**
  - 执行 JavaScript 代码
  - 查看日志和错误
  - 调试脚本

- **Network 面板**
  - 监控网络请求
  - 查看请求和响应
  - 分析性能

- **Performance 面板**
  - 记录性能数据
  - 分析渲染性能
  - 识别性能瓶颈

#### 实践技能
```javascript
// Console 调试技巧
console.log('普通日志');
console.warn('警告信息');
console.error('错误信息');
console.table([{ name: 'John', age: 25 }, { name: 'Jane', age: 30 }]);
console.time('timer');
// 执行操作
console.timeEnd('timer');

// 断点调试
debugger;

// 性能分析
console.profile('profile');
// 执行操作
console.profileEnd('profile');
```

### 2.2 Node.js 调试

#### VS Code 调试配置
```json
// .vscode/launch.json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "node",
      "request": "launch",
      "name": "启动服务器",
      "program": "${workspaceFolder}/dist/index.js",
      "preLaunchTask": "tsc: build - tsconfig.json",
      "outFiles": ["${workspaceFolder}/dist/**/*.js"],
      "env": {
        "NODE_ENV": "development"
      }
    },
    {
      "type": "node",
      "request": "launch",
      "name": "运行测试",
      "program": "${workspaceFolder}/node_modules/.bin/jest",
      "args": ["--runInBand", "--no-cache"],
      "console": "integratedTerminal",
      "internalConsoleOptions": "neverOpen"
    }
  ]
}
```

#### Chrome DevTools 调试
```bash
# 启用 Node.js 调试
node --inspect-brk dist/index.js

# 使用 Chrome DevTools 连接
# 打开 chrome://inspect
```

## 3. 代码质量工具

### 3.1 ESLint

#### 配置和使用
```javascript
// eslint.config.js
import js from '@eslint/js';
import tseslint from 'typescript-eslint';

export default [
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    ignores: ['dist', 'node_modules', '*.config.js'],
  },
  {
    rules: {
      'no-console': 'warn',
      'no-unused-vars': 'error',
      'prefer-const': 'error',
      'no-var': 'error',
      'eqeqeq': ['error', 'always'],
      'curly': 'error',
      'no-multiple-empty-lines': ['error', { max: 1 }],
      'no-trailing-spaces': 'error',
    },
  },
];
```

#### 运行 ESLint
```bash
# 检查代码
npm run lint

# 自动修复
npm run lint -- --fix

# 检查特定文件
npm run lint -- src/api/routes/auth.ts
```

### 3.2 Prettier

#### 配置和使用
```json
// .prettierrc
{
  "semi": true,
  "trailingComma": "es5",
  "singleQuote": false,
  "printWidth": 100,
  "tabWidth": 2,
  "useTabs": false,
  "arrowParens": "always",
  "endOfLine": "lf"
}
```

#### 运行 Prettier
```bash
# 格式化代码
npx prettier --write "src/**/*.{ts,tsx}"

# 检查格式
npx prettier --check "src/**/*.{ts,tsx}"
```

### 3.3 TypeScript

#### 配置和使用
```json
// tsconfig.json
{
  "compilerOptions": {
    "target": "ES2020",
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "allowJs": true,
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "skipLibCheck": true,
    "esModuleInterop": true,
    "allowSyntheticDefaultImports": true,
    "forceConsistentCasingInFileNames": true,
    "resolvePackageJsonExports": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "jsxImportSource": "react",
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    }
  },
  "include": ["src"],
  "exclude": ["node_modules", "dist"]
}
```

#### 运行 TypeScript
```bash
# 类型检查
npm run check

# 生成类型声明
npx tsc --declaration

# 监听模式
npx tsc --watch
```

## 4. 测试工具

### 4.1 Jest

#### 配置和使用
```javascript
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

#### 运行测试
```bash
# 运行所有测试
npm test

# 运行特定测试
npm test -- user.test.ts

# 监听模式
npm test -- --watch

# 生成覆盖率
npm test -- --coverage
```

### 4.2 Playwright

#### 配置和使用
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

#### 运行测试
```bash
# 运行 E2E 测试
npm run test:e2e

# 运行特定测试
npx playwright test login.spec.ts

# 调试模式
npx playwright test --debug

# 生成报告
npx playwright show-report
```

## 5. 数据库工具

### 5.1 Prisma

#### 配置和使用
```prisma
// prisma/schema.prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

model User {
  id        String   @id @default(uuid())
  email     String   @unique
  password  String
  username  String   @unique
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

#### 运行 Prisma
```bash
# 生成 Prisma Client
npx prisma generate

# 创建迁移
npx prisma migrate dev --name init

# 应用迁移
npx prisma migrate deploy

# 打开 Prisma Studio
npx prisma studio

# 格式化 Schema
npx prisma format
```

### 5.2 数据库客户端

#### Prisma Client 使用
```typescript
// src/lib/prisma.ts
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export default prisma;

// 使用示例
async function getUser(userId: string) {
  return prisma.user.findUnique({
    where: { id: userId },
  });
}

async function createUser(data: CreateUserInput) {
  return prisma.user.create({
    data,
  });
}
```

## 6. 缓存工具

### 6.1 Redis

#### 配置和使用
```typescript
// src/lib/redis.ts
import { Redis } from 'ioredis';

const redis = new Redis(process.env.REDIS_URL);

export default redis;

// 使用示例
async function cacheData(key: string, value: any, ttl: number = 3600) {
  await redis.setex(key, ttl, JSON.stringify(value));
}

async function getCachedData<T>(key: string): Promise<T | null> {
  const value = await redis.get(key);
  return value ? JSON.parse(value) : null;
}

async function invalidateCache(key: string) {
  await redis.del(key);
}
```

#### Redis 命令
```bash
# 连接 Redis
redis-cli

# 设置值
SET key value

# 获取值
GET key

# 设置过期时间
SETEX key 3600 value

# 删除键
DEL key

# 查看所有键
KEYS *

# 查看键信息
INFO key
```

## 7. 监控工具

### 7.1 日志工具

#### Pino 日志
```typescript
// src/lib/logger.ts
import pino from 'pino';

const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  transport: {
    target: 'pino-pretty',
    options: {
      colorize: true,
      translateTime: 'SYS:standard',
    },
  },
});

export default logger;

// 使用示例
logger.info({ userId: '123' }, 'User logged in');
logger.warn({ retryCount: 3 }, 'Login retry exceeded');
logger.error({ error: error.message }, 'Database connection failed');
```

### 7.2 性能监控

#### Prometheus 指标
```typescript
// src/lib/metrics.ts
import { Counter, Histogram, Registry } from 'prom-client';

const registry = new Registry();

export const httpRequestDuration = new Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status_code'],
  registers: [registry],
});

export const httpRequestsTotal = new Counter({
  name: 'http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status_code'],
  registers: [registry],
});

export function getMetrics() {
  return registry.metrics();
}
```

## 8. 部署工具

### 8.1 Docker

#### Docker 命令
```bash
# 构建镜像
docker build -t web-analytics .

# 运行容器
docker run -d -p 3000:3000 --name web-analytics web-analytics

# 查看日志
docker logs web-analytics

# 进入容器
docker exec -it web-analytics sh

# 停止容器
docker stop web-analytics

# 删除容器
docker rm web-analytics

# 删除镜像
docker rmi web-analytics
```

#### Docker Compose
```bash
# 启动服务
docker-compose up -d

# 停止服务
docker-compose down

# 查看日志
docker-compose logs -f

# 重新构建
docker-compose up -d --build
```

### 8.2 CI/CD 工具

#### GitHub Actions
```yaml
# .github/workflows/ci.yml
name: CI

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
      - run: npm test
      - run: npm run lint
```

## 9. 安全工具

### 9.1 依赖安全

#### npm audit
```bash
# 检查依赖漏洞
npm audit

# 自动修复
npm audit fix

# 强制修复
npm audit fix --force
```

#### Snyk
```bash
# 安装 Snyk
npm install -g snyk

# 测试依赖
snyk test

# 监控项目
snyk monitor
```

### 9.2 密钥管理

#### 环境变量加密
```bash
# 使用 sops 加密环境变量
brew install sops

# 加密文件
sops --encrypt --kms "arn:aws:kms:..." .env > .env.enc

# 解密文件
sops --decrypt .env.enc > .env
```

## 10. 工具最佳实践

### 10.1 工具链集成

#### Pre-commit 钩子
```json
// package.json
{
  "husky": {
    "hooks": {
      "pre-commit": "lint-staged",
      "pre-push": "npm test"
    }
  },
  "lint-staged": {
    "*.{ts,tsx}": [
      "eslint --fix",
      "prettier --write",
      "git add"
    ]
  }
}
```

### 10.2 工具配置管理

#### 统一配置
```json
// package.json
{
  "scripts": {
    "dev": "concurrently \"npm run client:dev\" \"npm run server:dev\"",
    "build": "tsc -b && vite build",
    "lint": "eslint .",
    "format": "prettier --write \"src/**/*.{ts,tsx}\"",
    "check": "tsc --noEmit",
    "test": "jest",
    "test:coverage": "jest --coverage",
    "test:e2e": "playwright test"
  }
}
```

## 11. 工具检查清单

### 11.1 开发环境检查
- [ ] VS Code 配置完成
- [ ] Git 配置完成
- [ ] 依赖安装完成
- [ ] 环境变量配置完成
- [ ] 代码格式化工具配置完成
- [ ] 代码检查工具配置完成

### 11.2 工具使用检查
- [ ] 熟悉调试工具使用
- [ ] 熟悉测试工具使用
- [ ] 熟悉数据库工具使用
- [ ] 熟悉部署工具使用
- [ ] 熟悉监控工具使用