# 网站流量统计分析系统技术架构文档

## 系统架构概览

```
┌─────────────────────────────────────────────────────────────────┐
│                        前端层                                    │
│              React + TypeScript + Tailwind CSS                  │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                        API网关层                                 │
│                    Express.js + JWT认证                         │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                        业务逻辑层                                │
│              数据采集Service / 统计分析Service                    │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                        数据存储层                                │
│         SQLite (主存储) + Redis (缓存)                          │
└─────────────────────────────────────────────────────────────────┘
```

## 技术栈选型

### 前端技术栈
| 技术 | 版本 | 用途 |
|------|------|------|
| React | ^18.x | UI框架 |
| TypeScript | ^5.x | 类型安全 |
| Tailwind CSS | ^3.x | 样式系统 |
| Recharts | ^2.x | 图表库 |
| React Router | ^6.x | 路由管理 |
| Zustand | ^4.x | 状态管理 |
| Axios | ^1.x | HTTP客户端 |
| date-fns | ^3.x | 日期处理 |

### 后端技术栈
| 技术 | 版本 | 用途 |
|------|------|------|
| Node.js | >=18.x | 运行时 |
| Express | ^4.x | Web框架 |
| TypeScript | ^5.x | 类型安全 |
| Prisma | ^5.x | ORM工具 |
| SQLite | ^3.x | 主数据库 |
| Redis | ^7.x | 缓存数据库 |
| JWT | ^9.x | 认证授权 |
| bcrypt | ^5.x | 密码加密 |
| Jest | ^29.x | 测试框架 |

## 数据库设计

### 数据模型ER图

```
┌──────────────────┐       ┌──────────────────┐       ┌──────────────────┐
│      User        │       │     Website      │       │   SiteVisitor    │
├──────────────────┤       ├──────────────────┤       ├──────────────────┤
│ PK id            │       │ PK id            │       │ PK id            │
│    email         │       │ FK user_id       │       │ FK site_id       │
│    password      │       │    name          │       │    visitor_id    │
│    username      │       │    domain        │       │    first_visit   │
│    created_at    │       │    tracking_code   │     │    last_visit    │
│    updated_at    │       │    created_at    │       │    total_visits  │
└──────────────────┘       │    updated_at    │       └──────────────────┘
         │                 └──────────────────┘                │
         │                           │                         │
         └───────────────────────────┴─────────────────────────┘
                                     │
                                     ▼
                          ┌──────────────────┐
                          │   PageViewLog    │
                          ├──────────────────┤
                          │ PK id            │
                          │ FK site_id       │
                          │ FK visitor_id    │
                          │    url           │
                          │    title         │
                          │    referrer      │
                          │    user_agent    │
                          │    ip_address    │
                          │    device_type   │
                          │    os            │
                          │    browser       │
                          │    country       │
                          │    province      │
                          │    city          │
                          │    visit_time    │
                          │    duration      │
                          └──────────────────┘
```

### 数据库表结构详细说明

#### 1. 用户表 (User)
```sql
CREATE TABLE "User" (
    id              TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    email           TEXT UNIQUE NOT NULL,
    password        TEXT NOT NULL,
    username        TEXT UNIQUE NOT NULL,
    avatar          TEXT,
    created_at      DATETIME DEFAULT (datetime('now')),
    updated_at      DATETIME DEFAULT (datetime('now'))
);
```

#### 2. 网站表 (Website)
```sql
CREATE TABLE "Website" (
    id              TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    user_id         TEXT NOT NULL REFERENCES "User"(id) ON DELETE CASCADE,
    name            TEXT NOT NULL,
    domain          TEXT NOT NULL,
    tracking_code   TEXT UNIQUE NOT NULL,
    description     TEXT,
    status          TEXT DEFAULT 'active',
    created_at      DATETIME DEFAULT (datetime('now')),
    updated_at      DATETIME DEFAULT (datetime('now'))
);
```

#### 3. 访客表 (SiteVisitor)
```sql
CREATE TABLE "SiteVisitor" (
    id              TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    site_id         TEXT NOT NULL REFERENCES "Website"(id) ON DELETE CASCADE,
    visitor_id      TEXT NOT NULL,  -- 前端生成的唯一ID
    first_visit     DATETIME DEFAULT (datetime('now')),
    last_visit      DATETIME DEFAULT (datetime('now')),
    total_visits    INTEGER DEFAULT 1,
    total_pageviews INTEGER DEFAULT 1,
    UNIQUE(site_id, visitor_id)
);
```

#### 4. 页面访问日志表 (PageViewLog)
```sql
CREATE TABLE "PageViewLog" (
    id              TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    site_id         TEXT NOT NULL REFERENCES "Website"(id) ON DELETE CASCADE,
    visitor_id      TEXT REFERENCES "SiteVisitor"(id),
    session_id      TEXT,  -- 会话ID
    url             TEXT NOT NULL,
    path            TEXT NOT NULL,
    title           TEXT,
    referrer        TEXT,
    referrer_domain TEXT,
    user_agent      TEXT,
    ip_address      TEXT,
    device_type     TEXT,  -- desktop, mobile, tablet
    os              TEXT,   -- Windows, Mac, iOS, Android, Linux
    browser         TEXT,  -- Chrome, Safari, Firefox, Edge
    browser_version TEXT,
    country         TEXT,
    province        TEXT,
    city            TEXT,
    visit_time      DATETIME DEFAULT (datetime('now')),
    duration        INTEGER,  -- 停留时间（秒）
    is_bounce       INTEGER DEFAULT 0  -- 是否为跳出 (0: false, 1: true)
);
```

