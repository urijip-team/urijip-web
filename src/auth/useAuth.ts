import { useContext } from 'react'
import { AuthContext, type AuthState } from '@/auth/authContext'

export function useAuth(): AuthState {
  const auth = useContext(AuthContext)
  if (!auth) {
    throw new Error('useAuth는 AuthProvider 안에서만 쓸 수 있습니다.')
  }
  return auth
}
