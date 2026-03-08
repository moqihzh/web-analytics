# Git 规范

## 1. 分支管理

### 1.1 分支命名

#### 主分支
- `main` - 主分支，用于生产环境
- `develop` - 开发分支，用于集成开发

```
main (生产环境)
  ↑
  └── develop (开发环境)
        ↑
        ├── feature/user-authentication
        ├── feature/data-collection
        ├── bugfix/login-error
        └── hotfix/security-patch
```

#### 功能分支
- 命名格式：`feature/功能描述`
- 从 `develop` 分支创建
- 合并到 `develop` 分支

```
✅ 好的功能分支命名
feature/user-authentication
feature/data-collection
feature/dashboard-charts

❌ 不好的功能分支命名
user-auth
add-user-login
new-feature
```

#### 修复分支
- 命名格式：`bugfix/问题描述`
- 从 `develop` 分支创建
- 合并到 `develop` 分支

```
✅ 好的修复分支命名
bugfix/login-error
bugfix/database-connection
bugfix/api-timeout

❌ 不好的修复分支命名
fix-login
bug-123
hotfix-error
```

#### 热修复分支
- 命名格式：`hotfix/问题描述`
- 从 `main` 分支创建
- 合并到 `main` 和 `develop` 分支

```
✅ 好的热修复分支命名
hotfix/security-patch
hotfix/critical-bug
hotfix/data-loss

❌ 不好的热修复分支命名
urgent-fix
emergency
hotfix-123
```

#### 发布分支
- 命名格式：`release/版本号`
- 从 `develop` 分支创建
- 合并到 `main` 和 `develop` 分支

```
✅ 好的发布分支命名
release/1.0.0
release/1.1.0
release/2.0.0

❌ 不好的发布分支命名
release-v1.0.0
v1.0.0
release-1.0.0
```

### 1.2 分支工作流

#### 功能开发流程
1. 从 `develop` 创建功能分支
2. 在功能分支上进行开发
3. 提交代码并创建 Pull Request
4. 代码审查通过后合并到 `develop`
5. 删除功能分支

```
git checkout develop
git pull origin develop
git checkout -b feature/user-authentication
# 开发代码
git add .
git commit -m "feat: add user authentication"
git push origin feature/user-authentication
# 创建 Pull Request
```

#### 修复流程
1. 从 `develop` 创建修复分支
2. 在修复分支上进行修复
3. 提交代码并创建 Pull Request
4. 代码审查通过后合并到 `develop`
5. 删除修复分支

```
git checkout develop
git pull origin develop
git checkout -b bugfix/login-error
# 修复代码
git add .
git commit -m "fix: resolve login error"
git push origin bugfix/login-error
# 创建 Pull Request
```

#### 热修复流程
1. 从 `main` 创建热修复分支
2. 在热修复分支上进行修复
3. 提交代码并创建 Pull Request
4. 代码审查通过后合并到 `main` 和 `develop`
5. 删除热修复分支

```
git checkout main
git pull origin main
git checkout -b hotfix/security-patch
# 修复代码
git add .
git commit -m "hotfix: security patch for authentication"
git push origin hotfix/security-patch
# 创建 Pull Request
```

#### 发布流程
1. 从 `develop` 创建发布分支
2. 在发布分支上进行版本准备
3. 合并到 `main` 并打标签
4. 合并到 `develop`
5. 删除发布分支

```
git checkout develop
git pull origin develop
git checkout -b release/1.0.0
# 版本准备
git checkout main
git merge release/1.0.0
git tag -a v1.0.0 -m "Release version 1.0.0"
git push origin main
git push origin v1.0.0
git checkout develop
git merge release/1.0.0
git push origin develop
git branch -d release/1.0.0
```

## 2. 提交信息规范

### 2.1 提交信息格式

#### 基本格式
```
<type>(<scope>): <subject>

<body>

<footer>
```

#### 类型（type）
- `feat` - 新功能
- `fix` - 修复 bug
- `docs` - 文档更新
- `style` - 代码格式调整
- `refactor` - 代码重构
- `test` - 测试相关
- `chore` - 构建/工具链相关
- `perf` - 性能优化
- `ci` - CI/CD 相关
- `revert` - 回滚提交

#### 作用域（scope）
- 指定提交影响的模块
- 可选字段

#### 主题（subject）
- 简短描述（不超过 50 个字符）
- 使用现在时态
- 首字母小写
- 不以句号结尾

#### 正文（body）
- 详细描述
- 每行不超过 72 个字符
- 解释"为什么"而不是"是什么"

#### 页脚（footer）
- 关联 Issue
- 破坏性变更说明

