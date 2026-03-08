# 项目文档技能

## 1. 文档编写原则

### 1.1 文档类型

#### 用户文档
- **用户指南**
  - 安装指南
  - 使用教程
  - 常见问题

- **API 文档**
  - 接口说明
  - 参数说明
  - 示例代码

#### 开发者文档
- **开发指南**
  - 开发环境设置
  - 代码规范
  - 贡献指南

- **技术文档**
  - 架构设计
  - 技术选型
  - 实现细节

#### 运维文档
- **部署文档**
  - 部署流程
  - 环境配置
  - 故障处理

- **运维手册**
  - 监控配置
  - 备份恢复
  - 性能优化

### 1.2 文档结构

#### 标准结构
```markdown
# 标题

## 概述
简要描述文档内容

## 前置条件
使用本文档需要满足的条件

## 使用指南
详细的使用步骤

## 示例
实际使用示例

## 常见问题
常见问题和解决方案

## 参考资料
相关文档和资源链接
```

## 2. Markdown 技能

### 2.1 基础语法

#### 标题
```markdown
# 一级标题
## 二级标题
### 三级标题
#### 四级标题
##### 五级标题
###### 六级标题
```

#### 文本格式
```markdown
**粗体文本**
*斜体文本*
~~删除线~~
`行内代码`

> 引用文本

---
分隔线
```

#### 列表
```markdown
- 无序列表项
  - 嵌套列表项
  - 另一个嵌套项

1. 有序列表项
2. 第二项
3. 第三项

- [ ] 未完成的任务
- [x] 已完成的任务
```

### 2.2 代码块

#### 基础代码块
```markdown
\`\`\`typescript
function greet(name: string): string {
  return `Hello, ${name}!`;
}
\`\`\`
```

#### 带标题的代码块
```markdown
\`\`\`typescript title="greet.ts"
function greet(name: string): string {
  return `Hello, ${name}!`;
}
\`\`\`
```

#### 行高亮
```markdown
\`\`\`typescript {1,3-4}
function greet(name: string): string {
  const message = `Hello, ${name}!`;
  return message;
}
\`\`\`
```

### 2.3 表格

#### 基础表格
```markdown
| 列1 | 列2 | 列3 |
|------|------|------|
| 值1 | 值2 | 值3 |
| 值4 | 值5 | 值6 |
```

#### 对齐表格
```markdown
| 左对齐 | 居中对齐 | 右对齐 |
|:-------|:--------:|-------:|
| 值1    |   值2   |     值3 |
| 值4    |   值5   |     值6 |
```

### 2.4 链接和图片

#### 链接
```markdown
[链接文本](https://example.com)
[相对链接](./other-file.md)
[带标题的链接](https://example.com "链接标题")
```

#### 图片
```markdown
![图片描述](./image.png)
![带标题的图片](./image.png "图片标题")
```

#### 锚点
```markdown
[跳转到锚点](#section-id)

## Section ID {#section-id}
内容...
```

## 3. API 文档编写

### 3.1 OpenAPI 规范

#### 基础结构
```yaml
openapi: 3.0.0
info:
  title: Web API
  version: 1.0.0
  description: API 文档描述

servers:
  - url: https://api.example.com/v1
    description: 生产服务器

paths:
  /users:
    get:
      summary: 获取用户列表
      description: 获取所有用户的列表
      parameters:
        - name: page
          in: query
          schema:
            type: integer
            default: 1
          description: 页码
      responses:
        '200':
          description: 成功
          content:
            application/json:
              schema:
                type: object
                properties:
                  data:
                    type: array
                    items:
                      $ref: '#/components/schemas/User'
                  pagination:
                    $ref: '#/components/schemas/Pagination'

components:
  schemas:
    User:
      type: object
      properties:
        id:
          type: string
        name:
          type: string
        email:
          type: string
```

### 3.2 API 文档示例

#### 端点文档
```markdown
## 获取用户列表

### 请求

**GET** `/api/v1/users`

### 查询参数

| 参数 | 类型 | 必需 | 默认值 | 描述 |
|------|------|------|--------|------|
| page | integer | 否 | 1 | 页码 |
| limit | integer | 否 | 10 | 每页数量 |
| sort | string | 否 | name | 排序字段 |
| order | string | 否 | asc | 排序方向 |

### 响应

**200 OK**

```json
{
  "data": [
    {
      "id": "1",
      "name": "John Doe",
      "email": "john@example.com"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "totalPages": 10
  }
}
```

### 错误响应

**400 Bad Request**

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "请求参数验证失败"
  }
}
```

### 示例

```bash
curl -X GET "https://api.example.com/v1/users?page=1&limit=10" \
  -H "Authorization: Bearer YOUR_TOKEN"
```
```

## 4. 代码文档编写

### 4.1 JSDoc 注释

#### 函数文档
```typescript
/**
 * 计算两个数字的和
 * @param a - 第一个数字
 * @param b - 第二个数字
 * @returns 两个数字的和
 * @example
 * ```typescript
 * add(1, 2); // 返回 3
 * ```
 */
function add(a: number, b: number): number {
  return a + b;
}
```

#### 类文档
```typescript
/**
 * 用户服务类
 * 提供用户相关的业务逻辑
 */
class UserService {
  /**
   * 用户数据仓库
   * @private
   */
  private userRepository: UserRepository;

  /**
   * 创建用户服务实例
   * @param userRepository - 用户数据仓库
   */
  constructor(userRepository: UserRepository) {
    this.userRepository = userRepository;
  }

  /**
   * 根据用户 ID 获取用户信息
   * @param userId - 用户 ID
   * @returns 用户信息
   * @throws {Error} 当用户不存在时抛出错误
   */
  async getUserById(userId: string): Promise<User> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new Error('用户不存在');
    }
    return user;
  }
}
```

### 4.2 注释规范

#### 单行注释
```typescript
// 使用缓存减少数据库查询
const cachedData = cache.get(key);
```

#### 多行注释
```typescript
/*
 * 这个函数处理用户认证流程
 * 1. 验证用户凭证
 * 2. 生成 JWT token
 * 3. 返回用户信息
 */
