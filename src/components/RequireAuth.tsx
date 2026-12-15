import type { ReactNode } from 'react'
import { Navigate } from 'react-router'
import { useAuth } from '@/auth/useAuth'

/** 로그인하지 않았으면 로그인 화면으로 보낸다. */
export default function RequireAuth({ children }: { children: ReactNode }) {
  const { admin } = useAuth()
  return admin ? children : <Navigate to="/login" replace />
}
