import { create } from 'zustand'
import { auth } from '@/api/client'

interface User {
  id: string
  email: string
  username: string
  avatar?: string
  createdAt: string
}

interface AuthState {
  user: User | null
  token: string | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string, username: string) => Promise<void>
  logout: () => void
  checkAuth: () => Promise<void>
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: localStorage.getItem('token'),
  loading: false,

  login: async (email, password) => {
    set({ loading: true })
    try {
      const { data } = await auth.login(email, password)
      if (data.success) {
        localStorage.setItem('token', data.data.token)
        set({ user: data.data.user, token: data.data.token, loading: false })
      }
    } catch (error) {
      set({ loading: false })
      throw error
    }
  },

  register: async (email, password, username) => {
    set({ loading: true })
    try {
      const { data } = await auth.register(email, password, username)
      if (data.success) {
        localStorage.setItem('token', data.data.token)
        set({ user: data.data.user, token: data.data.token, loading: false })
      }
    } catch (error) {
      set({ loading: false })
      throw error
    }
  },

  logout: () => {
    localStorage.removeItem('token')
    set({ user: null, token: null })
  },

  checkAuth: async () => {
    const token = localStorage.getItem('token')
    if (!token) return
    
    try {
      const { data } = await auth.me()
      if (data.success) {
        set({ user: data.data, token })
      }
    } catch {
      localStorage.removeItem('token')
      set({ user: null, token: null })
    }
  }
}))