function authenticateUser(credentials: Credentials) {}
```

#### TODO 注释
```typescript
// TODO: 添加用户头像上传功能
// FIXME: 修复内存泄漏问题
// HACK: 临时解决方案，需要重构
// NOTE: 这个函数有性能问题，需要优化
```

## 5. 图表和流程图

### 5.1 Mermaid 流程图

#### 基础流程图
```mermaid
graph TD
    A[开始] --> B{条件判断}
    B -->|是| C[执行操作 A]
    B -->|否| D[执行操作 B]
    C --> E[结束]
    D --> E
```

#### 时序图
```mermaid
sequenceDiagram
    participant Client
    participant Server
    participant Database

    Client->>Server: 发送请求
    Server->>Database: 查询数据
    Database-->>Server: 返回数据
    Server-->>Client: 返回响应
```

#### 状态图
```mermaid
stateDiagram-v2
    [*] --> 待处理
    待处理 --> 处理中: 开始处理
    处理中 --> 已完成: 处理成功
    处理中 --> 失败: 处理失败
    失败 --> 待处理: 重试
    已完成 --> [*]
```

### 5.2 架构图

#### 系统架构图
```mermaid
graph TB
    subgraph 前端层
        A[React 应用]
    end

    subgraph API 层
        B[Express 服务器]
        C[认证中间件]
        D[业务逻辑]
    end

    subgraph 数据层
        E[PostgreSQL]
        F[Redis]
    end

    A --> B
    B --> C
    C --> D
    D --> E
    D --> F
```

## 6. 文档维护

### 6.1 文档更新

#### 更新检查清单
- [ ] 代码变更后更新相关文档
- [ ] API 变更后更新 API 文档
- [ ] 新功能添加后
- [ ] Bug 修复后
- [ ] 配置变更后

#### 版本控制
```markdown
## 更新日志

### [1.1.0] - 2026-03-08

#### 新增
- 添加用户头像功能
- 添加数据导出功能

#### 变更
- 更新 API 文档
- 更新部署文档

#### 修复
- 修复文档中的错误
```

### 6.2 文档审查

#### 审查要点
- [ ] 文档内容准确
- [ ] 示例代码可运行
- [ ] 链接有效
- [ ] 格式统一
- [ ] 语言清晰
- [ ] 无拼写错误

## 7. 文档工具

### 7.1 文档生成工具

#### TypeDoc
```bash
# 安装 TypeDoc
npm install -g typedoc

# 生成文档
typedoc --out docs src

# 配置文件
# typedoc.json
{
  "entryPoints": ["src/index.ts"],
  "out": "docs",
  "theme": "default",
  "excludePrivate": true,
  "excludeProtected": false
}
```

#### JSDoc
```bash
# 安装 JSDoc
npm install -g jsdoc

# 生成文档
jsdoc src -d docs

# 配置文件
# jsdoc.json
{
  "source": {
    "include": ["src/"],
    "exclude": ["src/node_modules/"]
  },
  "opts": {
    "destination": "./docs/"
  }
}
```

### 7.2 文档托管

#### GitHub Pages
```bash
# 启用 GitHub Pages
# Settings > Pages > Source: main branch /docs folder

# 部署文档
git add docs/
git commit -m "docs: update documentation"
git push origin main
```

#### Vercel
```json
// vercel.json
{
  "builds": [
    {
      "src": "docs/**",
      "use": "@vercel/static"
    }
  ]
}
```

## 8. 文档最佳实践

### 8.1 编写原则



#### 清晰简洁
- 使用简单明了的语言
- 避免技术术语
- 提供示例说明

#### 结构化
- 使用清晰的标题层级
- 使用列表组织信息
- 使用表格展示数据

#### 可维护性
- 保持文档更新
- 使用版本控制
- 定期审查文档

### 8.2 文档模板

#### README 模板
```markdown
# 项目名称

简短的项目描述。

## 功能特性

- 功能 1
- 功能 2
- 功能 3

## 快速开始

### 安装

\`\`\`bash
npm install
\`\`\`

### 使用

\`\`\`typescript
import { Project } from 'project';

const project = new Project();
project.run();
\`\`\`

## 文档

- [用户指南](./docs/user-guide.md)
- [API 文档](./docs/api.md)
- [开发指南](./docs/development.md)

## 贡献

欢迎贡献！请查看 [贡献指南](./CONTRIBUTING.md)。

## 许可证

MIT License
```

## 9. 文档检查清单

### 9.1 文档质量检查
- [ ] 文档内容准确完整
- [ ] 示例代码可运行
- [ ] 链接和引用有效
- [ ] 格式和风格统一
- [ ] 语言表达清晰
- [ ] 无拼写和语法错误

### 9.2 文档维护检查
- [ ] 文档与代码同步
- [ ] 版本信息更新
- [ ] 过时内容删除
- [ ] 新功能文档添加
- [ ] 变更记录更新