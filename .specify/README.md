# SpecKit 规范驱动开发

本项目使用 [SpecKit](https://github.com/github/spec-kit) 进行规范驱动开发（Specification-Driven Development, SDD）。

---

## 目录结构

```
.specify/
├── memory/                    # 项目知识库
│   ├── constitution.md        # 项目宪法（核心原则）
│   ├── coding-spec.md         # 代码规范
│   ├── api-spec.md            # API 规范
│   ├── git-spec.md            # Git 工作流规范
│   ├── test-spec.md           # 测试规范
│   └── ops-spec.md            # 运维规范
├── skills/                    # 技能文档
│   ├── development-skills.md  # 开发技能
│   ├── deployment-skills.md   # 部署技能
│   ├── testing-skills.md      # 测试技能
│   ├── tools-skills.md        # 工具技能
│   ├── documentation-skills.md # 文档技能
│   ├── server-interaction-skills.md # 服务器交互技能
│   └── auto-deployment-skills.md # 自动化部署技能
└── templates/                 # 模板文件
    ├── spec-template.md       # 功能规范模板
    ├── plan-template.md       # 实现计划模板
    └── tasks-template.md      # 任务列表模板

specs/                         # 功能规范目录
└── 001-feature-name/          # 功能规范（按编号）
    ├── spec.md                # 功能规范
    ├── plan.md                # 实现计划
    └── tasks.md               # 任务列表
```

---

## 核心原则

项目宪法定义了 12 条核心原则：

1. **库优先原则** - 功能模块首先作为独立库实现
2. **API 接口规范** - 遵循 RESTful 设计原则
3. **测试优先要求** - 遵循测试驱动开发（TDD）
4. **类型安全** - 使用 TypeScript 确保类型安全
5. **代码质量标准** - 统一的命名和格式规范
6. **安全原则** - 输入验证和敏感数据处理
7. **简化原则** - 避免过度工程化
8. **反抽象原则** - 直接使用框架特性
9. **集成优先测试** - 使用真实环境测试
10. **性能标准** - 前后端性能要求
11. **文档要求** - 代码和 API 文档规范
12. **版本控制规范** - Git 工作流和提交规范

详细内容请查看 [constitution.md](./memory/constitution.md)。

---

## 使用方法

### 1. 创建功能规范

使用规范模板创建新功能：

```bash
# 创建功能目录
mkdir -p specs/001-feature-name

# 使用模板创建规范
cp .specify/templates/spec-template.md specs/001-feature-name/spec.md
```

### 2. 创建实现计划

基于规范创建技术实现计划：

```bash
cp .specify/templates/plan-template.md specs/001-feature-name/plan.md
```

### 3. 创建任务列表

基于计划创建可执行任务：

```bash
cp .specify/templates/tasks-template.md specs/001-feature-name/tasks.md
```

---

## 规范文档

| 文档 | 描述 |
|------|------|
| [constitution.md](./memory/constitution.md) | 项目宪法 |
| [coding-spec.md](./memory/coding-spec.md) | 代码规范 |
| [api-spec.md](./memory/api-spec.md) | API 规范 |
| [git-spec.md](./memory/git-spec.md) | Git 工作流规范 |
| [test-spec.md](./memory/test-spec.md) | 测试规范 |
| [ops-spec.md](./memory/ops-spec.md) | 运维规范 |

---

## 技能文档

| 文档 | 描述 |
|------|------|
| [development-skills.md](./skills/development-skills.md) | 开发技能 |
| [deployment-skills.md](./skills/deployment-skills.md) | 部署技能 |
| [testing-skills.md](./skills/testing-skills.md) | 测试技能 |
| [tools-skills.md](./skills/tools-skills.md) | 工具技能 |
| [documentation-skills.md](./skills/documentation-skills.md) | 文档技能 |
| [server-interaction-skills.md](./skills/server-interaction-skills.md) | 服务器交互技能 |
| [auto-deployment-skills.md](./skills/auto-deployment-skills.md) | 自动化部署技能 |

---

## 相关资源

- [SpecKit GitHub](https://github.com/github/spec-kit)
- [Spec-Driven Development 方法论](https://github.com/github/spec-kit#readme)
