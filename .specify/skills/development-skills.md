# 开发技能

> 本文档定义了 Web Analytics 项目的开发技能和最佳实践。

---

## 1. 前端开发技能

### 1.1 React 开发

#### 核心概念
- **组件化开发**
  - 函数组件和 Hooks
  - 组件生命周期
  - 组件通信（Props、Context、状态管理）

- **状态管理**
  - useState Hook
  - useReducer Hook
  - useContext Hook
  - Zustand 状态管理库

- **副作用处理**
  - useEffect Hook
  - 自定义 Hooks
  - 依赖数组管理

#### 实践技能
```typescript
// 组件开发示例
function UserProfile({ userId }: { userId: string }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchUser() {
      setLoading(true);
      setError(null);
      try {
        const userData = await api.getUser(userId);
        setUser(userData);
      } catch (err) {
        setError('获取用户信息失败');
      } finally {
        setLoading(false);
      }
    }

    fetchUser();
  }, [userId]);

  if (loading) return <div>加载中...</div>;
  if (error) return <div>{error}</div>;
  if (!user) return <div>用户不存在</div>;

  return (
    <div className="user-profile">
      <h1>{user.name}</h1>
      <p>{user.email}</p>
    </div>
  );
}
```

### 1.2 TypeScript 开发

#### 类型系统
- **基础类型**
  - 原始类型（string、number、boolean）
  - 数组类型和元组类型
  - 对象类型和接口

- **高级类型**
  - 泛型
  - 联合类型和交叉类型
  - 类型守卫和类型断言
  - 条件类型和映射类型

#### 实践技能
```typescript
// 类型定义示例
interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'user' | 'guest';
  createdAt: Date;
}

type UserWithStats = User & {
  stats: {
    totalVisits: number;
    lastVisit: Date;
  };
};

// 泛型函数
function fetchData<T>(url: string): Promise<T> {
  return fetch(url).then(res => res.json());
}

// 类型守卫
function isUser(obj: unknown): obj is User {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    'id' in obj &&
    'name' in obj &&
    'email' in obj
  );
}
```

### 1.3 样式开发

#### Tailwind CSS
- **实用类优先**
  - 响应式设计
  - 深色模式支持
  - 自定义配置

- **组件样式**
  - 组件级样式隔离
  - 动态样式
  - 主题定制