### 2.2 提交信息示例

#### 新功能
```
feat(auth): add user authentication

- Implement JWT token generation
- Add login and logout endpoints
- Add user registration validation

Closes #123
```

#### 修复 bug
```
fix(database): resolve connection timeout issue

The database connection was timing out after 30 seconds.
Increased the connection timeout to 60 seconds and added
retry logic for failed connections.

Fixes #456
```

#### 文档更新
```
docs(readme): update installation instructions

Added detailed steps for setting up the development environment
and clarified the database configuration requirements.
```

#### 代码重构
```
refactor(api): simplify error handling

Consolidated error handling logic into a single utility function
to reduce code duplication and improve maintainability.
```

#### 性能优化
```
perf(cache): implement Redis caching for user data

Added Redis caching layer to reduce database queries for
frequently accessed user information. This should improve
response times by approximately 50%.

BREAKING CHANGE: Requires Redis server to be configured
```

### 2.3 提交信息检查

#### 使用 Commitlint
```json
{
  "extends": ["@commitlint/config-conventional"],
  "rules": {
    "type-enum": [
      2,
      "always",
      [
        "feat",
        "fix",
        "docs",
        "style",
        "refactor",
        "test",
        "chore",
        "perf",
        "ci",
        "revert"
      ]
    ],
    "subject-case": [2, "never", ["upper-case", "pascal-case"]],
    "subject-max-length": [2, "always", 50],
    "body-max-line-length": [2, "always", 72]
  }
}
```

#### 使用 Husky 自动检查
```json
{
  "husky": {
    "hooks": {
      "commit-msg": "commitlint -E HUSKY_GIT_PARAMS"
    }
  }
}
```

## 3. Pull Request 规范

### 3.1 Pull Request 标题

#### 标题格式
- 使用提交信息格式
- 简短描述变更内容

```
✅ 好的 PR 标题
feat(auth): add user authentication
fix(database): resolve connection timeout
docs(readme): update installation instructions

❌ 不好的 PR 标题
Add user authentication
Fix database connection
Update README
```

### 3.2 Pull Request 描述

#### 描述模板
```markdown
## 变更描述
简要描述此 Pull Request 的变更内容。

## 变更类型
- [ ] Bug 修复
- [ ] 新功能
- [ ] 代码重构
- [ ] 文档更新
- [ ] 性能优化
- [ ] 测试相关

## 相关 Issue
关闭 #(issue number)

## 变更详情
详细描述您所做的变更：

- 变更 1
- 变更 2
- ...

## 测试
描述您如何测试这些变更：

- [ ] 单元测试通过
- [ ] 集成测试通过
- [ ] 手动测试完成
- [ ] 添加了新的测试用例

## 截图
如果适用，添加截图来展示变更效果。

## 检查清单
- [ ] 我的代码遵循项目的代码风格
- [ ] 我已经进行了自我审查
- [ ] 我已经为我的代码添加了注释
- [ ] 我已经更新了相关文档
- [ ] 我的更改没有产生新的警告
- [ ] 我已经添加了测试来证明我的修复是有效的
- [ ] 新的和现有的单元测试都在本地通过
- [ ] 任何依赖的更改都已合并并发布

## 附加信息
添加任何其他关于此 Pull Request 的信息。
```

### 3.3 Pull Request 审查

#### 审查要点
- 代码质量
- 代码风格
- 测试覆盖
- 文档更新
- 性能影响
- 安全性

#### 审查意见
- 提供建设性的反馈
- 指出需要改进的地方
- 建议最佳实践

## 4. 版本管理

### 4.1 语义化版本

#### 版本格式
```
主版本号.次版本号.修订号
```

#### 版本规则
- **主版本号**：不兼容的 API 变更
- **次版本号**：向后兼容的功能新增
- **修订号**：向后兼容的问题修复

#### 版本示例
```
1.0.0 - 初始版本
1.1.0 - 添加新功能
1.1.1 - 修复 bug
2.0.0 - 破坏性变更
```

### 4.2 版本标签

#### 创建标签
```bash
git tag -a v1.0.0 -m "Release version 1.0.0"
git push origin v1.0.0
```

#### 标签信息
```bash
git show v1.0.0
```

#### 列出标签
```bash
git tag
```

#### 删除标签
```bash
git tag -d v1.0.0
git push origin :refs/tags/v1.0.0
```

### 4.3 自动版本管理

#### 使用 Semantic Release
```json
{
  "release": {
    "branches": ["main"],
    "plugins": [
      "@semantic-release/commit-analyzer",
      "@semantic-release/release-notes-generator",
      "@semantic-release/npm",
      "@semantic-release/github"
    ]
  }
}
```

