# 代码规范

> 本文档定义了 Web Analytics 项目的代码编写标准，所有开发人员必须遵循。

---

## 1. 通用规范

### 1.1 命名规范

#### 变量和函数命名
- 使用驼峰命名法（camelCase）
- 变量名应该具有描述性
- 避免使用缩写，除非是广泛认知的缩写

```typescript
// ✅ 好的命名
const userCount = 10;
const getUserById = (id: string) => {};
const isActive = true;

// ❌ 不好的命名
const uc = 10;
const getUsrById = (id: string) => {};
const flag = true;
```

#### 常量命名
- 使用大写字母和下划线（UPPER_SNAKE_CASE）
- 常量应该使用 `const` 声明

```typescript
// ✅ 好的命名
const MAX_RETRY_COUNT = 3;
const API_BASE_URL = 'https://api.example.com';

// ❌ 不好的命名
const maxRetryCount = 3;
const apiBaseUrl = 'https://api.example.com';
```

#### 类和接口命名
- 使用帕斯卡命名法（PascalCase）
- 接口名以 `I` 开头（可选，根据团队约定）

```typescript
// ✅ 好的命名
class UserService {}
interface IUser {}
type UserStatus = 'active' | 'inactive';

// ❌ 不好的命名
class userService {}
interface user {}
```

#### 文件命名
- 使用小写字母和连字符（kebab-case）
- 组件文件使用 PascalCase

```typescript
// ✅ 好的文件命名
// user-service.ts
// UserProfile.tsx
// api-client.ts

// ❌ 不好的文件命名
// userService.ts
// userprofile.tsx
// ApiClient.ts
```

### 1.2 代码格式

#### 缩进
- 使用 2 个空格缩进
- 不使用制表符（Tab）

#### 行长度
- 每行代码不超过 100 个字符
- 超过限制时应该换行

#### 空行
- 函数之间保留一个空行
- 逻辑块之间保留一个空行
- 文件末尾保留一个空行

#### 分号
- 始终使用分号

```typescript
// ✅ 好的代码
const name = 'John';
function greet() {
  console.log('Hello');
}

// ❌ 不好的代码
const name = 'John'
function greet() {
  console.log('Hello')
}
```

### 1.3 注释规范

#### 单行注释
- 使用 `//` 进行单行注释
- 注释应该解释"为什么"而不是"是什么"

```typescript
// 使用缓存减少数据库查询
const cachedData = cache.get(key);
```

#### 多行注释
- 使用 `/* */` 进行多行注释
- 用于复杂的逻辑说明

```typescript
/*
 * 这个函数处理用户认证流程
 * 1. 验证用户凭证
 * 2. 生成 JWT token
 * 3. 返回用户信息
 */
function authenticateUser(credentials: Credentials) {}
```

#### JSDoc 注释
- 为公共函数和类添加 JSDoc 注释
- 包含参数说明和返回值说明

```typescript
/**
 * 根据用户 ID 获取用户信息
 * @param userId - 用户 ID
 * @returns 用户信息对象
 * @throws {Error} 当用户不存在时抛出错误
 */
function getUserById(userId: string): Promise<User> {}
```

---

## 2. TypeScript 规范

### 2.1 类型定义

#### 基本类型
- 优先使用 TypeScript 基本类型
- 避免使用 `any` 类型

```typescript
// ✅ 好的类型定义
const count: number = 10;
const name: string = 'John';
const isActive: boolean = true;
const data: unknown = getData();

// ❌ 不好的类型定义
const count = 10;
const name = 'John';
const data: any = getData();
```

#### 接口和类型别名
- 对象类型使用 `interface`
- 联合类型和交叉类型使用 `type`

```typescript
// ✅ 好的类型定义
interface User {
  id: string;
  name: string;
  email: string;
}

type UserStatus = 'active' | 'inactive' | 'pending';
type UserWithStatus = User & { status: UserStatus };

// ❌ 不好的类型定义
type User = {
  id: string;
  name: string;
  email: string;
};
```

#### 泛型
- 合理使用泛型提高代码复用性
- 泛型参数应该具有描述性

```typescript
// ✅ 好的泛型使用
function createArray<T>(length: number, value: T): T[] {
  return Array(length).fill(value);
}

// ❌ 不好的泛型使用
function createArray<T>(length: number, value: any): any[] {
  return Array(length).fill(value);
}
```

### 2.2 类型断言

#### 类型断言
- 优先使用 `as` 进行类型断言
- 避免过度使用类型断言

