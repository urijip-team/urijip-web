import { request } from '@/api/client'
import type { Page } from '@/api/types'

export type FamilyStatus = 'ACTIVE' | 'SUSPENDED'

export interface AdminFamily {
  id: number
  name: string
  memberCount: number
  status: FamilyStatus
  createdAt: string
}

export const familiesApi = {
  /** GET /admin/families */
  list: (page: number) =>
    request<Page<AdminFamily>>({ url: '/admin/families', params: { page, size: 20 } }),

  /** PATCH /admin/families/{familyId}/status. 정지한 가족은 SOS·위치 공유·나가기·방장 위임만 쓸 수 있다 */
  changeStatus: (familyId: number, status: FamilyStatus) =>
    request<AdminFamily>({
      method: 'PATCH',
      url: `/admin/families/${familyId}/status`,
      data: { status },
    }),
}