#### 5. 会话表 (Session)
```sql
CREATE TABLE "Session" (
    id              TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
    site_id         TEXT NOT NULL REFERENCES "Website"(id) ON DELETE CASCADE,
    visitor_id      TEXT NOT NULL REFERENCES "SiteVisitor"(id) ON DELETE CASCADE,
    session_id      TEXT NOT NULL,
    start_time      DATETIME DEFAULT (datetime('now')),
    end_time        DATETIME,
    pageviews       INTEGER DEFAULT 0,
    duration        INTEGER,  -- 秒
    is_bounce       INTEGER DEFAULT 1,  -- (0: false, 1: true)
    entry_page      TEXT,
    exit_page       TEXT,
    referrer        TEXT,
    source          TEXT,  -- direct, search, social, referral
    medium          TEXT,  -- organic, cpc, email, etc.
    campaign        TEXT,
    UNIQUE(site_id, session_id)
);
```

### 索引设计
```sql
-- 提高查询性能的索引
CREATE INDEX idx_website_user_id ON "Website"(user_id);
CREATE INDEX idx_website_tracking_code ON "Website"(tracking_code);
CREATE INDEX idx_sitevisitor_site_id ON "SiteVisitor"(site_id);
CREATE INDEX idx_sitevisitor_visitor_id ON "SiteVisitor"(visitor_id);
CREATE INDEX idx_pageview_site_id ON "PageViewLog"(site_id);
CREATE INDEX idx_pageview_visitor_id ON "PageViewLog"(visitor_id);
CREATE INDEX idx_pageview_visit_time ON "PageViewLog"(visit_time);
CREATE INDEX idx_pageview_site_time ON "PageViewLog"(site_id, visit_time);
CREATE INDEX idx_session_site_id ON "Session"(site_id);
CREATE INDEX idx_session_visitor_id ON "Session"(visitor_id);
CREATE INDEX idx_session_start_time ON "Session"(start_time);
```

## API 接口设计

### 认证接口
```
POST   /api/auth/register        # 用户注册
POST   /api/auth/login           # 用户登录
POST   /api/auth/logout          # 用户登出
GET    /api/auth/me             # 获取当前用户信息
POST   /api/auth/refresh         # 刷新Token
```

### 网站管理接口
```
GET    /api/websites            # 获取用户网站列表
POST   /api/websites            # 创建新网站
GET    /api/websites/:id        # 获取网站详情
PUT    /api/websites/:id        # 更新网站信息
DELETE /api/websites/:id        # 删除网站
GET    /api/websites/:id/code   # 获取追踪代码
```

### 统计数据接口
```
GET    /api/stats/overview              # 概览统计（今日/昨日/本周/本月）
GET    /api/stats/trend                 # 趋势数据（PV/UV随时间变化）
GET    /api/stats/sources               # 访问来源统计
GET    /api/stats/referrers             # 引荐页面统计
GET    /api/stats/search-engines        # 搜索引擎分布
GET    /api/stats/devices               # 设备类型统计
GET    /api/stats/os                    # 操作系统统计
GET    /api/stats/browsers              # 浏览器统计
GET    /api/stats/locations            # 地域分布统计
GET    /api/stats/pages                # 受访页面TOP列表
GET    /api/stats/visitors             # 访客列表
```

### 数据采集接口（公共接口，无需认证）
```
GET    /api/collect/track             # 接收追踪数据
POST   /api/collect/track             # 接收追踪数据（支持POST）
GET    /api/collect/script/:code      # 返回追踪JS代码
```

### 报表导出接口
```
GET    /api/export/overview           # 导出概览报表
GET    /api/export/sources            # 导出来源报表
GET    /api/export/pages              # 导出页面报表
```

## 前端页面结构

```
/                          # 登录页
/dashboard                 # 仪表盘首页
/websites                 # 网站管理列表
/websites/new             # 新建网站
/websites/:id/edit        # 编辑网站
/websites/:id/code       # 追踪代码
/stats/:id/overview      # 统计概览
/stats/:id/realtime      # 实时数据
/stats/:id/sources       # 来源分析
/stats/:id/pages         # 页面分析
/stats/:id/locations     # 地域分析
/stats/:id/devices       # 设备分析
/settings/profile        # 个人设置
/settings/account        # 账户设置
```

## 技术实现要点

### 1. 数据采集
- 使用轻量级JavaScript SDK嵌入用户网站
- 使用Image Beacon或Fetch API发送数据
- 支持防抖和批量发送优化性能
- 跨域支持（CORS）

### 2. 数据处理
- 实时数据：Redis缓存 + 定时写入数据库
- 离线数据：批量处理 + 数据聚合
- 使用数据库分区表优化查询性能
- 定时任务清理过期数据

### 3. 前端优化
- 组件懒加载
- 数据缓存（SWR）
- 虚拟滚动（大数据列表）
- 图表按需渲染

### 4. 安全防护
- API速率限制
- SQL注入防护（使用ORM）
- XSS防护
- CSRF防护
