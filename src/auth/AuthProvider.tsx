import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { onSessionExpired } from '@/api/client'
import { authApi, type AdminInfo } from '@/auth/authApi'
import { tokenStorage } from '@/auth/tokenStorage'
import { AuthContext } from '@/auth/authContext'

const ADMIN_KEY = 'urijip.admin'

function loadAdmin(): AdminInfo | null {
  const saved = localStorage.getItem(ADMIN_KEY)
  return saved && tokenStorage.getAccessToken() ? (JSON.parse(saved) as AdminInfo) : null
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [admin, setAdmin] = useState<AdminInfo | null>(loadAdmin)

  const clear = useCallback(() => {
    tokenStorage.clear()
    localStorage.removeItem(ADMIN_KEY)
    setAdmin(null)
  }, [])

  // 토큰 재발급까지 실패하면 로그아웃 상태로 돌린다.
  useEffect(() => onSessionExpired(clear), [clear])

  const login = useCallback(async (email: string, password: string) => {
    const { accessToken, refreshToken, admin } = await authApi.login(email, password)
    tokenStorage.save({ accessToken, refreshToken })
    localStorage.setItem(ADMIN_KEY, JSON.stringify(admin))
    setAdmin(admin)
  }, [])

  const logout = useCallback(async () => {
    const refreshToken = tokenStorage.getRefreshToken()
    try {
      if (refreshToken) {
        await authApi.logout(refreshToken)
      }
    } finally {
      clear()
    }
  }, [clear])

  const value = useMemo(() => ({ admin, login, logout }), [admin, login, logout])
  return <AuthContext value={value}>{children}</AuthContext>
}
