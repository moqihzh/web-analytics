# 工具技能

> 本文档定义了 Web Analytics 项目的工具使用技能和最佳实践。

---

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

#### 推荐扩展
- ESLint
- Prettier
- Tailwind CSS IntelliSense
- TypeScript
- Prisma
- Jest Runner
- Playwright
- GitLens
- GitHub Copilot

### 1.2 Git 工具

#### Git 配置
```bash
# 全局配置
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"

# 别名配置
git config --global alias.co checkout
git config --global alias.br branch
git config --global alias.ci commit
git config --global alias.st status
```

### 1.3 包管理工具

#### npm 使用
```bash
# 安装依赖
npm install
npm install --save-dev typescript

# 运行脚本
npm run dev
npm run build
npm test

# 查看信息
npm list
npm outdated
npm audit
```

---

## 2. 调试工具

### 2.1 浏览器开发者工具

#### Chrome DevTools
- **Elements 面板** - 检查和编辑 DOM
- **Console 面板** - 执行 JavaScript 代码
- **Network 面板** - 监控网络请求
- **Performance 面板** - 记录性能数据

### 2.2 Node.js 调试

#### VS Code 调试配置
```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "node",
      "request": "launch",
      "name": "启动服务器",
      "program": "${workspaceFolder}/dist/index.js"
    }
  ]
}
```

---

## 3. 代码质量工具

### 3.1 ESLint

#### 配置和使用
```javascript
// eslint.config.js
export default [
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    rules: {
      'no-console': 'warn',
      'no-unused-vars': 'error',
      'prefer-const': 'error',
    },
  },
];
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
  "tabWidth": 2
}
```

### 3.3 TypeScript

#### 配置和使用
```json
// tsconfig.json
{
  "compilerOptions": {
    "target": "ES2020",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true
  }
}
```

---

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
};
```

### 4.2 Playwright

#### 配置和使用
```typescript
// playwright.config.ts
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './test/e2e',
  fullyParallel: true,
});
```

---

## 5. 数据库工具

### 5.1 Prisma

#### 配置和使用
```bash
# 生成 Prisma Client
npx prisma generate

# 创建迁移
npx prisma migrate dev --name init

# 打开 Prisma Studio
npx prisma studio
```

---

## 6. 缓存工具

### 6.1 Redis

#### 配置和使用
```typescript
import { Redis } from 'ioredis';

const redis = new Redis(process.env.REDIS_URL);

async function cacheData(key: string, value: any, ttl: number = 3600) {
  await redis.setex(key, ttl, JSON.stringify(value));
}
```

---

## 7. 监控工具

### 7.1 日志工具

#### Pino 日志
```typescript
import pino from 'pino';

const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
});

logger.info({ userId: '123' }, 'User logged in');
```

---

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
```

---

## 9. 安全工具

### 9.1 依赖安全

#### npm audit
```bash
# 检查依赖漏洞
npm audit

# 自动修复
npm audit fix
```

---

## 10. 工具检查清单

### 10.1 开发环境检查
- [ ] VS Code 配置完成
- [ ] Git 配置完成
- [ ] 依赖安装完成
- [ ] 环境变量配置完成
- [ ] 代码格式化工具配置完成
- [ ] 代码检查工具配置完成

### 10.2 工具使用检查
- [ ] 熟悉调试工具使用
- [ ] 熟悉测试工具使用
- [ ] 熟悉数据库工具使用
- [ ] 熟悉部署工具使用
- [ ] 熟悉监控工具使用
