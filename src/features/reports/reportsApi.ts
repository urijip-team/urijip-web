import { request } from '@/api/client'
import type { Page } from '@/api/types'
import type { AdminUser } from '@/features/users/usersApi'

export type ReportStatus = 'PENDING' | 'DONE' | 'REJECTED'
export type ReportTargetType = 'USER' | 'PHOTO'
export type ReportAction = 'DELETE_PHOTO' | 'SUSPEND_USER' | 'REJECT'

export const reportStatusLabels: Record<ReportStatus, string> = {
  PENDING: '대기',
  DONE: '처리 완료',
  REJECTED: '반려',
}

export const reportActionLabels: Record<ReportAction, string> = {
  DELETE_PHOTO: '사진 삭제',
  SUSPEND_USER: '회원 정지',
  REJECT: '반려',
}

/** 대상 종류마다 할 수 있는 처리. 사진 신고는 사진 삭제, 회원 신고는 회원 정지, 둘 다 반려할 수 있다 */
export const reportActionsFor: Record<ReportTargetType, ReportAction[]> = {
  PHOTO: ['DELETE_PHOTO', 'REJECT'],
  USER: ['SUSPEND_USER', 'REJECT'],
}

export interface AdminReport {
  id: number
  targetType: ReportTargetType
  targetId: number
  /** 회원 신고의 대상. 대상이 지워졌으면 null */
  targetUser: AdminUser | null
  /** 사진 신고의 대상. 사진이 지워졌으면 null */
  targetPhoto: { id: number; thumbnailUrl: string; imageUrl: string } | null
  reason: string
  status: ReportStatus
  reporter: { id: number; email: string; name: string }
  handledBy: { id: number; name: string } | null
  createdAt: string
}

export const reportsApi = {
  /** GET /admin/reports */
  search: (status: ReportStatus | undefined, page: number) =>
    request<Page<AdminReport>>({ url: '/admin/reports', params: { status, page, size: 20 } }),

  /** PATCH /admin/reports/{reportId}. 대기 중인 신고만 처리할 수 있다 */
  handle: (reportId: number, action: ReportAction) =>
    request<AdminReport>({ method: 'PATCH', url: `/admin/reports/${reportId}`, data: { action } }),
}
