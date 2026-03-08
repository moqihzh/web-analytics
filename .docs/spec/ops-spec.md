# 运维规范

## 1. 环境管理

### 1.1 环境分类

#### 开发环境
- 用途：本地开发
- 数据库：SQLite
- 日志级别：debug
- 特性：所有开发特性启用

#### 测试环境
- 用途：自动化测试和手动测试
- 数据库：SQLite（内存）
- 日志级别：info
- 特性：测试数据自动清理

#### 预发布环境
- 用途：生产前验证
- 数据库：PostgreSQL
- 日志级别：warn
- 特性：接近生产配置

#### 生产环境
- 用途：正式运行
- 数据库：PostgreSQL
- 日志级别：error
- 特性：性能优化和安全加固

### 1.2 环境变量管理

#### 环境变量文件
```env
# .env.example
NODE_ENV=development
PORT=3000

# 数据库
DATABASE_URL="file:./dev.db"

# Redis
REDIS_URL="redis://localhost:6379"

# JWT
JWT_SECRET="your-secret-key"
JWT_EXPIRES_IN="1d"

# API
API_RATE_LIMIT=100
API_TIMEOUT=30000

# 日志
LOG_LEVEL=info
LOG_FORMAT=json

# 监控
SENTRY_DSN=""
METRICS_ENABLED=true
```

#### 环境变量验证
```typescript
// src/config/env.ts
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'staging', 'production']),
  PORT: z.string().transform(Number).pipe(z.number().min(1).max(65535)),
  DATABASE_URL: z.string().url(),
  REDIS_URL: z.string().url(),
  JWT_SECRET: z.string().min(32),
  JWT_EXPIRES_IN: z.string(),
  API_RATE_LIMIT: z.string().transform(Number).pipe(z.number().min(1)),
  API_TIMEOUT: z.string().transform(Number).pipe(z.number().min(1)),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']),
  LOG_FORMAT: z.enum(['json', 'text']),
});

export const env = envSchema.parse(process.env);
```

## 2. 部署流程

### 2.1 部署策略

#### 蓝绿部署
- 准备两个相同的生产环境
- 新版本部署到绿色环境
- 验证后切换流量
- 保留蓝色环境用于回滚

```
蓝色环境 (v1.0.0) ← 当前生产
绿色环境 (v1.1.0) ← 新版本部署

部署流程：
1. 部署 v1.1.0 到绿色环境
2. 运行健康检查
3. 切换流量到绿色环境
4. 监控应用状态
5. 如有问题，快速回滚到蓝色环境
```

#### 金丝雀部署
- 新版本先部署到部分服务器
- 逐步增加流量
- 监控错误率和性能
- 完全切换或回滚

```
部署流程：
1. 部署 v1.1.0 到 10% 的服务器
2. 监控 10% 流量的错误率和性能
3. 逐步增加到 25%、50%、75%、100%
4. 如有问题，立即回滚
```

### 2.2 CI/CD 流程

#### GitHub Actions 配置
```yaml
name: CI/CD Pipeline

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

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
      - run: npm run check

  build:
    needs: runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: npm ci
      - run: npm run build
      - uses: actions/upload-artifact@v3
        with:
          name: dist
          path: dist

  deploy-staging:
    needs: [test, build]
    if: github.ref == 'refs/heads/develop'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/download-artifact@v3
        with:
          name: dist
      - name: Deploy to Staging
        run: |
          # 部署到预发布环境
          npm run deploy:staging

  deploy-production:
    needs: [test, build]
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/download-artifact@v3
        with:
          name: dist
      - name: Deploy to Production
        run: |
          # 部署到生产环境
          npm run deploy:production
```

### 2.3 部署检查清单

#### 部署前检查
- [ ] 所有测试通过
- [ ] 代码审查完成
- [ ] 版本号已更新
- [ ] CHANGELOG 已更新
- [ ] 环境变量已配置
- [ ] 数据库迁移已准备
- [ ] 回滚计划已制定