## 5. Git 配置

### 5.1 用户配置

#### 设置用户信息
```bash
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"
```

#### 查看配置
```bash
git config --list
user.name=Your Name
user.email=your.email@example.com
```

### 5.2 别名配置

#### 常用别名
```bash
git config --global alias.co checkout
git config --global alias.br branch
git config --global alias.ci commit
git config --global alias.st status
git config --global alias.unstage 'reset HEAD --'
git config --global alias.last 'log -1 HEAD'
git config --global alias.visual '!gitk'
```

#### 使用别名
```bash
git co main          # git checkout main
git br -a           # git branch -a
git ci -m "message" # git commit -m "message"
git st              # git status
```

### 5.3 忽略文件

#### .gitignore 文件
```
# 依赖
node_modules/
package-lock.json

# 构建产物
dist/
build/
*.log

# 环境变量
.env
.env.local

# IDE
.vscode/
.idea/

# 操作系统
.DS_Store
Thumbs.db

# 数据库
*.db
*.sqlite
```

#### 全局忽略
```bash
git config --global core.excludesfile ~/.gitignore_global
```

## 6. Git 最佳实践

### 6.1 提交频率

#### 小而频繁的提交
- 每完成一个逻辑单元就提交
- 避免大而杂的提交
- 保持提交历史清晰

```
✅ 好的提交频率
git add user-service.ts
git commit -m "feat: add user service"

git add auth-controller.ts
git commit -m "feat: add authentication controller"

git add auth-routes.ts
git commit -m "feat: add authentication routes"

❌ 不好的提交频率
git add .
git commit -m "feat: add authentication system"
```

### 6.2 分支管理

#### 及时清理分支
- 合并后删除已完成的分支
- 定期清理远程分支
- 保持分支列表整洁

```bash
# 删除本地分支
git branch -d feature/user-authentication

# 删除远程分支
git push origin --delete feature/user-authentication

# 清理已删除的远程分支引用
git remote prune origin
```

### 6.3 冲突解决

#### 解决冲突步骤
1. 更新本地分支
2. 合并或变基
3. 解决冲突
4. 测试代码
5. 提交解决

```bash
# 更新本地分支
git pull origin develop

# 合并
git merge develop

# 或变基
git rebase develop

# 解决冲突后
git add .
git commit -m "resolve merge conflicts"
```

## 7. Git 安全

### 7.1 敏感信息

#### 不要提交敏感信息
- 密码和密钥
- API 密钥
- 个人信息
- 配置文件

```
✅ 好的做法
# .env.example
DATABASE_URL="your-database-url"
API_KEY="your-api-key"

# .gitignore
.env
.env.local
```

#### 使用 Git-secrets
```bash
# 安装 git-secrets
brew install git-secrets

# 配置敏感模式
git secrets --add 'password'
git secrets --add 'api_key'
git secrets --add 'secret'

# 安装钩子
git secrets --install
```

### 7.2 分支保护

#### 保护主分支
- 要求 Pull Request 审查
- 要求状态检查通过
- 限制推送权限

```bash
# GitHub 设置
Settings > Branches > Add rule
- Branch name pattern: main
- Require pull request reviews before merging
- Require status checks to pass before merging
- Restrict who can push to matching branches
```

## 8. Git 工作流总结

### 8.1 日常开发流程
```bash
# 1. 更新 develop 分支
git checkout develop
git pull origin develop

# 2. 创建功能分支
git checkout -b feature/new-feature

# 3. 开发并提交
git add .
git commit -m "feat: add new feature"

# 4. 推送到远程
git push origin feature/new-feature

# 5. 创建 Pull Request
# 在 GitHub 上创建 PR

# 6. 合并后删除分支
git checkout develop
git branch -d feature/new-feature
git push origin --delete feature/new-feature
```

### 8.2 发布流程
```bash
# 1. 创建发布分支
git checkout develop
git pull origin develop
git checkout -b release/1.0.0

# 2. 更新版本号
# 更新 package.json 中的版本号

# 3. 提交版本更新
git add package.json
git commit -m "chore: bump version to 1.0.0"

# 4. 合并到 main
git checkout main
git merge release/1.0.0

# 5. 创建标签
git tag -a v1.0.0 -m "Release version 1.0.0"

# 6. 推送到远程
git push origin main
git push origin v1.0.0

# 7. 合并回 develop
git checkout develop
git merge release/1.0.0
git push origin develop

# 8. 删除发布分支
git branch -d release/1.0.0
```