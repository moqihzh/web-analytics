# 部署技能

## 1. Docker 部署

### 1.1 Docker 基础

#### Dockerfile 编写
- **多阶段构建**
  - 构建阶段
  - 运行阶段
  - 镜像优化

- **最佳实践**
  - 使用官方基础镜像
  - 最小化镜像大小
  - 安全配置

#### 实践技能
```dockerfile
# 多阶段构建示例
# 构建阶段
FROM node:18-alpine AS builder

WORKDIR /app

# 复制依赖文件
COPY package*.json ./
RUN npm ci --only=production

# 复制源代码
COPY . .

# 构建应用
RUN npm run build

# 运行阶段
FROM node:18-alpine AS runner

WORKDIR /app

# 安装生产依赖
COPY package*.json ./
RUN npm ci --only=production

# 复制构建产物
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/prisma ./prisma

# 生成 Prisma Client
RUN npx prisma generate

# 创建非 root 用户
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nodejs -u 1001

USER nodejs

EXPOSE 3000

CMD ["node", "dist/index.js"]
```

### 1.2 Docker Compose

#### 服务编排
- **多服务配置**
  - 应用服务
  - 数据库服务
  - 缓存服务
  - 监控服务

#### 实践技能
```yaml
# docker-compose.yml
version: '3.8'

services:
  # 应用服务
  app:
    build:
      context: .
      dockerfile: Dockerfile
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - DATABASE_URL=postgresql://user:password@postgres:5432/webanalytics
      - REDIS_URL=redis://redis:6379
    depends_on:
      - postgres
      - redis
    restart: unless-stopped
    networks:
      - app-network

  # PostgreSQL 数据库
  postgres:
    image: postgres:15-alpine
    environment:
      - POSTGRES_USER=user
      - POSTGRES_PASSWORD=password
      - POSTGRES_DB=webanalytics
    volumes:
      - postgres-data:/var/lib/postgresql/data
    restart: unless-stopped
    networks:
      - app-network

  # Redis 缓存
  redis:
    image: redis:7-alpine
    volumes:
      - redis-data:/data
    restart: unless-stopped
    networks:
      - app-network

  # Nginx 反向代理
  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf:ro
      - ./ssl:/etc/nginx/ssl:ro
    depends_on:
      - app
    restart: unless-stopped
    networks:
      - app-network

volumes:
  postgres-data:
  redis-data:

networks:
  app-network:
    driver: bridge
```

### 1.3 Docker 优化

#### 镜像优化
- **减小镜像大小**
  - 使用 alpine 镜像
  - 多阶段构建
  - 清理不必要的文件

- **构建缓存**
  - 利用层缓存
  - 优化 COPY 顺序
  - 使用 .dockerignore

#### 实践技能
```dockerfile
# .dockerignore
node_modules
npm-debug.log
.git
.env
dist
coverage
*.md

# 优化的 Dockerfile
FROM node:18-alpine AS builder

WORKDIR /app

# 先复制依赖文件，利用缓存
COPY package*.json ./
RUN npm ci --only=production

# 复制源代码
COPY . .

# 构建应用
RUN npm run build

# 清理开发依赖
RUN npm prune --production

# 运行阶段
FROM node:18-alpine AS runner

WORKDIR /app

# 只复制必要的文件
COPY package*.json ./
RUN npm ci --only=production

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/prisma ./prisma

RUN npx prisma generate

# 清理缓存
RUN npm cache clean --force

EXPOSE 3000

CMD ["node", "dist/index.js"]
```

## 2. 云服务部署

### 2.1 Vercel 部署

#### 前端部署
- **项目配置**
  - vercel.json 配置
  - 环境变量设置
  - 构建设置

#### 实践技能
```json
// vercel.json
{
  "version": 2,
  "name": "web-analytics",
  "builds": [
    {
      "src": "package.json",
      "use": "@vercel/node"
    }
  ],
  "routes": [
    {
      "src": "/api/(.*)",
      "dest": "/api/$1"
    },
    {
      "src": "/(.*)",
      "dest": "/$1"
    }
  ],
  "env": {
    "NODE_ENV": "production"
  },
  "build": {
    "env": {
      "DATABASE_URL": "@database-url",
      "REDIS_URL": "@redis-url",
      "JWT_SECRET": "@jwt-secret"
    }
  }
}
```