#### 部署后检查
- [ ] 应用健康检查通过
- [ ] 关键功能验证
- [ ] 错误率正常
- [ ] 性能指标正常
- [ ] 日志无异常
- [ ] 监控告警正常

## 3. 监控和告警

### 3.1 应用监控

#### 健康检查端点
```typescript
// api/routes/health.ts
import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { redis } from '../lib/redis';

export async function healthCheck(req: Request, res: Response) {
  const checks = {
    database: 'unknown',
    redis: 'unknown',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  };

  try {
    await prisma.$queryRaw`SELECT 1`;
    checks.database = 'healthy';
  } catch (error) {
    checks.database = 'unhealthy';
  }

  try {
    await redis.ping();
    checks.redis = 'healthy';
  } catch (error) {
    checks.redis = 'unhealthy';
  }

  const isHealthy = checks.database === 'healthy' && checks.redis === 'healthy';

  res.status(isHealthy ? 200 : 503).json(checks);
}
```

#### 性能监控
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

export const databaseQueryDuration = new Histogram({
  name: 'database_query_duration_seconds',
  help: 'Duration of database queries in seconds',
  labelNames: ['operation', 'table'],
  registers: [registry],
});

export function getMetrics() {
  return registry.metrics();
}
```

### 3.2 日志管理

#### 结构化日志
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

// 使用
logger.info({
  userId: '123',
  action: 'login',
  ip: '192.168.1.1',
}, 'User logged in');

logger.error({
  error: error.message,
  stack: error.stack,
  userId: '123',
}, 'Login failed');
```

#### 日志级别使用
```typescript
// DEBUG: 详细的调试信息
logger.debug({ userId: '123' }, 'Fetching user data');

// INFO: 一般信息
logger.info({ userId: '123', action: 'login' }, 'User logged in');

// WARN: 警告信息
logger.warn({ userId: '123', retryCount: 3 }, 'Login retry exceeded');

// ERROR: 错误信息
logger.error({ error: error.message }, 'Database connection failed');

// FATAL: 致命错误
logger.fatal({ error: error.message }, 'Application cannot start');
```

### 3.3 告警配置

#### 告警规则
```yaml
# prometheus/alerts.yml
groups:
  - name: application_alerts
    rules:
      - alert: HighErrorRate
        expr: rate(http_requests_total{status_code=~"5.."}[5m]) > 0.05
        for: 5m
        labels:
          severity: critical
        annotations:
          summary: "High error rate detected"
          description: "Error rate is {{ $value }} errors per second"

      - alert: HighResponseTime
        expr: histogram_quantile(0.95, http_request_duration_seconds) > 1
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "High response time detected"
          description: "95th percentile response time is {{ $value }} seconds"

      - alert: DatabaseConnectionFailed
        expr: up{job="database"} == 0
        for: 1m
        labels:
          severity: critical
        annotations:
          summary: "Database connection failed"
          description: "Database is not responding"

      - alert: RedisConnectionFailed
        expr: up{job="redis"} == 0
        for: 1m
        labels:
          severity: critical
        annotations:
          summary: "Redis connection failed"
          description: "Redis is not responding"
```

#### 告警通知
```yaml
# alertmanager/config.yml
global:
  resolve_timeout: 5m

route:
  receiver: 'default'
  group_by: ['alertname', 'severity']
  group_wait: 10s
  group_interval: 10s
  repeat_interval: 12h
  routes:
    - match:
        severity: critical
      receiver: 'critical-alerts'
    - match:
        severity: warning
      receiver: 'warning-alerts'

receivers:
  - name: 'critical-alerts'
    email_configs:
      - to: 'oncall@example.com'
    slack_configs:
      - api_url: 'https://hooks.slack.com/services/...'
        channel: '#alerts'

  - name: 'warning-alerts'
    email_configs:
      - to: 'team@example.com'
```

## 4. 备份和恢复

### 4.1 数据库备份

