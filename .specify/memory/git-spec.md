# Git 工作流规范

> 本文档定义了 Web Analytics 项目的 Git 工作流程和提交规范。

---

## 1. 分支策略

### 1.1 主要分支

| 分支 | 描述 | 保护 |
|------|------|------|
| `main` | 生产环境代码 | 是 |
| `develop` | 开发环境代码 | 是 |

### 1.2 支持分支

| 分支类型 | 命名规范 | 示例 |
|----------|----------|------|
| 功能分支 | `feature/*` | `feature/user-auth` |
| 修复分支 | `bugfix/*` | `bugfix/login-error` |
| 热修复分支 | `hotfix/*` | `hotfix/security-patch` |
| 发布分支 | `release/*` | `release/v1.0.0` |

---

## 2. 工作流程

### 2.1 功能开发流程

```
1. 从 develop 创建 feature 分支
   git checkout develop
   git pull origin develop
   git checkout -b feature/new-feature

2. 开发并提交代码
   git add .
   git commit -m "feat: add new feature"

3. 推送到远程
   git push origin feature/new-feature

4. 创建 Pull Request 到 develop

5. 代码审查通过后合并

6. 删除 feature 分支
```

### 2.2 热修复流程

```
1. 从 main 创建 hotfix 分支
   git checkout main
   git pull origin main
   git checkout -b hotfix/urgent-fix

2. 修复并提交
   git add .
   git commit -m "fix: resolve critical bug"

3. 推送并创建 PR
   git push origin hotfix/urgent-fix

4. 合并到 main 和 develop

5. 打标签
   git tag -a v1.0.1 -m "Hotfix release"
```

---

## 3. 提交规范

### 3.1 提交信息格式

```
<type>(<scope>): <subject>

<body>

<footer>
```

### 3.2 类型（Type）

| 类型 | 描述 | 示例 |
|------|------|------|
| `feat` | 新功能 | feat: add user authentication |
| `fix` | Bug 修复 | fix: resolve login error |
| `docs` | 文档更新 | docs: update API documentation |
| `style` | 代码格式 | style: format code with prettier |
| `refactor` | 重构 | refactor: restructure user module |
| `test` | 测试 | test: add unit tests for auth |
| `chore` | 构建/工具 | chore: update dependencies |
| `perf` | 性能优化 | perf: improve query performance |

### 3.3 范围（Scope）

可选的范围标识：

- `api` - API 相关
- `ui` - 用户界面
- `db` - 数据库
- `auth` - 认证授权
- `stats` - 统计分析
- `deploy` - 部署相关

### 3.4 提交示例

```bash
# 新功能
feat(auth): add JWT token refresh mechanism

# Bug 修复
fix(api): resolve pagination offset calculation error

# 文档更新
docs(api): add OpenAPI specification for user endpoints

# 重构
refactor(stats): optimize data aggregation logic

# 性能优化
perf(db): add index for frequently queried columns
```

---

## 4. Pull Request 规范

### 4.1 PR 标题格式

```
<type>(<scope>): <description>
```

### 4.2 PR 描述模板

```markdown
## 变更类型
- [ ] 新功能
- [ ] Bug 修复
- [ ] 重构
- [ ] 文档更新
- [ ] 性能优化

## 变更描述
简要描述本次变更的内容和原因。

## 相关 Issue
Closes #123

## 测试计划
- [ ] 单元测试已通过
- [ ] 集成测试已通过
- [ ] 手动测试已完成

## 截图（如适用）
添加相关截图。

## 检查清单
- [ ] 代码符合项目规范
- [ ] 已添加必要的测试
- [ ] 文档已更新
- [ ] 没有引入新的警告
```

### 4.3 代码审查要求

- 至少一位审查者批准
- 所有 CI 检查通过
- 没有未解决的讨论
- 代码符合项目规范

---

## 5. 分支保护规则

### 5.1 main 分支保护

- 禁止直接推送
- 需要 PR 审核
- 需要 CI 通过
- 需要管理员批准

### 5.2 develop 分支保护

- 禁止直接推送
- 需要 PR 审核
- 需要 CI 通过

---

## 6. 版本标签

### 6.1 语义化版本

```
MAJOR.MINOR.PATCH

MAJOR: 不兼容的 API 变更
MINOR: 向后兼容的功能新增
PATCH: 向后兼容的问题修复
```

### 6.2 标签命名

```bash
# 创建标签
git tag -a v1.0.0 -m "Release version 1.0.0"

# 推送标签
git push origin v1.0.0

# 推送所有标签
git push origin --tags
```

---

## 7. Git 别名配置

```bash
# 常用别名
git config --global alias.co checkout
git config --global alias.br branch
git config --global alias.ci commit
git config --global alias.st status
git config --global alias.lg "log --oneline --graph --all"
git config --global alias.last "log -1 HEAD"

# 创建分支并切换
git config --global alias.nb "checkout -b"

# 撤销最后一次提交
git config --global alias.undo "reset HEAD~1"
```

---

## 8. 常见问题处理

### 8.1 撤销最后一次提交

```bash
# 保留更改
git reset --soft HEAD~1

# 丢弃更改
git reset --hard HEAD~1
```

### 8.2 修改最后一次提交信息

```bash
git commit --amend -m "新的提交信息"
```

### 8.3 合并多个提交

```bash
# 交互式变基
git rebase -i HEAD~3

# 将 pick 改为 squash
```

### 8.4 解决合并冲突

```bash
# 查看冲突文件
git status

# 手动解决冲突后
git add <resolved-file>
git commit
```

---

## 9. 最佳实践

### 9.1 提交频率
- 小步提交，频繁推送
- 每个提交应该是一个完整的逻辑单元
- 避免一次性提交大量代码

### 9.2 提交信息
- 使用清晰、描述性的信息
- 说明"为什么"而不是"是什么"
- 关联相关的 Issue

### 9.3 分支管理
- 及时删除已合并的分支
- 保持分支简洁
- 定期同步远程分支

### 9.4 代码审查
- 认真审查每一行代码
- 提供建设性的反馈
- 及时响应审查请求