```typescript
// ✅ 好的类型断言
const element = document.getElementById('app') as HTMLElement;

// ❌ 不好的类型断言
const element = <HTMLElement>document.getElementById('app');
```

#### 类型守卫
- 使用类型守卫进行类型检查
- 避免使用类型断言

```typescript
// ✅ 好的类型守卫
function isUser(obj: unknown): obj is User {
  return typeof obj === 'object' && obj !== null && 'id' in obj;
}

if (isUser(data)) {
  console.log(data.name);
}

// ❌ 不好的类型断言
if (data) {
  console.log((data as User).name);
}
```

---

## 3. React 规范

### 3.1 组件定义

#### 函数组件
- 使用函数组件而不是类组件
- 使用 TypeScript 定义 Props 类型

```typescript
// ✅ 好的组件定义
interface UserCardProps {
  user: User;
  onEdit: (user: User) => void;
}

function UserCard({ user, onEdit }: UserCardProps) {
  return (
    <div className="user-card">
      <h2>{user.name}</h2>
      <button onClick={() => onEdit(user)}>编辑</button>
    </div>
  );
}

// ❌ 不好的组件定义
const UserCard = ({ user, onEdit }: any) { // 缺少类型定义
  return (
    <div className="user-card">
      <h2>{user.name}</h2>
      <button onClick={() => onEdit(user)}>编辑</button>
    </div>
  );
};
```

### 3.2 Hooks 使用

#### Hooks 规则
- 只在函数组件或自定义 Hooks 中调用 Hooks
- 只在组件顶层调用 Hooks
- 不要在循环、条件或嵌套函数中调用 Hooks

```typescript
// ✅ 好的 Hooks 使用
function UserProfile() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchUser().then(setUser);
  }, []);

  return <div>{user?.name}</div>;
}

// ❌ 不好的 Hooks 使用
function UserProfile() {
  const [user, setUser] = useState<User | null>(null);

  if (user) {
    const [loading, setLoading] = useState(false); // 错误：在条件中使用 Hook
  }

  return <div>{user?.name}</div>;
}
```

#### 自定义 Hooks
- 自定义 Hooks 应该以 `use` 开头
- 返回值应该具有描述性

```typescript
// ✅ 好的自定义 Hook
function useUser(userId: string) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    fetchUserById(userId)
      .then(setUser)
      .finally(() => setLoading(false));
  }, [userId]);

  return { user, loading };
}

// ❌ 不好的自定义 Hook
function getUser(userId: string) { // 应该以 use 开头
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    fetchUserById(userId).then(setUser);
  }, [userId]);

  return user;
}
```

### 3.3 JSX 规范

#### JSX 格式
- 使用多行格式编写 JSX
- 属性应该对齐

```typescript
// ✅ 好的 JSX 格式
function UserCard({ user }: UserCardProps) {
  return (
    <div className="user-card">
      <h2 className="user-name">{user.name}</h2>
      <p className="user-email">{user.email}</p>
      <button
        type="button"
        className="edit-button"
        onClick={() => handleEdit(user)}
      >
        编辑
      </button>
    </div>
  );
}

// ❌ 不好的 JSX 格式
function UserCard({ user }: UserCardProps) {
  return <div className="user-card"><h2 className="user-name">{user.name}</h2><p className="user-email">{user.email}</p><button type="button" className="edit-button" onClick={() => handleEdit(user)}>编辑</button></div>;
}
```

#### 条件渲染
- 使用条件运算符进行条件渲染
- 避免在 JSX 中使用复杂的逻辑

```typescript
// ✅ 好的条件渲染
function UserCard({ user }: UserCardProps) {
  return (
    <div className="user-card">
      {user ? (
        <UserProfile user={user} />
      ) : (
        <div className="loading">加载中...</div>
      )}
    </div>
  );
}

// ❌ 不好的条件渲染
function UserCard({ user }: UserCardProps) {
  return (
    <div className="user-card">
      {user && <UserProfile user={user} />}
      {!user && <div className="loading">加载中...</div>}
    </div>
  );
}
```

---

## 4. 错误处理

### 4.1 错误处理原则

#### Try-Catch 使用
- 对可能抛出错误的代码使用 try-catch
- 捕获错误后应该进行适当的处理

```typescript
// ✅ 好的错误处理
async function fetchUserData(userId: string): Promise<User> {
  try {
    const response = await fetch(`/api/users/${userId}`);
    if (!response.ok) {
      throw new Error('获取用户数据失败');
    }
    return await response.json();
  } catch (error) {
    console.error('获取用户数据时出错:', error);
    throw error;
  }
}

// ❌ 不好的错误处理
async function fetchUserData(userId: string): Promise<User> {
  const response = await fetch(`/api/users/${userId}`);
  return await response.json(); // 没有错误处理
}
```

