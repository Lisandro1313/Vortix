import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface User {
  username: string
  fullName: string
  email: string
  role: 'admin' | 'technician' | 'operator'
}

interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  login: (username: string, password: string) => Promise<boolean>
  logout: () => void
  initialize: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,

      login: async (username: string, password: string) => {
        try {
          const response = await fetch('http://localhost:3001/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password }),
          })

          const data = await response.json()

          if (data.success) {
            set({
              user: data.user,
              token: data.token,
              isAuthenticated: true,
            })
            return true
          }
          return false
        } catch (error) {
          console.error('Login error:', error)
          return false
        }
      },

      logout: () => {
        set({
          user: null,
          token: null,
          isAuthenticated: false,
        })
      },

      initialize: () => {
        const stored = localStorage.getItem('auth-storage')
        if (stored) {
          const { state } = JSON.parse(stored)
          if (state.token) {
            set({
              user: state.user,
              token: state.token,
              isAuthenticated: true,
            })
          }
        }
      },
    }),
    {
      name: 'auth-storage',
    }
  )
)
