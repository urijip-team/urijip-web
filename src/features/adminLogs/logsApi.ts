import { request } from '@/api/client'
import type { Page } from '@/api/types'

export type AdminAction =
  | 'CHANGE_USER_STATUS'
  | 'CHANGE_FAMILY_STATUS'
  | 'HANDLE_REPORT'
  | 'ANSWER_INQUIRY'
  | 'CREATE_NOTICE'
  | 'UPDATE_NOTICE'
  | 'DELETE_NOTICE'

export type AdminLogTargetType = 'USER' | 'FAMILY' | 'REPORT' | 'INQUIRY' | 'NOTICE'

export const adminActionLabels: Record<AdminAction, string> = {
  CHANGE_USER_STATUS: '회원 상태 변경',
  CHANGE_FAMILY_STATUS: '가족 상태 변경',
  HANDLE_REPORT: '신고 처리',
  ANSWER_INQUIRY: '문의 답변',
  CREATE_NOTICE: '공지 작성',
  UPDATE_NOTICE: '공지 수정',
  DELETE_NOTICE: '공지 삭제',
}

export const targetTypeLabels: Record<AdminLogTargetType, string> = {
  USER: '회원',
  FAMILY: '가족',
  REPORT: '신고',
  INQUIRY: '문의',
  NOTICE: '공지',
}

export interface AdminLog {
  id: number
  admin: { id: number; name: string }
  action: AdminAction
  targetType: AdminLogTargetType
  targetId: number
  detail: string | null
  createdAt: string
}

export const logsApi = {
  /** GET /admin/logs. adminId를 주면 그 관리자의 기록만 */
  search: (adminId: number | undefined, page: number) =>
    request<Page<AdminLog>>({ url: '/admin/logs', params: { adminId, page, size: 20 } }),
}