#### 错误类型
- 使用自定义错误类型
- 错误信息应该具有描述性

```typescript
// ✅ 好的错误类型
class ValidationError extends Error {
  constructor(message: string, public field: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

class NotFoundError extends Error {
  constructor(resource: string, id: string) {
    super(`${resource} with id ${id} not found`);
    this.name = 'NotFoundError';
  }
}

// ❌ 不好的错误类型
throw new Error('Something went wrong'); // 错误信息不够具体
```

---

## 5. 性能优化

### 5.1 性能优化原则

#### 避免不必要的渲染
- 使用 `useMemo` 缓存计算结果
- 使用 `useCallback` 缓存函数

```typescript
// ✅ 好的性能优化
function UserList({ users }: UserListProps) {
  const sortedUsers = useMemo(
    () => users.sort((a, b) => a.name.localeCompare(b.name)),
    [users]
  );

  const handleEdit = useCallback((user: User) => {
    console.log('编辑用户:', user);
  }, []);

  return (
    <ul>
      {sortedUsers.map((user) => (
        <li key={user.id}>
          <UserCard user={user} onEdit={handleEdit} />
        </li>
      ))}
    </ul>
  );
}

// ❌ 不好的性能优化
function UserList({ users }: UserListProps) {
  const sortedUsers = users.sort((a, b) => a.name.localeCompare(b.name)); // 每次渲染都重新计算

  const handleEdit = (user: User) => { // 每次渲染都创建新的函数
    console.log('编辑用户:', user);
  };

  return (
    <ul>
      {sortedUsers.map((user) => (
        <li key={user.id}>
          <UserCard user={user} onEdit={handleEdit} />
        </li>
      ))}
    </ul>
  );
}
```

#### 列表渲染优化
- 为列表项提供唯一的 key
- 避免在渲染中进行复杂计算

```typescript
// ✅ 好的列表渲染
function UserList({ users }: UserListProps) {
  return (
    <ul>
      {users.map((user) => (
        <li key={user.id}>
          <UserCard user={user} />
        </li>
      ))}
    </ul>
  );
}

// ❌ 不好的列表渲染
function UserList({ users }: UserListProps) {
  return (
    <ul>
      {users.map((user, index) => ( // 使用索引作为 key
        <li key={index}>
          <UserCard user={user} />
        </li>
      ))}
    </ul>
  );
}
```

---

## 6. 安全规范

### 6.1 安全原则

#### 输入验证
- 对所有用户输入进行验证
- 使用 TypeScript 类型系统进行类型检查

```typescript
// ✅ 好的输入验证
function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

function createUser(email: string, password: string): User {
  if (!validateEmail(email)) {
    throw new ValidationError('邮箱格式不正确', 'email');
  }

  if (password.length < 8) {
    throw new ValidationError('密码长度不能少于8位', 'password');
  }

  return { id: generateId(), email, password: hashPassword(password) };
}

// ❌ 不好的输入验证
function createUser(email: string, password: string): User {
  return { id: generateId(), email, password }; // 没有验证
}
```

#### 敏感数据处理
- 不要在日志中记录敏感信息
- 不要在客户端存储敏感信息

```typescript
// ✅ 好的敏感数据处理
function authenticateUser(credentials: Credentials): Promise<AuthResult> {
  try {
    const result = await authService.login(credentials);
    console.log('用户登录成功:', { userId: result.userId }); // 不记录密码
    return result;
  } catch (error) {
    console.error('用户登录失败:', error.message); // 不记录敏感信息
    throw error;
  }
}

// ❌ 不好的敏感数据处理
function authenticateUser(credentials: Credentials): Promise<AuthResult> {
  try {
    const result = await authService.login(credentials);
    console.log('用户登录成功:', credentials); // 记录了敏感信息
    return result;
  } catch (error) {
    console.error('用户登录失败:', credentials); // 记录了敏感信息
    throw error;
  }
}
```

---

## 7. 代码审查清单

在提交代码之前，请检查以下项目：

- [ ] 代码符合命名规范
- [ ] 代码格式正确
- [ ] 添加了必要的注释
- [ ] 添加了 JSDoc 注释（公共函数）
- [ ] 使用了 TypeScript 类型
- [ ] 没有使用 `any` 类型
- [ ] 错误处理正确
- [ ] 性能优化合理
- [ ] 安全性考虑充分
- [ ] 测试覆盖充分