### 2.2 Railway 部署

#### 后端部署
- **服务配置**
  - Dockerfile 配置
  - 环境变量设置
  - 健康检查

#### 实践技能
```yaml
# railway.toml
[build]
builder = "NIXPACKS"

[deploy]
startCommand = "node dist/index.js"
healthcheckPath = "/health"
healthcheckTimeout = 300
restartPolicyType = "ON_FAILURE"
restartPolicyMaxRetries = 10

[env]
NODE_ENV = "production"
PORT = "3000"
```

### 2.3 AWS 部署

#### EC2 部署
- **实例配置**
  - 安全组设置
  - 用户数据脚本
  - 自动部署

#### 实践技能
```bash
#!/bin/bash
# 用户数据脚本

# 更新系统
yum update -y

# 安装 Docker
yum install -y docker
systemctl start docker
systemctl enable docker

# 拉取并运行应用
docker pull your-registry/web-analytics:latest
docker run -d \
  --name web-analytics \
  -p 80:3000 \
  -e NODE_ENV=production \
  -e DATABASE_URL=$DATABASE_URL \
  -e REDIS_URL=$REDIS_URL \
  -e JWT_SECRET=$JWT_SECRET \
  your-registry/web-analytics:latest
```

#### RDS 数据库
- **数据库配置**
  - 实例类型选择
  - 安全组配置
  - 备份策略

#### 实践技能
```bash
# AWS CLI 配置
aws configure set region us-east-1
aws configure set output json

# 创建 RDS 实例
aws rds create-db-instance \
  --db-instance-identifier web-analytics-db \
  --db-instance-class db.t3.micro \
  --engine postgres \
  --master-username admin \
  --master-user-password password123 \
  --allocated-storage 20 \
  --vpc-security-group-ids sg-12345678 \
  --backup-retention-period 7
```

## 3. CI/CD 部署

### 3.1 GitHub Actions

#### 工作流配置
- **构建和测试**
  - 自动化测试
  - 代码质量检查
  - 安全扫描

- **自动部署**
  - 环境部署
  - 回滚机制
  - 通知机制

#### 实践技能
```yaml
# .github/workflows/deploy.yml
name: Deploy

on:
  push:
    branches: [main]
  workflow_dispatch:

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Run tests
        run: npm test

      - name: Run lint
        run: npm run lint

      - name: Type check
        run: npm run check

  build:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Build
        run: npm run build

      - name: Upload build artifacts
        uses: actions/upload-artifact@v3
        with:
          name: dist
          path: dist

  deploy:
    needs: [test, build]
    runs-on: ubuntu-latest
    environment: production
    steps:
      - uses: actions/checkout@v3

      - name: Download build artifacts
        uses: actions/download-artifact@v3
        with:
          name: dist

      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.ORG_ID }}
          vercel-project-id: ${{ secrets.PROJECT_ID }}
          vercel-args: '--prod'

      - name: Notify deployment
        uses: 8398a7/action-slack@v3
        with:
          status: ${{ job.status }}
          text: '部署完成'
          webhook-url: ${{ secrets.SLACK_WEBHOOK }}
        if: always()
```

### 3.2 GitLab CI

#### Pipeline 配置
- **阶段定义**
  - 构建阶段
  - 测试阶段
  - 部署阶段

#### 实践技能
```yaml
# .gitlab-ci.yml
stages:
  - build
  - test
  - deploy

variables:
  NODE_ENV: production

build:
  stage: build
  image: node:18-alpine
  script:
    - npm ci
    - npm run build
  artifacts:
    paths:
      - dist/
    expire_in: 1 hour

test:
  stage: test
  image: node:18-alpine
  dependencies:
    - build
  script:
    - npm ci
    - npm test
    - npm run lint

deploy:
  stage: deploy
  image: alpine:latest
  dependencies:
    - build
  script:
    - apk add --no-cache openssh-client
    - mkdir -p ~/.ssh
    - echo "$SSH_PRIVATE_KEY" > ~/.ssh/id_rsa
    - chmod 600 ~/.ssh/id_rsa
    - ssh -o StrictHostKeyChecking=no $DEPLOY_USER@$DEPLOY_HOST "cd /app && git pull && npm run build && pm2 restart web-analytics"
  only:
    - main
```