#### 实践技能
```typescript
// Tailwind CSS 使用示例
function Button({
  children,
  variant = 'primary',
  size = 'medium',
  disabled = false,
}: ButtonProps) {
  const baseStyles = 'rounded-lg font-medium transition-colors';
  const variantStyles = {
    primary: 'bg-blue-500 text-white hover:bg-blue-600',
    secondary: 'bg-gray-200 text-gray-800 hover:bg-gray-300',
    danger: 'bg-red-500 text-white hover:bg-red-600',
  };
  const sizeStyles = {
    small: 'px-3 py-1.5 text-sm',
    medium: 'px-4 py-2 text-base',
    large: 'px-6 py-3 text-lg',
  };

  return (
    <button
      className={`${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${
        disabled ? 'opacity-50 cursor-not-allowed' : ''
      }`}
      disabled={disabled}
    >
      {children}
    </button>
  );
}
```

### 1.4 图表开发

#### Recharts 使用
- **基础图表**
  - 折线图
  - 柱状图
  - 饼图
  - 面积图

- **高级功能**
  - 自定义 Tooltip
  - 图例配置
  - 响应式图表
  - 动画效果

---

## 2. 后端开发技能

### 2.1 Node.js 开发

#### 异步编程
- **Promise 和 async/await**
  - 错误处理
  - 并发控制
  - 超时处理

- **事件循环**
  - 理解事件循环机制
  - 避免阻塞事件循环
  - 使用 Worker Threads

#### 实践技能
```typescript
// 异步编程示例
async function fetchUserData(userId: string): Promise<User> {
  try {
    const [user, stats, preferences] = await Promise.all([
      fetchUser(userId),
      fetchUserStats(userId),
      fetchUserPreferences(userId),
    ]);

    return {
      ...user,
      stats,
      preferences,
    };
  } catch (error) {
    logger.error('获取用户数据失败', { userId, error });
    throw new Error('获取用户数据失败');
  }
}
```

### 2.2 Express 开发

#### 路由和中间件
- **路由设计**
  - RESTful 路由
  - 路由参数
  - 路由分组

- **中间件开发**
  - 认证中间件
  - 错误处理中间件
  - 日志中间件
  - 限流中间件

### 2.3 数据库开发

#### Prisma ORM
- **数据模型**
  - Schema 定义
  - 关系映射
  - 索引设计

- **查询操作**
  - CRUD 操作
  - 复杂查询
  - 事务处理
  - 批量操作

### 2.4 认证和授权

#### JWT 认证
- **Token 生成**
  - Access Token
  - Refresh Token
  - Token 刷新

- **Token 验证**
  - 签名验证
  - 过期检查
  - 权限验证

---

## 3. 全栈开发技能

### 3.1 API 设计

#### RESTful API
- **资源设计**
  - 资源命名
  - HTTP 方法使用
  - 状态码选择

- **API 版本控制**
  - URL 版本控制
  - Header 版本控制
  - 向后兼容

### 3.2 数据处理

#### 数据采集
- **数据收集**
  - 前端数据收集
  - 后端数据处理
  - 数据验证

- **数据聚合**
  - 实时聚合
  - 批量聚合
  - 定时聚合

### 3.3 性能优化

#### 前端优化
- **代码分割**
  - 路由级代码分割
  - 组件级代码分割
  - 懒加载

- **缓存策略**
  - HTTP 缓存
  - Service Worker 缓存
  - 本地存储缓存

#### 后端优化
- **查询优化**
  - 数据库索引
  - 查询优化
  - 连接池配置

- **缓存策略**
  - Redis 缓存
  - 内存缓存
  - CDN 缓存

---

## 4. 开发工具技能

### 4.1 调试技能

#### 前端调试
- **浏览器开发者工具**
  - Console 调试
  - Network 监控
  - Performance 分析
  - React DevTools

#### 后端调试
- **Node.js 调试**
  - VS Code 调试器
  - Chrome DevTools
  - 日志调试

### 4.2 代码质量

#### 代码规范
- **ESLint 配置**
  - 规则配置
  - 自定义规则
  - 自动修复

- **Prettier 配置**
  - 格式化规则
  - 编辑器集成
  - 自动格式化

---

## 5. 开发最佳实践

### 5.1 代码组织

#### 项目结构
```
src/
├── api/              # API 相关
│   ├── routes/       # 路由定义
│   ├── controllers/  # 控制器
│   ├── services/     # 业务逻辑
│   └── middleware/   # 中间件
├── components/       # React 组件
│   ├── common/       # 通用组件
│   └── features/     # 功能组件
├── hooks/            # 自定义 Hooks
├── lib/              # 工具库
├── stores/           # 状态管理
├── types/            # 类型定义
└── utils/            # 工具函数
```

### 5.2 错误处理

#### 统一错误处理
```typescript
// 错误类定义
class AppError extends Error {
  constructor(
    message: string,
    public statusCode: number = 500,
    public code: string = 'INTERNAL_ERROR'
  ) {
    super(message);
    this.name = 'AppError';
  }
}

class ValidationError extends AppError {
  constructor(message: string, public field: string) {
    super(message, 400, 'VALIDATION_ERROR');
    this.name = 'ValidationError';
  }
}

class NotFoundError extends AppError {
  constructor(resource: string, id: string) {
    super(`${resource} with id ${id} not found`, 404, 'NOT_FOUND');
    this.name = 'NotFoundError';
  }
}
```

### 5.3 安全开发

#### 安全最佳实践
- **输入验证**
  - 参数验证
  - 类型检查
  - 长度限制

- **输出编码**
  - XSS 防护
  - SQL 注入防护
  - CSRF 防护
