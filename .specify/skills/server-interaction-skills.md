# 服务器交互技能

> 本文档定义了 Web Analytics 项目的服务器交互技能和最佳实践。

---

## 1. SSH 连接技能

### 1.1 SSH 基础

#### SSH 连接命令
```bash
# 基础连接
ssh username@server-ip

# 指定端口连接
ssh -p 2222 username@server-ip

# 使用密钥连接
ssh -i ~/.ssh/private_key username@server-ip
```

#### SSH 配置文件
```bash
# ~/.ssh/config
Host web-analytics
    HostName your-server-ip
    User your-username
    Port 22
    IdentityFile ~/.ssh/private_key
```

### 1.2 SSH 密钥管理

#### 生成 SSH 密钥
```bash
# 生成 ED25519 密钥（推荐）
ssh-keygen -t ed25519 -C "your-email@example.com"

# 复制公钥到服务器
ssh-copy-id username@server-ip
```

### 1.3 SSH 隧道

#### 本地端口转发
```bash
# 将本地端口转发到远程端口
ssh -L 8080:localhost:3000 username@server-ip
```

---

## 2. 文件传输技能

### 2.1 SCP 命令

#### 上传文件
```bash
# 上传单个文件
scp local-file.txt username@server-ip:/remote/path/

# 上传目录
scp -r local-directory/ username@server-ip:/remote/path/
```

#### 下载文件
```bash
# 下载单个文件
scp username@server-ip:/remote/path/file.txt local-path/

# 下载目录
scp -r username@server-ip:/remote/path/ local-directory/
```

### 2.2 Rsync 命令

#### 同步文件
```bash
# 同步本地到远程
rsync -avz local-directory/ username@server-ip:/remote/path/

# 删除目标中不存在的文件
rsync -avz --delete local-directory/ username@server-ip:/remote/path/

# 排除文件
rsync -avz --exclude 'node_modules' local-directory/ username@server-ip:/remote/path/
```

---

## 3. 服务器管理技能

### 3.1 系统信息查看

#### 查看系统信息
```bash
# 查看系统版本
cat /etc/os-release

# 查看内核版本
uname -r

# 查看系统运行时间
uptime

# 查看系统负载
top
```

#### 查看硬件信息
```bash
# 查看 CPU 信息
lscpu

# 查看内存信息
free -h

# 查看磁盘信息
df -h
```

### 3.2 用户管理

#### 用户操作
```bash
# 创建用户
sudo useradd -m -s /bin/bash username

# 设置用户密码
sudo passwd username

# 删除用户
sudo userdel username
```

### 3.3 服务管理

#### systemd 服务
```bash
# 启动服务
sudo systemctl start service-name

# 停止服务
sudo systemctl stop service-name

# 重启服务
sudo systemctl restart service-name

# 查看服务状态
sudo systemctl status service-name

# 启用服务（开机自启）
sudo systemctl enable service-name
```

#### PM2 进程管理
```bash
# 启动应用
pm2 start app.js --name "web-analytics"

# 查看进程列表
pm2 list

# 查看进程日志
pm2 logs

# 重启进程
pm2 restart web-analytics

# 保存进程列表
pm2 save

# 设置开机自启
pm2 startup
```

---

## 4. 网络管理技能

### 4.1 防火墙配置

#### UFW 防火墙
```bash
# 启用 UFW
sudo ufw enable

# 允许端口
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# 查看状态
sudo ufw status
```

### 4.2 网络配置

#### 查看网络信息
```bash
# 查看网络接口
ip addr show

# 查看路由表
ip route show

# 测试网络连接
ping -c 4 google.com

# 查看端口监听
sudo netstat -tuln
```

---

## 5. 日志管理技能

### 5.1 查看日志

#### 系统日志
```bash
# 查看系统日志
sudo journalctl

# 查看特定服务日志
sudo journalctl -u nginx

# 实时查看日志
sudo journalctl -f

# 查看今天的日志
sudo journalctl --since today
```

