import { createContext } from 'react'
import type { AdminInfo } from '@/auth/authApi'

export interface AuthState {
  admin: AdminInfo | null
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
}

export const AuthContext = createContext<AuthState | null>(null)
