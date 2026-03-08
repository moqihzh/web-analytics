# API 规范

## 1. RESTful API 设计原则

### 1.1 URL 设计

#### 资源命名
- 使用名词复数形式
- 使用小写字母和连字符
- 避免使用动词

```
✅ 好的 URL 设计
GET    /api/users
POST   /api/users
GET    /api/users/{id}
PUT    /api/users/{id}
DELETE /api/users/{id}

❌ 不好的 URL 设计
GET    /api/getUsers
POST   /api/createUser
GET    /api/user/{id}
PUT    /api/updateUser/{id}
DELETE /api/deleteUser/{id}
```

#### 资源层级
- 使用层级结构表示资源关系
- 层级深度不超过 3 层

```
✅ 好的资源层级
GET    /api/users/{userId}/posts
GET    /api/users/{userId}/posts/{postId}/comments

❌ 不好的资源层级
GET    /api/posts?userId={userId}
GET    /api/comments?postId={postId}
```

### 1.2 HTTP 方法使用

#### GET 方法
- 用于获取资源
- 应该是幂等的
- 不应该有副作用

```
✅ 好的 GET 使用
GET /api/users
GET /api/users/{id}
GET /api/users?status=active&page=1&limit=10

❌ 不好的 GET 使用
GET /api/users/create
GET /api/users/{id}/delete
```

#### POST 方法
- 用于创建资源
- 返回新创建的资源
- 状态码：201 Created

```
✅ 好的 POST 使用
POST /api/users
{
  "name": "John Doe",
  "email": "john@example.com"
}

响应：
{
  "id": "123",
  "name": "John Doe",
  "email": "john@example.com",
  "createdAt": "2026-03-08T00:00:00Z"
}
```

#### PUT 方法
- 用于完整更新资源
- 应该是幂等的
- 状态码：200 OK 或 204 No Content

```
✅ 好的 PUT 使用
PUT /api/users/{id}
{
  "name": "Jane Doe",
  "email": "jane@example.com"
}
```

#### PATCH 方法
- 用于部分更新资源
- 只更新提供的字段
- 状态码：200 OK 或 204 No Content

```
✅ 好的 PATCH 使用
PATCH /api/users/{id}
{
  "name": "Jane Doe"
}
```

#### DELETE 方法
- 用于删除资源
- 应该是幂等的
- 状态码：204 No Content

```
✅ 好的 DELETE 使用
DELETE /api/users/{id}

响应：204 No Content
```

## 2. 请求和响应格式

### 2.1 请求格式

#### 请求头
- 使用标准 HTTP 头
- 添加自定义头时使用 `X-` 前缀

```
✅ 好的请求头
Content-Type: application/json
Authorization: Bearer {token}
X-Request-ID: {uuid}
X-Client-Version: 1.0.0
```

#### 查询参数
- 使用小写字母和连字符
- 使用标准分页参数

```
✅ 好的查询参数
GET /api/users?page=1&limit=10&sort=name&order=asc
GET /api/users?status=active&created-after=2026-01-01

❌ 不好的查询参数
GET /api/users?pageNumber=1&pageSize=10&sortBy=name&sortOrder=asc
```

#### 请求体
- 使用 JSON 格式
- 使用驼峰命名法

```
✅ 好的请求体
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepassword",
  "profile": {
    "avatar": "https://example.com/avatar.jpg",
    "bio": "Software developer"
  }
}

❌ 不好的请求体
{
  "user_name": "John Doe",
  "user_email": "john@example.com",
  "user_password": "securepassword"
}
```

### 2.2 响应格式

#### 成功响应
- 使用标准 HTTP 状态码
- 返回结构化的数据

```
✅ 好的成功响应
{
  "data": {
    "id": "123",
    "name": "John Doe",
    "email": "john@example.com"
  },
  "meta": {
    "timestamp": "2026-03-08T00:00:00Z",
    "requestId": "uuid"
  }
}
```

#### 错误响应
- 使用标准 HTTP 状态码
- 提供详细的错误信息

```
✅ 好的错误响应
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "邮箱格式不正确",
    "details": {
      "field": "email",
      "value": "invalid-email"
    }
  },
  "meta": {
    "timestamp": "2026-03-08T00:00:00Z",
    "requestId": "uuid"
  }
}
```

#### 分页响应
- 包含分页信息
- 提供总数量和总页数

```
✅ 好的分页响应
{
  "data": [
    {
      "id": "1",
      "name": "User 1"
    },
    {
      "id": "2",
      "name": "User 2"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "totalPages": 10
  },
  "meta": {
    "timestamp": "2026-03-08T00:00:00Z"
  }
}
```

## 3. 状态码使用

### 3.1 成功状态码

#### 200 OK
- 请求成功
- 返回请求的数据

```
GET /api/users/{id}
响应：200 OK
{
  "data": {
    "id": "123",
    "name": "John Doe"
  }
}
```

#### 201 Created
- 资源创建成功
- 返回新创建的资源

```
POST /api/users
响应：201 Created
{
  "data": {
    "id": "123",
    "name": "John Doe"
  }
}
```

#### 204 No Content
- 请求成功
- 不返回内容

```
DELETE /api/users/{id}
响应：204 No Content
```

### 3.2 客户端错误状态码

#### 400 Bad Request
- 请求格式错误
- 参数验证失败

```
POST /api/users
请求体：{}
响应：400 Bad Request
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "请求参数验证失败",
    "details": {
      "name": "名称不能为空",
      "email": "邮箱不能为空"
    }
  }
}
```

#### 401 Unauthorized
- 未认证
- Token 无效或过期

