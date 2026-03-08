# 开发技能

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
  - 自定义：配置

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

#### 实践技能
```typescript
// 图表组件示例
function TrafficChart({ data }: { data: TrafficData[] }) {
  return (
    <ResponsiveContainer width="100%" height={400}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="date" />
        <YAxis />
        <Tooltip />
        <Legend />
        <Line
          type="monotone"
          dataKey="pv"
          stroke="#8884d8"
          name="页面浏览量"
        />
        <Line
          type="monotone"
          dataKey="uv"
          stroke="#82ca9d"
          name="独立访客"
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
```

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

// 超时处理
async function fetchWithTimeout<T>(
  promise: Promise<T>,
  timeout: number
): Promise<T> {
  const timeoutPromise = new Promise<never>((_, reject) => {
    setTimeout(() => reject(new Error('请求超时')), timeout);
  });

  return Promise.race([promise, timeoutPromise]);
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

#### 实践技能
```typescript
// Express 应用示例
const app = express();

// 中间件
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 认证中间件
function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const token = req.headers.authorization?.replace('Bearer ', '');

  if (!token) {
    return res.status(401).json({ error: '未认证' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Token 无效' });
  }
}

// 路由
app.get('/api/users', authMiddleware, async (req, res) => {
  const users = await prisma.user.findMany();
  res.json({ data: users });
});

// 错误处理
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  logger.error(err);
  res.status(500).json({ error: '服务器内部错误' });
});
```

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

#### 实践技能
```typescript
// Prisma 查询示例
async function getUserWithWebsites(userId: string) {
  return prisma.user.findUnique({
    where: { id: userId },
    include: {
      websites: {
        include: {
          visitors: true,
          pageViewLogs: {
            where: {
              visitTime: {
                gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
              },
            },
            orderBy: { visitTime: 'desc' },
            take: 100,
          },
        },
      },
    },
  });
}

// 事务处理
async function transferWebsite(
  fromUserId: string,
  toUserId: string,
  websiteId: string
) {
  return prisma.$transaction(async (tx) => {
    const website = await tx.website.findUnique({
      where: { id: websiteId },
    });

    if (!website || website.userId !== fromUserId) {
      throw new Error('网站不存在或无权操作');
    }

    return tx.website.update({
      where: { id: websiteId },
      data: { userId: toUserId },
    });
  });
}
```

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

#### 实践技能
```typescript
// JWT 认证示例
class AuthService {
  generateAccessToken(userId: string): string {
    return jwt.sign(
      { userId, type: 'access' },
      process.env.JWT_SECRET,
      { expiresIn: '15m' }
    );
  }

  generateRefreshToken(userId: string): string {
    return jwt.sign(
      { userId, type: 'refresh' },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );
  }

  verifyToken(token: string): TokenPayload {
    try {
      return jwt.verify(token, process.env.JWT_SECRET) as TokenPayload;
    } catch (error) {
      throw new Error('Token 无效或已过期');
    }
  }

  refreshTokens(refreshToken: string): { accessToken: string; refreshToken: string } {
    const payload = this.verifyToken(refreshToken);

    if (payload.type !== 'refresh') {
      throw new Error('无效的 Refresh Token');
    }

    return {
      accessToken: this.generateAccessToken(payload.userId),
      refreshToken: this.generateRefreshToken(payload.userId),
    };
  }
}
```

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

#### 实践技能
```typescript
// API 路由设计示例
const apiRouter = express.Router();

// 用户资源
apiRouter.get('/users', getUsers);
apiRouter.post('/users', createUser);
apiRouter.get('/users/:id', getUser);
apiRouter.put('/users/:id', updateUser);
apiRouter.delete('/users/:id', deleteUser);

// 网站资源
apiRouter.get('/websites', getWebsites);
apiRouter.post('/websites', createWebsite);
apiRouter.get('/websites/:id', getWebsite);
apiRouter.put('/websites/:id', updateWebsite);
apiRouter.delete('/websites/:id', deleteWebsite);

// 统计资源
apiRouter.get('/stats/overview', getOverviewStats);
apiRouter.get('/stats/trends', getTrendStats);
apiRouter.get('/stats/sources', getSourceStats);

app.use('/api/v1', apiRouter);
```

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

#### 实践技能
```typescript
// 数据处理示例
class DataCollectionService {
  async collectPageView(data: PageViewData): Promise<void> {
    const { websiteId, visitorId, url, referrer, userAgent } = data;

    const parsedUA = UAParser(userAgent);
    const geoInfo = geoip.lookup(data.ipAddress);

    await prisma.pageViewLog.create({
      data: {
        websiteId,
        visitorId,
        url,
        path: new URL(url).pathname,
        referrer,
        referrerDomain: referrer ? new URL(referrer).hostname : null,
        userAgent,
        deviceType: this.getDeviceType(parsedUA),
        os: parsedUA.os.name,
        browser: parsedUA.browser.name,
        browserVersion: parsedUA.browser.version,
        country: geoInfo?.country,
        province: geoInfo?.region,
        city: geoInfo?.city,
        visitTime: new Date(),
      },
    });
  }

  private getDeviceType(ua: UAParser.IResult): string {
    const device = ua.device.type;
    if (device === 'mobile') return 'mobile';
    if (device === 'tablet') return 'tablet';
    return 'desktop';
  }
}
```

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

#### 实践技能
```typescript
// 性能优化示例
// 前端代码分割
const Dashboard = lazy(() => import('./pages/Dashboard'));
const
const Websites = lazy(() => import('./pages/Websites'));

function App() {
  return (
    <Suspense fallback={<div>加载中...</div>}>
      <Routes>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/websites" element={<Websites />} />
      </Routes>
    </Suspense>
  );
}

// 后端缓存
class CacheService {
  async getWebsiteStats(websiteId: string, date: string): Promise<Stats> {
    const cacheKey = `stats:${websiteId}:${date}`;

    const cached = await redis.get(cacheKey);
    if (cached) {
      return JSON.parse(cached);
    }

    const stats = await this.calculateStats(websiteId, date);
    await redis.setex(cacheKey, 3600, JSON.stringify(stats));

    return stats;
  }
}
```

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

#### 实践技能
```typescript
// 调试技巧示例
// 使用 debugger 语句
function processData(data: any[]) {
  debugger; // 在此处设置断点
  return data.map(item => ({
    ...item,
    processed: true,
  }));
}

// 使用 console.log 调试
function complexCalculation(a: number, b: number): number {
  console.log('输入参数:', { a, b });
  const result = a * b + Math.sqrt(a);
  console.log('计算结果:', result);
  return result;
}

// 使用 VS Code 调试配置
// .vscode/launch.json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "node",
      "request": "launch",
      "name": "启动服务器",
      "program": "${workspaceFolder}/dist/index.js",
      "preLaunchTask": "tsc: build - tsconfig.json",
      "outFiles": ["${workspaceFolder}/dist/**/*.js"]
    }
  ]
}
```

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

#### 实践技能
```javascript
// ESLint 配置示例
// eslint.config.js
export default [
  {
    ignores: ['dist', 'node_modules', '*.config.js'],
  },
  ...js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    rules: {
      'no-console': 'warn',
      'no-unused-vars': 'error',
      'prefer-const': 'error',
      'no-var': 'error',
      'eqeqeq':': 'error',
      'curly': 'error',
    },
  },
];
```

## 5. 开发最佳实践

### 5.1 代码组织

#### 项目结构
```
src/
├── api/              # API 相关
│   ├── routes/       # 路由定义
│   ├── controllers/   # 控制器
│   ├── services/     # 业务逻辑
│   └── middleware/  # 中间件
├── components/       # React 组件
│   ├── common/       # 通用组件
│   └── features/     # 功能组件
├── hooks/           # 自定义 Hooks
├── lib/             # 工具库
├── stores/          # 状态管理
├── types/           # 类型定义
└── utils/           # 工具函数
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

// 错误处理中间件
function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: {
        code: err.code,
        message: err.message,
      },
    });
  }

  logger.error(err);
  res.status(500).json({
    error: {
      code: 'INTERNAL_ERROR',
      message: '服务器内部错误',
    },
  });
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

#### 实践技能
```typescript
// 输入验证示例
import { z } from 'zod';

const userSchema = z.object({
  name: z.string().min(1).max(100),
  email: z.string().email(),
  password: z.string().min(8).regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/),
});

function validateUser(data: unknown): User {
  return userSchema.parse(data);
}

// XSS 防护
import DOMPurify from 'dompurify';

function sanitizeHtml(html: string): string {
  return DOMPurify.sanitize(html);
}

// SQL 注入防护（使用 Prisma ORM）
async function getUserByEmail(email: string): Promise<User | null> {
  // Prisma 自动处理参数化查询，防止 SQL 注入
  return prisma.user.findUnique({
    where: { email },
  });
}
```