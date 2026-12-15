import { request } from '@/api/client'
import type { Page } from '@/api/types'

export type UserStatus = 'ACTIVE' | 'SUSPENDED' | 'WITHDRAWN'

export const userStatusLabels: Record<UserStatus, string> = {
  ACTIVE: '활동',
  SUSPENDED: '정지',
  WITHDRAWN: '탈퇴',
}

export interface AdminUser {
  id: number
  email: string
  name: string
  status: UserStatus
  createdAt: string
}

export interface AdminUserDetail extends AdminUser {
  profileImageUrl: string | null
  birthday: string | null
  statusMessage: string | null
  family: { id: number; name: string } | null
  reportCount: number
  reports: {
    id: number
    targetType: 'USER' | 'PHOTO'
    targetId: number
    reason: string
    status: 'PENDING' | 'DONE' | 'REJECTED'
    createdAt: string
  }[]
}

export interface UserSearch {
  keyword?: string
  status?: UserStatus
  page: number
}

export const usersApi = {
  /** GET /admin/users. keyword는 이메일이나 이름의 일부 */
  search: ({ keyword, status, page }: UserSearch) =>
    request<Page<AdminUser>>({
      url: '/admin/users',
      params: { keyword: keyword || undefined, status, page, size: 20 },
    }),

  /** GET /admin/users/{userId} */
  get: (userId: number) => request<AdminUserDetail>({ url: `/admin/users/${userId}` }),

  /** PATCH /admin/users/{userId}/status. 탈퇴(WITHDRAWN)로는 바꿀 수 없다 */
  changeStatus: (userId: number, status: Exclude<UserStatus, 'WITHDRAWN'>) =>
    request<AdminUserDetail>({
      method: 'PATCH',
      url: `/admin/users/${userId}/status`,
      data: { status },
    }),
}