## 4. 监控部署

### 4.1 应用监控

#### Prometheus 部署
- **监控配置**
  - 指标收集
  - 告警规则
  - 可视化配置

#### 实践技能
```yaml
# prometheus.yml
global:
  scrape_interval: 15s
  evaluation_interval: 15s

scrape_configs:
  - job_name: 'web-analytics'
    static_configs:
      - targets: ['localhost:3000']
    metrics_path: '/metrics'

  - job_name: 'node-exporter'
    static_configs:
      - targets: ['localhost:9100']

  - job_name: 'postgres-exporter'
    static_configs:
      - targets: ['localhost:9187']

  - job_name: 'redis-exporter'
    static_configs:
      - targets: ['localhost:9121']
```

### 4.2 日志部署

#### ELK Stack 部署
- **日志收集**
  - Filebeat 配置
  - Logstash 配置
  - Elasticsearch 配置
  - Kibana 配置

#### 实践技能
```yaml
# docker-compose.elk.yml
version: '3.8'

services:
  elasticsearch:
    image: docker.elastic.co/elasticsearch/elasticsearch:8.5.0
    environment:
      - discovery.type=single-node
      - "ES_JAVA_OPTS=-Xms512m -Xmx512m"
    volumes:
      - es-data:/usr/share/elasticsearch/data
    ports:
      - "9200:9200"

  logstash:
    image: docker.elastic.co/logstash/logstash:8.5.0
    volumes:
      - ./logstash.conf:/usr/share/logstash/pipeline/logstash.conf
    depends_on:
      - elasticsearch

  kibana:
    image: docker.elastic.co/kibana/kibana:8.5.0
    environment:
      - ELASTICSEARCH_HOSTS=http://elasticsearch:9200
    ports:
      - "5601:5601"
    depends_on:
      - elasticsearch

  filebeat:
    image: docker.elastic.co/beats/filebeat:8.5.0
    volumes:
      - ./filebeat.yml:/usr/share/filebeat/filebeat.yml:ro
      - /var/log:/var/log:ro
    depends_on:
      - logstash

volumes:
  es-data:
```

## 5. 安全部署

### 5.1 SSL/TLS 配置

#### Let's Encrypt 证书
- **证书申请**
  - Certbot 配置
  - 自动续期
  - 证书部署

#### 实践技能
```bash
#!/bin/bash
# 申请 Let's Encrypt 证书

certbot certonly --standalone \
  -d your-domain.com \
  -d www.your-domain.com \
  --email your-email@example.com \
  --agree-tos \
  --non-interactive

# 配置自动续期
certbot renew --dry-run-auto

# 添加 cron 任务
echo "0 0,12 * * * certbot renew --quiet" | crontab -
```

#### Nginx SSL 配置
```nginx
# nginx.conf
server {
    listen 80;
    server_name your-domain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name your-domain.com;

    ssl_certificate /etc/letsencrypt/live/your-domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/your-domain.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### 5.2 安全加固

#### 防火墙配置
```bash
#!/bin/bash
# 配置防火墙

# 安装 firewalld
yum install -y firewalld
systemctl start firewalld
systemctl enable firewalld

# 配置防火墙规则
firewall-cmd --permanent --add-service=http
firewall-cmd --permanent --add-service=https
firewall-cmd --permanent --add-port=3000/tcp
firewall-cmd --permanent --add-port=22/tcp

# 限制 SSH 访问
firewall-cmd --permanent --add-rich-rule='rule family="ipv4" source address="YOUR_IP/32" service name="ssh" accept'

# 重新加载防火墙
firewall-cmd --reload
```

#### 安全扫描
```bash
#!/bin/bash
# 安全扫描脚本

# 使用 npm audit 扫描依赖漏洞
npm audit --audit-level=moderate

# 使用 Snyk 扫描
npx snyk test

# 使用 OWASP ZAP 扫描
docker run -t owasp/zap2docker-stable zap-baseline.py \
  -t https://your-domain.com \
  -g gen-report \
  -r zap-report.html
```

## 6. 备份部署

### 6.1 数据库备份

#### 自动备份脚本
```bash
#!/bin/bash
# backup-database.sh

BACKUP_DIR="/backups"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="$BACKUP_DIR/backup_$TIMESTAMP.sql"

