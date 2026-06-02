import { create } from 'zustand'
import { authApi } from '@/lib/api'

interface AuthState {
  token: string | null
  username: string | null
  isAuthenticated: boolean
  login: (username: string, password: string) => Promise<void>
  register: (email: string, username: string, password: string) => Promise<void>
  logout: () => void
  init: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  username: null,
  isAuthenticated: false,

  init: () => {
    const token = localStorage.getItem('token')
    const username = localStorage.getItem('username')
    if (token && username) {
      set({ token, username, isAuthenticated: true })
    }
  },

  login: async (username, password) => {
    const res = await authApi.login(username, password)
    const { access_token, username: uname } = res.data
    localStorage.setItem('token', access_token)
    localStorage.setItem('username', uname)
    set({ token: access_token, username: uname, isAuthenticated: true })
  },

  register: async (email, username, password) => {
    const res = await authApi.register(email, username, password)
    const { access_token, username: uname } = res.data
    localStorage.setItem('token', access_token)
    localStorage.setItem('username', uname)
    set({ token: access_token, username: uname, isAuthenticated: true })
  },

  logout: () => {
    localStorage.removeItem('token')
    localStorage.removeItem('username')
    set({ token: null, username: null, isAuthenticated: false })
  },
}))
