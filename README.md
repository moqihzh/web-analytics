# 网站流量统计分析系统

一个功能强大的网站流量统计分析平台，为网站运营人员、管理员和数据分析师提供全面的访客行为分析和数据洞察。

## 功能特性

### 核心功能

- **网站管理**
  - 添加/删除要统计的网站
  - 自动生成追踪代码（JavaScript代码）
  - 查看追踪代码安装状态

- **数据统计仪表盘**
  - 实时 PV（页面浏览量）和 UV（独立访客）统计
  - 今日/昨日/本周/本月数据对比
  - 平均停留时间和跳出率分析
  - 访问趋势图（按小时/日/周/月）

- **访问来源分析**
  - 来源域名统计（直接访问、搜索引擎、外部链接、社交媒体）
  - 搜索引擎来源分布（百度、Google、必应等）
  - 搜索关键词分析

- **访客设备分析**
  - 设备类型统计（桌面、移动、平板）
  - 操作系统分布（Windows、Mac、iOS、Android、Linux）
  - 浏览器使用情况（Chrome、Safari、Firefox、Edge等）

- **地域分布分析**
  - 国家/地区分布
  - 城市级别访问统计

- **页面分析**
  - 受访页面 TOP 10
  - 页面停留时间分析
  - 页面跳出率统计

- **数据导出**
  - 支持 Excel/CSV 格式导出
  - 自定义时间范围导出

## 技术栈

### 前端
- **框架**: React 18 + TypeScript
- **构建工具**: Vite
- **样式**: Tailwind CSS
- **图表**: Recharts
- **状态管理**: Zustand
- **路由**: React Router DOM
- **HTTP 客户端**: Axios
- **图标**: Lucide React

### 后端
- **运行时**: Node.js
- **框架**: Express
- **ORM**: Prisma
- **数据库**: SQLite（开发环境）/ PostgreSQL（生产环境）
- **缓存**: Redis
- **认证**: JWT + bcrypt
- **限流**: express-rate-limit
- **定时任务**: node-cron
- **地理位置**: geoip-lite
- **用户代理解析**: ua-parser-js

### 开发工具
- **代码规范**: ESLint
- **测试**: Jest + Playwright
- **开发服务器**: Nodemon
- **并发运行**: Concurrently

## 快速开始

### 环境要求

- Node.js >= 14.0
- npm >= 6.0 或 yarn
- Redis（可选，用于缓存）

### 安装依赖

```bash
npm install
```

### 环境配置

创建 `.env` 文件并配置以下环境变量：

```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="your-secret-key"
REDIS_URL="redis://localhost:6379"
PORT=3000
```

### 数据库初始化

```bash
npx prisma generate
npx prisma migrate dev
```

### 启动开发服务器

```bash
npm run dev
```

这将同时启动前端开发服务器（http://localhost:5173）和后端 API 服务器（http://localhost:3000）。

### 单独启动服务

```bash
# 仅启动前端
npm run client:dev

# 仅启动后端
npm run server:dev
```

## 项目结构

```
web-analytics/
├── api/                    # 后端 API
│   ├── routes/            # API 路由
│   ├── lib/               # 工具库
│   └── server.ts          # 服务器配置
├── src/                   # 前端源码
│   ├── components/        # React 组件
│   ├── pages/            # 页面组件
│   ├── hooks/            # 自定义 Hooks
│   ├── stores/           # 状态管理
│   ├── lib/              # 工具函数
│   └── api/              # API 客户端
├── prisma/               # 数据库配置
│   ├── schema.prisma     # 数据模型
│   └── migrations/       # 数据库迁移
├── test/                 # 测试文件
│   ├── backend/          # 后端测试
│   ├── frontend/         # 前端测试
│   ├── integration/      # 集成测试
│   └── e2e/              # 端到端测试
└── public/               # 静态资源
```

## 测试

```bash
# 运行所有测试
npm test

# 仅运行前端测试
npm run test:frontend

# 仅运行后端测试
npm run test:backend

# 运行集成测试
npm run test:integration

# 运行端到端测试
npm run test:e2e
```

## 构建

```bash
npm run build
```

构建产物将生成在 `dist` 目录中。

## 代码规范

```bash
npm run lint
```

## 类型检查

```bash
npm run check
```

## 部署

详细的部署说明请参考 [部署文档](./DEPLOYMENT.md)。

## API 文档

### 认证接口

- `POST /api/auth/register` - 用户注册
- `POST /api/auth/login` - 用户登录
- `GET /api/auth/me` - 获取当前用户信息

### 网站管理接口

- `GET /api/websites` - 获取网站列表
- `POST /api/websites` - 创建网站
- `PUT /api/websites/:id` - 更新网站
- `DELETE /api/websites/:id` - 删除网站

### 数据统计接口

- `GET /api/stats/overview` - 获取概览数据
- `GET /api/stats/trends` - 获取趋势数据
- `GET /api/stats/sources` - 获取来源分析
- `GET /api/stats/devices` - 获取设备统计
- `GET /api/stats/locations` - 获取地域分布
- `GET /api/stats/pages` - 获取页面统计

### 数据收集接口

- `POST /api/collect` - 收集访问数据

### 数据导出接口

- `GET /api/export` - 导出数据

## 安全特性

- JWT 用户认证
- 密码 bcrypt 加密
- API 请求限流
- CORS 跨域保护
- SQL 注入防护（Prisma ORM）
- XSS 防护

## 性能优化

- Redis 缓存热点数据
- 数据库索引优化
- 静态资源 CDN 加速
- 代码分割和懒加载
- 图片优化

## 贡献指南

欢迎提交 Issue 和 Pull Request！

## 许可证

MIT License

## 联系方式

如有问题或建议，请通过以下方式联系：

- 提交 Issue
- 发送邮件

---

**致谢**: 感谢所有为本项目做出贡献的开发者！