mkdir -p $BACKUP_DIR

# 创建备份
pg_dump $DATABASE_URL > $BACKUP_FILE

# 压缩备份
gzip $BACKUP_FILE

# 上传到 S3
aws s3 cp "$BACKUP_FILE.gz" s3://your-bucket/backups/

# 删除本地备份
rm "$BACKUP_FILE.gz"

# 删除 7 天前的备份
aws s3 ls s3://your-bucket/backups/ --recursive | \
  while read line; do
    createDate=`echo $line | awk {'print $1'}`
    createDate=`date -d"$createDate" +%s`
    olderThan=`date -d"7 days ago" +%s`
    if [[ $createDate -lt $olderThan ]]
    then
      fileName=`echo $line | awk {'print $4'}`
      aws s3 rm "s3://your-bucket/backups/$fileName"
    fi
  done
```

#### 定时备份
```cron
# crontab -e
# 每天凌晨 2 点执行备份
0 2 * * * /path/to/backup-database.sh

# 每小时执行增量备份
0 * * * * /path/to/backup-incremental.sh
```

## 7. 部署最佳实践

### 7.1 部署策略

#### 蓝绿部署
```bash
#!/bin/bash
# 蓝绿部署脚本

BLUE_PORT=3000
GREEN_PORT=3001
CURRENT_PORT=$(curl -s http://localhost:8080/current-port)

if [ "$CURRENT_PORT" = "$BLUE_PORT" ]; then
  NEW_PORT=$GREEN_PORT
  NEW_COLOR="green"
else
  NEW_PORT=$BLUE_PORT
  NEW_COLOR="blue"
fi

echo "部署到 $NEW_COLOR 环境 (端口 $NEW_PORT)"

# 部署新版本
docker-compose -f docker-compose.$NEW_COLOR.yml up -d

# 健康检查
for i in {1..30}; do
  if curl -f http://localhost:$NEW_PORT/health; then
    echo "健康检查通过"
    break
  fi
  echo "等待健康检查... ($i/30)"
  sleep 2
done

# 切换流量
curl -X POST http://localhost:8080/switch-port?port=$NEW_PORT

echo "部署完成，流量已切换到 $NEW_COLOR 环境"
```

#### 金丝雀部署
```bash
#!/bin/bash
# 金丝雀部署脚本

PERCENTAGES=(10 25 50 75 100)
CURRENT_PERCENTAGE=0

for percentage in "${PERCENTAGES[@]}"; do
  echo "将流量切换到 $percentage%"

  # 更新负载均衡器配置
  update_load_balancer $percentage

  # 监控错误率
  ERROR_RATE=$(get_error_rate)

  if [ "$ERROR_RATE" -gt 5 ]; then
    echo "错误率过高，回滚部署"
    rollback_deployment
    exit 1
  fi

  sleep 60
done

echo "金丝雀部署完成"
```

### 7.2 回滚策略

#### 快速回滚
```bash
#!/bin/bash
# rollback.sh

VERSION=$1

if [ -z "$VERSION" ]; then
  echo "用法: $0 <version>"
  exit 1
fi

echo "回滚到版本 $VERSION"

# 部署指定版本
docker pull your-registry/web-analytics:$VERSION
docker stop web-analytics
docker rm web-analytics
docker run -d \
  --name web-analytics \
  -p 3000:3000 \
  -e NODE_ENV=production \
  your-registry/web-analytics:$VERSION

# 健康检查
for i in {1..30}; do
  if curl -f http://localhost:3000/health; then
    echo "回滚成功"
    break
  fi
  echo "等待健康检查... ($i/30)"
  sleep 2
done

echo "回滚完成"
```

## 8. 部署检查清单

### 8.1 部署前检查
- [ ] 代码审查完成
- [ ] 所有测试通过
- [ ] 安全扫描通过
- [ ] 性能测试通过
- [ ] 环境变量配置完成
- [ ] 数据库迁移准备完成
- [ ] 回滚计划制定完成

### 8.2 部署后检查
- [ ] 应用健康检查通过
- [ ] 关键功能验证通过
- [ ] 错误率正常
- [ ] 性能指标正常
- [ ] 日志无异常
- [ ] 监控告警正常
- [ ] 备份任务正常运行