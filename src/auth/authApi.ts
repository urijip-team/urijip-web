import { request } from '@/api/client'

export type AdminLevel = 'SUPER' | 'NORMAL'

export interface AdminInfo {
  id: number
  name: string
  adminLevel: AdminLevel
}

export interface AdminLoginResponse {
  accessToken: string
  refreshToken: string
  admin: AdminInfo
}

export const authApi = {
  /** POST /admin/auth/login */
  login: (email: string, password: string) =>
    request<AdminLoginResponse>({
      method: 'POST',
      url: '/admin/auth/login',
      data: { email, password },
    }),

  /** POST /api/auth/logout */
  logout: (refreshToken: string) =>
    request<null>({ method: 'POST', url: '/api/auth/logout', data: { refreshToken } }),
}
