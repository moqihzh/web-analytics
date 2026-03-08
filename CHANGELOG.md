# 更新日志

本项目的所有重要变更都将记录在此文件中。

格式基于 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.0.0/)，
并且本项目遵循 [语义化版本](https://semver.org/lang/zh-CN/)。

## [0.1.0] - 2026-03-08

### 新增
- 初始版本发布
- 用户认证系统（注册、登录、JWT 认证）
- 网站管理功能（添加、删除、编辑网站）
- 追踪代码生成和管理
- 数据统计仪表盘
  - PV/UV 统计
  - 访问趋势分析
  - 访问来源分析
  - 设备和浏览器统计
  - 地域分布分析
  - 受访页面分析
- 数据采集 API
- 数据导出功能（Excel/CSV）
- Redis 缓存支持
- 完整的测试套件（单元测试、集成测试、E2E 测试）

### 技术栈
- 前端：React 18 + TypeScript + Tailwind CSS + Recharts
- 后端：Node.js + Express + TypeScript
- 数据库：SQLite + Prisma ORM
- 缓存：Redis
- 认证：JWT + bcrypt

### 文档
- README.md - 项目文档
- DEPLOYMENT.md - 部署文档
- CONTRIBUTING.md - 贡献指南
- LICENSE - MIT 许可证
- .github/ - GitHub 模板（Issue 和 PR 模板）

## [未发布]

### 计划中
- 实时数据推送
- 更多图表类型
- 自定义报表
- 数据导出优化
- 多语言支持
- 移动端优化

---

[0.1.0]: https://github.com/your-username/web-analytics/releases/tag/v0.1.0