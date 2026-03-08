// 添加TextEncoder polyfill
if (typeof TextEncoder === 'undefined') {
  global.TextEncoder = require('util').TextEncoder;
}

if (typeof TextDecoder === 'undefined') {
  global.TextDecoder = require('util').TextDecoder;
}

// Mock ResizeObserver
if (typeof ResizeObserver === 'undefined') {
  global.ResizeObserver = class {
    constructor(callback) {}
    observe() {}
    unobserve() {}
    disconnect() {}
  };
}

import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import '@testing-library/jest-dom'
import { BrowserRouter as Router, MemoryRouter } from 'react-router-dom'
import { useAuthStore } from '@/stores/auth'
import Login from '@/pages/Login'
import Dashboard from '@/pages/Dashboard'
import Stats from '@/pages/Stats'

// Mock the auth store
const mockUseAuthStore = jest.fn();

// Mock useParams
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useParams: jest.fn().mockReturnValue({ siteId: '1' })
}));

// Mock modules
jest.mock('@/api/client', () => ({
  auth: {
    login: jest.fn(),
    register: jest.fn(),
    me: jest.fn()
  },
  websites: {
    list: jest.fn().mockResolvedValue({
      data: {
        success: true,
        data: [
          {
            id: '1',
            name: 'Test Website',
            domain: 'test.com',
            trackingCode: 'test-code-123',
            status: 'active',
            createdAt: '2023-01-01T00:00:00.000Z'
          }
        ]
      }
    }),
    get: jest.fn().mockResolvedValue({
      data: {
        success: true,
        data: {
          id: '1',
          name: 'Test Website',
          domain: 'test.com',
          trackingCode: 'test-code-123',
          status: 'active',
          createdAt: '2023-01-01T00:00:00.000Z'
        }
      }
    })
  },
  stats: {
    overview: jest.fn().mockResolvedValue({
      data: {
        success: true,
        data: {
          pv: 100,
          uv: 50,
          visits: 30,
          avgDuration: 120,
          bounceRate: 40,
          period: 'today'
        }
      }
    }),
    trend: jest.fn().mockResolvedValue({
      data: {
        success: true,
        data: []
      }
    }),
    sources: jest.fn().mockResolvedValue({
      data: {
        success: true,
        data: []
      }
    }),
    devices: jest.fn().mockResolvedValue({
      data: {
        success: true,
        data: []
      }
    }),
    browsers: jest.fn().mockResolvedValue({
      data: {
        success: true,
        data: []
      }
    }),
    pages: jest.fn().mockResolvedValue({
      data: {
        success: true,
        data: []
      }
    })
  },
  exportApi: {
    overview: jest.fn(),
    sources: jest.fn(),
    pages: jest.fn()
  }
}));

jest.mock('@/stores/auth', () => ({
  useAuthStore: () => mockUseAuthStore()
}));

describe('Frontend Component Tests', () => {
  describe('Login Component', () => {
    beforeEach(() => {
      mockUseAuthStore.mockReturnValue({
        user: null,
        token: null,
        loading: false,
        login: jest.fn(),
        register: jest.fn(),
        logout: jest.fn(),
        checkAuth: jest.fn()
      });
    });

    test('renders login form', () => {
      render(
        <Router>
          <Login />
        </Router>
      );
      
      expect(screen.getByPlaceholderText('请输入邮箱')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('请输入密码')).toBeInTheDocument();
      expect(screen.getByText('登录')).toBeInTheDocument();
    });

    test('submits login form', async () => {
      // 创建一个mock函数
      const mockLogin = jest.fn().mockResolvedValue({});
      
      // 设置mock返回值
      mockUseAuthStore.mockReturnValue({
        user: null,
        token: null,
        loading: false,
        login: mockLogin,
        register: jest.fn(),
        logout: jest.fn(),
        checkAuth: jest.fn()
      });

      render(
        <Router>
          <Login />
        </Router>
      );

      // 模拟用户输入
      fireEvent.change(screen.getByPlaceholderText('请输入邮箱'), { target: { value: 'test@example.com' } });
      fireEvent.change(screen.getByPlaceholderText('请输入密码'), { target: { value: 'password123' } });
      fireEvent.click(screen.getByText('登录'));

      // 验证登录函数是否被调用
      await waitFor(() => {
        expect(mockLogin).toHaveBeenCalledWith('test@example.com', 'password123');
      });
    });
  });

  describe('Dashboard Component', () => {
    beforeEach(() => {
      mockUseAuthStore.mockReturnValue({
        user: { id: '1', username: 'testuser', email: 'test@example.com' },
        token: 'test-token',
        loading: false,
        login: jest.fn(),
        register: jest.fn(),
        logout: jest.fn(),
        checkAuth: jest.fn()
      });
    });

    test('renders dashboard with stats', async () => {
      render(
        <Router>
          <Dashboard />
        </Router>
      );

      // 等待组件加载完成
      await waitFor(() => {
        expect(screen.getByText('网站分析')).toBeInTheDocument();
      });
      expect(screen.getByText('浏览量 (PV)')).toBeInTheDocument();
      expect(screen.getByText('访客数 (UV)')).toBeInTheDocument();
    });
  });

  describe('Stats Component', () => {
    beforeEach(() => {
      mockUseAuthStore.mockReturnValue({
        user: { id: '1', username: 'testuser', email: 'test@example.com' },
        token: 'test-token',
        loading: false,
        login: jest.fn(),
        register: jest.fn(),
        logout: jest.fn(),
        checkAuth: jest.fn()
      });
    });

    test('renders stats page', async () => {
      render(
        <Router>
          <Stats />
        </Router>
      );

      // 等待组件加载完成
      await waitFor(() => {
        expect(screen.getByText(/数据统计/)).toBeInTheDocument();
      });
      expect(screen.getByText('今日')).toBeInTheDocument();
      expect(screen.getByText('昨日')).toBeInTheDocument();
      expect(screen.getByText('本周')).toBeInTheDocument();
      expect(screen.getByText('本月')).toBeInTheDocument();
    });

    test('renders export button', async () => {
      render(
        <Router>
          <Stats />
        </Router>
      );

      // 等待组件加载完成
      await waitFor(() => {
        expect(screen.getByText('导出数据')).toBeInTheDocument();
      });
    });
  });
})