#### 自动备份脚本
```bash
#!/bin/bash
# scripts/backup-database.sh

BACKUP_DIR="/backups/database"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="$BACKUP_DIR/backup_$TIMESTAMP.sql"

mkdir -p $BACKUP_DIR

# 创建备份
pg_dump $DATABASE_URL > $BACKUP_FILE

# 压缩备份
gzip $BACKUP_FILE

# 删除 7 天前的备份
find $BACKUP_DIR -name "backup_*.sql.gz" -mtime +7 -delete

echo "Backup completed: $BACKUP_FILE.gz"
```

#### 定时备份
```cron
# crontab -e
# 每天凌晨 2 点执行备份
0 2 * * * /path/to/scripts/backup-database.sh

# 每小时执行增量备份
0 * * * * /path/to/scripts/backup-database-incremental.sh
```

### 4.2 数据恢复

#### 恢复脚本
```bash
#!/bin/bash
# scripts/restore-database.sh

BACKUP_FILE=$1

if [ -z "$BACKUP_FILE" ]; then
  echo "Usage: $0 <backup_file>"
  exit 1
fi

# 解压备份
gunzip -c $BACKUP_FILE | psql $DATABASE_URL

echo "Restore completed from: $BACKUP_FILE"
```

#### 恢复流程
1. 停止应用服务
2. 备份当前数据库
3. 恢复数据库
4. 验证数据完整性
5. 启动应用服务
6. 验证应用功能

## 5. 安全管理

### 5.1 安全配置

#### HTTPS 配置
```typescript
// api/server.ts
import https from 'https';
import fs from 'fs';

const httpsOptions = {
  key: fs.readFileSync(process.env.SSL_KEY_PATH),
  cert: fs.readFileSync(process.env.SSL_CERT_PATH),
  ca: fs.readFileSync(process.env.SSL_CA_PATH),
};

const httpsServer = https.createServer(httpsOptions, app);
httpsServer.listen(443);
```

#### 安全头配置
```typescript
// api/middleware/security.ts
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';

export function securityMiddleware(app: Express) {
  // 安全头
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", "data:", "https:"],
      },
    },
    hsts: {
      maxAge: 31536000,
      includeSubDomains: true,
      preload: true,
    },
  }));

  // 速率限制
  app.use(rateLimit({
    windowMs: 15 * 60 * 1000, // 15 分钟
    max: 100, // 限制 100 个请求
    message: '请求过于频繁，请稍后重试',
  }));

  // CORS 配置
  app.use(cors({
    origin: process.env.ALLOWED_ORIGINS?.split(',') || '*',
    credentials: true,
  }));
}
```

### 5.2 密钥管理

#### 环境变量加密
```bash
# 使用加密工具存储敏感信息
# 安装 sops
brew install sops

# 加密环境变量文件
sops --encrypt --kms "arn:aws:kms:..." .env > .env.enc

# 解密环境变量文件
sops --decrypt .env.enc > .env
```

#### 密钥轮换
```typescript
// scripts/rotate-keys.ts
import crypto from 'crypto';

function generateSecret(length: number = 32): string {
  return crypto.randomBytes(length).toString('hex');
}

async function rotateJwtSecret() {
  const newSecret = generateSecret(64);
  console.log('New JWT Secret:', newSecret);
  // 更新环境变量或密钥管理服务
}

rotateJwtSecret();
```

## 6. 性能优化

### 6.1 缓存策略

#### Redis 缓存配置
```typescript
// src/lib/cache.ts
import { Redis } from 'ioredis';

const redis = new Redis(process.env.REDIS_URL);

export class CacheService {
  async get<T>(key: string): Promise<T | null> {
    const value = await redis.get(key);
    return value ? JSON.parse(value) : as null;
  }

  async set<T>(key: string, value: T, ttl: number = 3600): Promise<void> {
    await redis.setex(key, ttl, JSON.stringify(value));
  }

  async del(key: string): Promise<void> {
    await redis.del(key);
  }

  async clear(): Promise<void> {
    await redis.flushdb();
  }
}
```