```
GET /api/users
响应：401 Unauthorized
{
  "error": {
    "code": "UNAUTHORIZED",
    "message": "未认证，请先登录"
  }
}
```

#### 403 Forbidden
- 已认证但无权限
- 资源访问被拒绝

```
DELETE /api/users/{id}
响应：403 Forbidden
{
  "error": {
    "code": "FORBIDDEN",
    "message": "没有权限删除此用户"
  }
}
```

#### 404 Not Found
- 资源不存在

```
GET /api/users/{id}
响应：404 Not Found
{
  "error": {
    "code": "NOT_FOUND",
    "message": "用户不存在"
  }
}
```

#### 409 Conflict
- 资源冲突
- 重复创建

```
POST /api/users
请求体：{"email": "existing@example.com"}
响应：409 Conflict
{
  "error": {
    "code": "CONFLICT",
    "message": "邮箱已被使用"
  }
}
```

#### 422 Unprocessable Entity
- 请求格式正确但语义错误
- 业务逻辑验证失败

```
POST /api/users
请求体：{"email": "invalid-email"}
响应：422 Unprocessable Entity
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "邮箱格式不正确"
  }
}
```

### 3.3 服务器错误状态码

#### 500 Internal Server Error
- 服务器内部错误
- 未预期的错误

```
GET /api/users
响应：500 Internal Server Error
{
  "error": {
    "code": "INTERNAL_ERROR",
    "message": "服务器内部错误"
  }
}
```

#### 503 Service Unavailable
- 服务暂时不可用
- 维护或过载

```
GET /api/users
响应：503 Service Unavailable
{
  "error": {
    "code": "SERVICE_UNAVAILABLE",
    "message": "服务暂时不可用，请稍后重试"
  }
}
```

## 4. 版本控制

### 4.1 URL 版本控制
- 在 URL 中包含版本号
- 使用主版本号

```
✅ 好的版本控制
GET /api/v1/users
GET /api/v2/users

❌ 不好的版本控制
GET /api/users
GET /api/users/v2
```

### 4.2 版本升级策略
- 保持向后兼容
- 提供迁移指南
- 标记废弃的 API

```
✅ 好的版本升级
GET /api/v2/users
响应头：
X-API-Deprecated: true
X-API-Sunset: 2026-12-31
X-API-Alternative: /api/v3/users
```

## 5. 认证和授权

### 5.1 认证方式

#### Bearer Token 认证
- 使用 JWT Token
- 在 Authorization 头中发送

```
✅ 好的认证方式
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

❌ 不好的认证方式
Authorization: Basic base64(username:password)
```

### 5.2 权限控制

#### 基于角色的访问控制
- 使用角色定义权限
- 在响应中返回权限信息

```
✅ 好的权限控制
GET /api/users/me
响应：
{
  "data": {
    "id": "123",
    "name": "John Doe",
    "roles": ["user", "admin"],
    "permissions": ["users:read", "users:write", "users:delete"]
    }
}
```

## 6. 限流和节流

### 6.1 限流策略
- 使用速率限制
- 返回限流信息

```
✅ 好的限流响应
GET /api/users
响应头：
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 99
X-RateLimit-Reset: 1678368000

超过限流：
响应：429 Too Many Requests
{
  "error": {
    "code": "RATE_LIMIT_EXCEEDED",
    "message": "请求过于频繁，请稍后重试",
    "details": {
      "retryAfter": 60
    }
  }
}
```

## 7. API 文档

### 7.1 文档要求
- 使用 OpenAPI/Swagger 规范
- 提供完整的 API 文档
- 包含示例请求和响应

### 7.2 文档结构
```yaml
openapi: 3.0.0
info:
  title: Web Analytics API
  version: 1.0.0
  description: 网站流量统计分析系统 API

paths:
  /api/v1/users:
    get:
      summary: 获取用户列表
      parameters:
        - name: page
          in: query
          schema:
            type: integer
            default: 1
        - name: limit
          in: query
          schema:
            type: integer
            default: 10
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

## 8. API 安全

### 8.1 安全措施
- 使用 HTTPS
- 验证输入参数
- 防止 SQL 注入
- 防止 XSS 攻击
- 防止 CSRF 攻击

### 8.2 敏感数据处理
- 不在响应中返回敏感信息
- 不在日志中记录敏感信息
- 使用加密传输敏感数据

```
✅ 好的敏感数据处理
GET /api/users/me
响应：
{
  "data": {
    "id": "123",
    "name": "John Doe",
    "email": "john@example.com"
    // 不返回密码、token 等敏感信息
  }
}
```

## 9. API 测试

### 9.1 测试要求
- 编写 API 测试
- 测试正常流程
- 测试错误流程
- 测试边界情况

### 9.2 测试示例
```typescript
describe('User API', () => {
  describe('GET /api/v1/users', () => {
    it('应该返回用户列表', async () => {
      const response = await request(app)
        .get('/api/v1/users')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(response.body.data).toBeInstanceOf(Array);
      expect(response.body.pagination).toBeDefined();
    });

    it('应该返回 401 当未认证时', async () => {
      await request(app)
        .get('/api/v1/users')
        .expect(401);
    });
  });
});
```

## 10. API 监控

### 10.1 监控指标
- 请求响应时间
- 请求成功率
- 错误率
- 并发请求数

### 10.2 日志记录
- 记录所有 API 请求
- 记录错误信息
- 记录性能指标

```
✅ 好的日志记录
{
  "timestamp": "2026-03-08T00:00:00Z",
  "level": "info",
  "message": "API 请求",
  "method": "GET",
  "url": "/api/v1/users",
  "statusCode": 200,
  "responseTime": 123,
  "userId": "123"
}
```