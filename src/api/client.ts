import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api'

const client = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
})

client.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export const auth = {
  login: (email: string, password: string) => client.post('/auth/login', { email, password }),
  register: (email: string, password: string, username: string) => 
    client.post('/auth/register', { email, password, username }),
  me: () => client.get('/auth/me'),
  logout: () => client.post('/auth/logout')
}

export const websites = {
  list: () => client.get('/websites'),
  create: (data: { name: string; domain: string; description?: string }) => 
    client.post('/websites', data),
  get: (id: string) => client.get(`/websites/${id}`),
  update: (id: string, data: { name?: string; domain?: string; description?: string; status?: string }) =>
    client.put(`/websites/${id}`, data),
  delete: (id: string) => client.delete(`/websites/${id}`),
  getCode: (id: string) => client.get(`/websites/${id}/code`)
}

export const stats = {
  overview: (siteId: string, period?: string) => 
    client.get(`/stats/overview/${siteId}`, { params: { period } }),
  trend: (siteId: string, period?: string) => 
    client.get(`/stats/trend/${siteId}`, { params: { period } }),
  sources: (siteId: string, period?: string) => 
    client.get(`/stats/sources/${siteId}`, { params: { period } }),
  devices: (siteId: string, period?: string) => 
    client.get(`/stats/devices/${siteId}`, { params: { period } }),
  browsers: (siteId: string, period?: string) => 
    client.get(`/stats/browsers/${siteId}`, { params: { period } }),
  os: (siteId: string, period?: string) => 
    client.get(`/stats/os/${siteId}`, { params: { period } }),
  pages: (siteId: string, period?: string, limit?: number) => 
    client.get(`/stats/pages/${siteId}`, { params: { period, limit } })
}

export const collect = {
  getScript: (code: string) => client.get(`/collect/script/${code}`, { responseType: 'text' })
}

export const exportApi = {
  overview: (siteId: string, period?: string) => 
    client.get(`/export/overview/${siteId}`, { params: { period }, responseType: 'blob' }),
  sources: (siteId: string, period?: string) => 
    client.get(`/export/sources/${siteId}`, { params: { period }, responseType: 'blob' }),
  pages: (siteId: string, period?: string) => 
    client.get(`/export/pages/${siteId}`, { params: { period }, responseType: 'blob' })
}

export default client