#### 缓存失效策略
```typescript
// 缓存键设计
const CACHE_KEYS = {
  USER: (userId: string) => `user:${userId}`,
  WEBSITE: (websiteId: string) => `website:${websiteId}`,
  STATS: (websiteId: string, date: string) => `stats:${websiteId}:${date}`,
};

// 缓存失效
async function invalidateUserCache(userId: string) {
  await cache.del(CACHE_KEYS.USER(userId));
}

async function invalidateWebsiteCache(websiteId: string) {
  await cache.del(CACHE_KEYS.WEBSITE(websiteId));
  // 失效相关统计数据
  const keys = await redis.keys(`stats:${websiteId}:*`);
  if (keys.length > 0) {
    await redis.del(...keys);
  }
}
```

### 6.2 数据库优化

#### 连接池配置
```typescript
// prisma/schema.prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
  // 连接池配置
  connection_limit = 10
  pool_timeout = 10
}
```

#### 查询优化
```typescript
// 使用索引
const users = await prisma.user.findMany({
  where: {
    email: 'john@example.com',
  },
  // 只选择需要的字段
  select: {
    id: true,
    name: true,
    email: true,
  },
  // 限制结果数量
  take: 10,
  // 分页
  skip: 0,
});

// 批量查询
const users = await prisma.user.findMany({
  where: {
    id: {
      in: ['1', '2', '3'],
    },
  },
});
```

## 7. 故障处理

### 7.1 错误监控

#### Sentry 集成
```typescript
// src/lib/sentry.ts
import * as Sentry from '@sentry/node';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 1.0,
});

export function captureException(error: Error, context?: any) {
  Sentry.captureException(error, {
    extra: context,
  });
}

export function captureMessage(message: string, level: Sentry.SeverityLevel = 'info') {
  Sentry.captureMessage(message, level);
}
```

#### 错误处理中间件
```typescript
// api/middleware/error.ts
import { Request, Response, NextFunction } from 'express';
import { captureException } from '../lib/sentry';

export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) {
  // 记录错误
  captureException(err, {
    url: req.url,
    method: req.method,
    userId: req.user?.id,
  });

  // 返回错误响应
  res.status(500).json({
    error: {
      code: 'INTERNAL_ERROR',
      message: '服务器内部错误',
    },
  });
}
```

### 7.2 故障恢复

#### 自动重启
```typescript
// 使用 PM2 管理进程
// ecosystem.config.js
module.exports = {
  apps: [{
    name: 'web-analytics',
    script: './dist/index.js',
    instances: 'max',
    exec_mode: 'cluster',
    autorestart: true,
    watch: false,
    max_memory_restart: '1G',
    env: {
      NODE_ENV: 'production',
    },
  }],
};
```

#### 健康检查和重启
```bash
#!/bin/bash
# scripts/health-check.sh

HEALTH_CHECK_URL="http://localhost:3000/health"
MAX_RETRIES=3
RETRY_DELAY=5

for i in $(seq 1 $MAX_RETRIES); do
  if curl -f -s $HEALTH_CHECK_URL > /dev/null; then
    echo "Health check passed"
    exit 0
  fi

  echo "Health check failed, retry $i/$MAX_RETRIES"
  sleep $RETRY_DELAY
done

echo "Health check failed after $MAX_RETRIES retries"
# 重启应用
pm2 restart web-analytics
```

## 8. 运维检查清单

### 8.1 日常检查
- [ ] 应用健康状态正常
- [ ] 错误率在正常范围
- [ ] 响应时间在正常范围
- [ ] 数据库连接正常
- [ ] Redis 连接正常
- [ ] 磁盘空间充足
- [ ] 内存使用正常
- [ ] CPU 使用正常

### 8.2 每周检查
- [ ] 备份任务执行成功
- [ ] 安全补丁已更新
- [ ] 依赖包已更新
- [ ] 日志文件已清理
- [ ] 监控告警配置正常

### 8.3 每月检查
- [ ] 性能指标分析
- [ ] 安全审计
- [ ] 容量规划
- [ ] 灾难恢复演练
- [ ] 文档更新