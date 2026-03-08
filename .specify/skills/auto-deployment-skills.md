# 自动化部署技能

> 本文档定义了 Web Analytics 项目的自动化部署技能和最佳实践。

---

## 1. CI/CD 流水线

### 1.1 GitHub Actions

#### 基础工作流
```yaml
name: CI/CD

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

  build:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - run: npm ci
      - run: npm run build
      - uses: actions/upload-artifact@v3
        with:
          name: dist
          path: dist

  deploy:
    needs: [test, build]
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    steps:
      - uses: actions/download-artifact@v3
        with:
          name: dist
      - name: Deploy to server
        run: |
          # 部署脚本
```

---

## 2. 部署脚本

### 2.1 自动化部署脚本

```bash
#!/bin/bash

# Web Analytics 自动化部署脚本

set -e

# 配置变量
SERVER_USER="${DEPLOY_USER:-your-username}"
SERVER_HOST="${DEPLOY_HOST:-your-server-ip}"
REMOTE_PATH="${REMOTE_PATH:-/var/www/web-analytics}"
ENVIRONMENT="${ENVIRONMENT:-production}"

# 颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${GREEN}开始部署...${NC}"

# 1. 构建项目
echo -e "${YELLOW}构建项目...${NC}"
npm run build

# 2. 同步文件到服务器
echo -e "${YELLOW}同步文件到服务器...${NC}"
rsync -avz --delete \
  --exclude 'node_modules' \
  --exclude '.git' \
  --exclude '.env' \
  ./dist/ ${SERVER_USER}@${SERVER_HOST}:${REMOTE_PATH}/

# 3. 重启服务
echo -e "${YELLOW}重启服务...${NC}"
ssh ${SERVER_USER}@${SERVER_HOST} << EOF
  cd ${REMOTE_PATH}
  pm2 restart web-analytics || pm2 start dist/index.js --name web-analytics
  pm2 save
EOF

echo -e "${GREEN}部署完成！${NC}"
```

---

## 3. Docker 自动化

### 3.1 Docker 镜像构建

```dockerfile
# Dockerfile
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build

FROM node:18-alpine AS runner
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/prisma ./prisma
RUN npx prisma generate
EXPOSE 3000
CMD ["node", "dist/index.js"]
```

### 3.2 Docker Compose 部署

```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - DATABASE_URL=${DATABASE_URL}
      - REDIS_URL=${REDIS_URL}
    depends_on:
      - postgres
      - redis
    restart: unless-stopped

  postgres:
    image: postgres:15-alpine
    environment:
      - POSTGRES_DB=webanalytics
      - POSTGRES_USER=${DB_USER}
      - POSTGRES_PASSWORD=${DB_PASSWORD}
    volumes:
      - postgres-data:/var/lib/postgresql/data
    restart: unless-stopped

  redis:
    image: redis:7-alpine
    volumes:
      - redis-data:/data
    restart: unless-stopped

volumes:
  postgres-data:
  redis-data:
```

---

## 4. 环境管理

### 4.1 环境变量管理

```bash
# .env.production
NODE_ENV=production
DATABASE_URL=postgresql://user:password@localhost:5432/webanalytics
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-secure-secret-key
API_PORT=3000
```

### 4.2 配置文件管理

```bash
# 同步配置文件
rsync -avz .env.production ${SERVER_USER}@${SERVER_HOST}:${REMOTE_PATH}/.env
```

---

## 5. 数据库迁移

### 5.1 Prisma 迁移

```bash
# 生成迁移
npx prisma migrate dev --name init

# 应用迁移到生产环境
npx prisma migrate deploy
```

### 5.2 自动化迁移脚本

```bash
#!/bin/bash

echo "运行数据库迁移..."

ssh ${SERVER_USER}@${SERVER_HOST} << EOF
  cd ${REMOTE_PATH}
  npx prisma migrate deploy
  npx prisma generate
EOF

echo "数据库迁移完成！"
```

---

## 6. 健康检查

### 6.1 健康检查脚本

```bash
#!/bin/bash

# 健康检查脚本

HEALTH_URL="http://localhost:3000/health"
MAX_RETRIES=30
RETRY_INTERVAL=2

echo "开始健康检查..."

for i in $(seq 1 $MAX_RETRIES); do
  if curl -f $HEALTH_URL > /dev/null 2>&1; then
    echo "健康检查通过！"
    exit 0
  fi
  echo "等待健康检查... ($i/$MAX_RETRIES)"
  sleep $RETRY_INTERVAL
done

echo "健康检查失败！"
exit 1
```

---

## 7. 回滚机制

### 7.1 版本回滚脚本

```bash
#!/bin/bash

VERSION=$1

if [ -z "$VERSION" ]; then
  echo "用法: $0 <version>"
  exit 1
fi

echo "回滚到版本 $VERSION"

# 部署指定版本
ssh ${SERVER_USER}@${SERVER_HOST} << EOF
  cd ${REMOTE_PATH}
  git checkout $VERSION
  npm ci --only=production
  npm run build
  pm2 restart web-analytics
EOF

echo "回滚完成！"
```

---

## 8. 监控和告警

### 8.1 部署通知

```bash
# Slack 通知
notify_slack() {
  local message=$1
  curl -X POST -H 'Content-type: application/json' \
    --data "{\"text\":\"$message\"}" \
    $SLACK_WEBHOOK_URL
}

# 使用
notify_slack "部署完成: $VERSION"
```

### 8.2 部署日志

```bash
# 记录部署日志
log_deploy() {
  local status=$1
  echo "$(date): 部署 $status" >> deploy.log
}
```

---

## 9. 部署检查清单

### 9.1 部署前检查
- [ ] 代码审查完成
- [ ] 所有测试通过
- [ ] 环境变量配置完成
- [ ] 数据库迁移准备完成
- [ ] 回滚计划制定完成

### 9.2 部署后检查
- [ ] 应用健康检查通过
- [ ] 关键功能验证通过
- [ ] 错误率正常
- [ ] 性能指标正常
- [ ] 监控告警正常
