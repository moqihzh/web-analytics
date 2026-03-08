# 部署技能

> 本文档定义了 Web Analytics 项目的部署技能和最佳实践。

---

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

---

## 2. 云服务部署

### 2.1 Vercel 部署

#### 前端部署
- **项目配置**
  - vercel.json 配置
  - 环境变量设置
  - 构建设置

### 2.2 Railway 部署

#### 后端部署
- **服务配置**
  - Dockerfile 配置
  - 环境变量设置
  - 健康检查

### 2.3 AWS 部署

#### EC2 部署
- **实例配置**
  - 安全组设置
  - 用户数据脚本
  - 自动部署

---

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

---

## 4. 监控部署

### 4.1 应用监控

#### Prometheus 部署
- **监控配置**
  - 指标收集
  - 告警规则
  - 可视化配置

### 4.2 日志部署

#### ELK Stack 部署
- **日志收集**
  - Filebeat 配置
  - Logstash 配置
  - Elasticsearch 配置
  - Kibana 配置

---

## 5. 安全部署

### 5.1 SSL/TLS 配置

#### Let's Encrypt 证书
- **证书申请**
  - Certbot 配置
  - 自动续期
  - 证书部署

### 5.2 安全加固

#### 防火墙配置
- UFW 配置
- iptables 配置
- 安全扫描

---

## 6. 备份部署

### 6.1 数据库备份

#### 自动备份脚本
- 定时备份
- 增量备份
- 云存储备份

---

## 7. 部署最佳实践

### 7.1 部署策略

#### 蓝绿部署
- 零停机部署
- 快速回滚
- 流量切换

#### 金丝雀部署
- 渐进式发布
- 监控告警
- 自动回滚

### 7.2 回滚策略

#### 快速回滚
- 版本回退
- 数据库回滚
- 配置回滚

---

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