#### 应用日志
```bash
# 查看 Nginx 访问日志
sudo tail -f /var/log/nginx/access.log

# 查看应用日志
sudo tail -f /var/log/web-analytics/app.log
```

### 5.2 日志分析

#### 日志搜索
```bash
# 搜索错误日志
grep "ERROR" /var/log/web-analytics/app.log

# 统计访问量
wc -l /var/log/nginx/access.log

# 查看最频繁的 IP
awk '{print $1}' /var/log/nginx/access.log | sort | uniq -c | sort -nr | head -10
```

---

## 6. 监控技能

### 6.1 系统监控

#### 实时监控
```bash
# 实时查看系统资源
htop

# 查看进程树
pstree

# 查看网络流量
iftop

# 查看磁盘 I/O
iotop
```

### 6.2 应用监控

#### 进程监控
```bash
# 查看进程
ps aux | grep node

# 查看进程端口占用
sudo lsof -i :3000

# 杀死进程
kill <pid>
```

#### 健康检查
```bash
# 检查 HTTP 服务
curl -f http://localhost:3000/health

# 检查端口
nc -zv localhost 3000
```

---

## 7. 安全管理技能

### 7.1 系统安全

#### 更新系统
```bash
# 更新软件包列表
sudo apt update

# 升级软件包
sudo apt upgrade
```

#### 安全加固
```bash
# 禁用 root SSH 登录
sudo sed -i 's/PermitRootLogin yes/PermitRootLogin no/' /etc/ssh/sshd_config

# 禁用密码认证
sudo sed -i 's/PasswordAuthentication yes/PasswordAuthentication no/' /etc/ssh/sshd_config

# 重启 SSH 服务
sudo systemctl restart sshd
```

### 7.2 访问控制

#### 文件权限
```bash
# 设置文件权限
chmod 644 file.txt

# 设置目录权限
chmod 755 directory/

# 设置所有者
chown user:group file.txt
```

---

## 8. 自动化脚本技能

### 8.1 Shell 脚本

#### 部署脚本
```bash
#!/bin/bash

SERVER="username@server-ip"
REMOTE_PATH="/var/www/web-analytics"
LOCAL_PATH="./dist"

echo "开始部署..."

# 构建项目
npm run build

# 同步文件到服务器
rsync -avz --delete $LOCAL_PATH/ $SERVER:$REMOTE_PATH/

# 重启服务
ssh $SERVER "pm2 restart web-analytics"

echo "部署完成！"
```

### 8.2 定时任务

#### Cron 任务
```bash
# 编辑 crontab
crontab -e

# 每天凌晨 2 点执行备份
0 2 * * * /path/to/backup.sh

# 每小时执行健康检查
0 * * * * /path/to/health-check.sh
```

---

## 9. 故障排查技能

### 9.1 常见问题

#### 连接问题
```bash
# 测试 SSH 连接
ssh -v username@server-ip

# 检查 SSH 服务状态
sudo systemctl status sshd

# 检查防火墙
sudo ufw status

# 检查端口监听
sudo netstat -tuln | grep :22
```

#### 服务问题
```bash
# 检查服务状态
sudo systemctl status service-name

# 查看服务日志
sudo journalctl -u service-name -f

# 重启服务
sudo systemctl restart service-name
```

---

## 10. 服务器交互最佳实践

### 10.1 安全实践

- [ ] 使用 SSH 密钥认证
- [ ] 禁用密码认证
- [ ] 禁用 root 登录
- [ ] 更改默认 SSH 端口
- [ ] 配置防火墙
- [ ] 定期更新系统

### 10.2 维护实践

- [ ] 定期备份数据
- [ ] 监控系统资源
- [ ] 查看系统日志
- [ ] 清理临时文件
- [ ] 检查磁盘空间
- [ ] 更新软件包
