# 贡献指南

感谢您对网站流量统计分析系统的关注！我们欢迎任何形式的贡献。

## 如何贡献

### 报告问题

如果您发现了 bug 或有功能建议，请：

1. 检查是否已有相关的 Issue
2. 如果没有，创建一个新的 Issue，详细描述问题或建议
3. 提供复现步骤、预期行为和实际行为
4. 包含相关的错误日志和截图（如果适用）

### 提交代码

1. **Fork 本仓库**
   ```bash
   # 在 GitHub 上点击 Fork 按钮
   ```

2. **克隆您的 Fork**
   ```bash
   git clone https://github.com/your-username/web-analytics.git
   cd web-analytics
   ```

3. **创建功能分支**
   ```bash
   git checkout -b feature/your-feature-name
   ```

4. **进行更改**
   - 遵循现有的代码风格
   - 添加必要的测试
   - 更新相关文档

5. **提交更改**
   ```bash
   git add .
   git commit -m "feat: add your feature description"
   ```

6. **推送到您的 Fork**
   ```bash
   git push origin feature/your-feature-name
   ```

7. **创建 Pull Request**
   - 在 GitHub 上创建 Pull Request
   - 详细描述您的更改
   - 引用相关的 Issue（如果有）

## 开发规范

### 代码风格

- 使用 TypeScript 进行类型检查
- 遵循 ESLint 规则
- 使用 Prettier 格式化代码
- 遵循现有的命名约定

### 提交信息规范

使用语义化提交信息：

- `feat:` 新功能
- `fix:` 修复 bug
- `docs:` 文档更新
- `style:` 代码格式调整
- `refactor:` 代码重构
- `test:` 测试相关
- `chore:` 构建/工具链相关

示例：
```
feat: add user authentication
fix: resolve memory leak in data collection
docs: update API documentation
```

### 测试要求

- 为新功能添加测试
- 确保所有测试通过
- 测试覆盖率不应降低

```bash
# 运行所有测试
npm test

# 运行特定测试
npm run test:frontend
npm run test:backend
```

### 代码审查

- 所有 Pull Request 都需要经过代码审查
- 至少需要一位维护者的批准
- 解决所有审查意见

## 开发环境设置

1. **克隆仓库**
   ```bash
   git clone https://github.com/your-username/web-analytics.git
   cd web-analytics
   ```

2. **安装依赖**
   ```bash
   npm install
   ```

3. **配置环境变量**
   ```bash
   cp .env.example .env
   # 编辑 .env 文件，填入您的配置
   ```

4. **初始化数据库**
   ```bash
   npx prisma generate
   npx prisma migrate dev
   ```

5. **启动开发服务器**
   ```bash
   npm run dev
   ```

## 项目结构

```
web-analytics/
├── api/              # 后端 API
├── src/              # 前端源码
├── prisma/           # 数据库配置
├── test/             # 测试文件
└── public/           # 静态资源
```

## 获取帮助

如果您在贡献过程中遇到问题：

- 查看 [README.md](./README.md) 了解项目概况
- 查看 [DEPLOYMENT.md](./DEPLOYMENT.md) 了解部署信息
- 在 Issues 中提问
- 联系项目维护者

## 行为准则

- 尊重所有贡献者
- 使用友好和专业的语言
- 接受建设性的批评
- 专注于对社区最有利的事情

## 许可证

通过贡献代码，您同意您的贡献将根据 MIT 许可证进行许可。

---

再次感谢您的贡献！