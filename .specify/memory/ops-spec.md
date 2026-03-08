# 运维规范

> 本文档定义了 Web Analytics 项目的运维标准和最佳实践。

---

## 1. 部署流程

### 1.1 环境划分

| 环境 | 用途 | 分支 | 域名 |
|------|------|------|------|
| Development | 开发测试 | develop | dev.web-analytics.com |
| Staging | 预发布测试 | release/* | staging.web-analytics.com |
| Production | 生产环境 | main | web-analytics.com |

### 1.2 部署流程

```
1. 代码合并到目标分支
2. 触发 CI/CD 流水线
3. 运行测试
4. 构建应用
5. 部署到目标环境
6. 运行健康检查
7. 通知团队
```

---

## 2. 服务器配置

### 2.1 服务器要求

| 组件 | 最低配置 | 推荐配置 |
|------|----------|----------|
| CPU | 2 核 | 4 核 |
| 内存 | 4 GB | 8 GB |
| 存储 | 50 GB SSD | 100 GB SSD |
| 带宽 | 5 Mbps | 10 Mbps |

### 2.2 软件环境

```bash
# Node.js
Node.js >= 18.x
npm >= 9.x

# 数据库
PostgreSQL >= 14.x
Redis >= 7.x

# 进程管理
PM2 >= 5.x

# 反向代理
Nginx >= 1.24.x
```

---

## 3. 环境变量管理

### 3.1 环境变量列表

| 变量名 | 描述 | 示例 |
|--------|------|------|
| NODE_ENV | 运行环境 | production |
| DATABASE_URL | 数据库连接 | postgresql://... |
| REDIS_URL | Redis 连接 | redis://... |
| JWT_SECRET | JWT 密钥 | random-string |
| API_PORT | API 端口 | 3000 |

### 3.2 环境变量配置

```bash
# .env.production
NODE_ENV=production
DATABASE_URL=postgresql://user:password@localhost:5432/webanalytics
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-secure-secret-key
API_PORT=3000
```

---

## 4. 日志管理

### 4.1 日志级别

| 级别 | 描述 | 使用场景 |
|------|------|----------|
| ERROR | 错误 | 系统错误、异常 |
| WARN | 警告 | 潜在问题 |
| INFO | 信息 | 重要操作 |
| DEBUG | 调试 | 开发调试 |

### 4.2 日志格式

```json
{
  "timestamp": "2026-03-08T00:00:00Z",
  "level": "info",
  "message": "User logged in",
  "context": {
    "userId": "123",
    "ip": "192.168.1.1"
  }
}
```

### 4.3 日志轮转

```bash
# /etc/logrotate.d/web-analytics
/var/log/web-analytics/*.log {
    daily
    rotate 7
    compress
    delaycompress
    missingok
    notifempty
    create 0640 www-data www-data
}
```

---

## 5. 监控告警

### 5.1 监控指标

| 指标 | 阈值 | 告警级别 |
|------|------|----------|
| CPU 使用率 | > 80% | 警告 |
| CPU 使用率 | > 95% | 严重 |
| 内存使用率 | > 85% | 警告 |
| 内存使用率 | > 95% | 严重 |
| 磁盘使用率 | > 85% | 警告 |
| 磁盘使用率 | > 95% | 严重 |
| API 响应时间 | > 1s | 警告 |
| API 错误率 | > 5% | 严重 |

### 5.2 健康检查

```bash
# 健康检查脚本
#!/bin/bash

# 检查 API 服务
curl -f http://localhost:3000/health || exit 1

# 检查数据库连接
pg_isready -h localhost -p 5432 || exit 1

# 检查 Redis 连接
redis-cli ping || exit 1

echo "All services are healthy"
```

---

## 6. 备份策略

### 6.1 备份计划

| 数据类型 | 备份频率 | 保留时间 |
|----------|----------|----------|
| 数据库 | 每日 | 30 天 |
| 配置文件 | 每周 | 90 天 |
| 用户上传 | 每日 | 90 天 |

### 6.2 备份脚本

```bash
#!/bin/bash

BACKUP_DIR="/backups"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
DB_NAME="webanalytics"

mkdir -p $BACKUP_DIR

pg_dump $DB_NAME > $BACKUP_DIR/db_$TIMESTAMP.sql
gzip $BACKUP_DIR/db_$TIMESTAMP.sql

find $BACKUP_DIR -name "db_*.sql.gz" -mtime +30 -delete

echo "Backup completed: $BACKUP_DIR/db_$TIMESTAMP.sql.gz"
```

---

## 7. 安全配置

### 7.1 防火墙规则

```bash
# UFW 配置
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

### 7.2 SSH 安全

```bash
# /etc/ssh/sshd_config
PermitRootLogin no
PasswordAuthentication no
PubkeyAuthentication yes
Port 22
```

### 7.3 SSL/TLS 配置

```nginx
server {
    listen 443 ssl http2;
    server_name web-analytics.com;

    ssl_certificate /etc/letsencrypt/live/web-analytics.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/web-analytics.com/privkey.pem;

    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256;
    ssl_prefer_server_ciphers off;
}
```

---

## 8. 故障恢复

### 8.1 故障等级

| 等级 | 描述 | 响应时间 |
|------|------|----------|
| P1 | 服务完全不可用 | 15 分钟 |
| P2 | 核心功能不可用 | 30 分钟 |
| P3 | 部分功能受影响 | 2 小时 |
| P4 | 轻微问题 | 1 天 |

### 8.2 恢复流程

```
1. 确认故障范围
2. 通知相关团队
3. 定位问题原因
4. 实施修复措施
5. 验证服务恢复
6. 编写故障报告
7. 制定预防措施
```

---

## 9. 运维检查清单

### 9.1 日常检查

- [ ] 服务运行状态
- [ ] 系统资源使用
- [ ] 错误日志检查
- [ ] 备份任务执行

### 9.2 周检查

- [ ] 安全更新检查
- [ ] 性能指标分析
- [ ] 存储空间检查
- [ ] 证书有效期检查

### 9.3 月检查

- [ ] 系统安全审计
- [ ] 备份恢复测试
- [ ] 容量规划评估
- [ ] 文档更新
