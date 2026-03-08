#!/bin/bash

# Web Analytics 自动化部署脚本
# 用途：将项目部署到 Linux 服务器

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

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}  Web Analytics 自动化部署${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""
echo "部署环境: $ENVIRONMENT"
echo "目标服务器: $SERVER_USER@$SERVER_HOST"
echo "远程路径: $REMOTE_PATH"
echo ""

# 检查必要的环境变量
if [ -z "$SSH_PRIVATE_KEY" ]; then
  echo -e "${RED}错误: SSH_PRIVATE_KEY 环境变量未设置${NC}"
  exit 1
fi

# 检查本地构建
echo -e "${YELLOW}步骤 1/6: 检查本地构建...${NC}"
if [ ! -d "dist" ]; then
  echo -e "${YELLOW}  本地项目未构建，开始构建...${NC}"
  npm run build
else
  echo -e "${GREEN}  本地构建已存在${NC}"
fi

# 配置 SSH
echo -e "${YELLOW}步骤 2/6: 配置 SSH 连接...${NC}"
mkdir -p ~/.ssh
echo "$SSH_PRIVATE_KEY" > ~/.ssh/deploy_key
chmod 600 ~/.ssh/deploy_key
ssh-keyscan -H $SERVER_HOST >> ~/.ssh/known_hosts 2>/dev/null || true

# 同步文件到服务器
echo -e "${YELLOW}步骤 3/6: 同步文件到服务器...${NC}"
rsync -avz --delete \
  --exclude 'node_modules' \
  --exclude '.git' \
  --exclude '.env' \
  --exclude 'dist' \
  --exclude 'logs' \
  --exclude '.DS_Store' \
  ./ $SERVER_USER@$SERVER_HOST:$REMOTE_PATH/

# 在服务器上执行部署
echo -e "${YELLOW}步骤 4/6: 在服务器上执行部署...${NC}"
ssh -i ~/.ssh/deploy_key $SERVER_USER@$SERVER_HOST << 'ENDSSH'
  cd $REMOTE_PATH

  # 安装依赖
  echo "安装生产依赖..."
  npm ci --production

  # 生成 Prisma Client
  echo "生成 Prisma Client..."
  npx prisma generate

  # 运行数据库迁移
  echo "运行数据库迁移..."
  npx prisma migrate deploy

  # 创建日志目录
  mkdir -p logs

  # 检查 PM2 是否安装
  if ! command -v pm2 &> /dev/null; then
    echo "安装 PM2..."
    npm install -g pm2
  fi

  # 启动或重启应用
  if pm2 list | grep -q "web-analytics"; then
    echo "重启应用..."
    pm2 restart web-analytics --env $ENVIRONMENT
  else
    echo "启动应用..."
    pm2 start ecosystem.config.js --env $ENVIRONMENT
  fi

  # 保存 PM2 配置
  pm2 save

  echo "服务器部署完成"
ENDSSH

# 健康检查
echo -e "${YELLOW}步骤 5/6: 执行健康检查...${NC}"
sleep 10

APP_URL="${APP_URL:-http://$SERVER_HOST:3000}"
if curl -f "$APP_URL/health" > /dev/null 2>&1; then
  echo -e "${GREEN}  健康检查通过！${NC}"
else
  echo -e "${RED}  健康检查失败！${NC}"
  exit 1
fi

# 清理
echo -e "${YELLOW}步骤 6/6: 清理临时文件...${NC}"
rm -f ~/.ssh/deploy_key

# 完成
echo ""
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}  部署成功完成！${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""
echo "应用地址: $APP_URL"
echo "健康检查: $APP_URL/health"
echo ""