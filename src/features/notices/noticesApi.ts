import { request } from '@/api/client'
import type { Page } from '@/api/types'

/** 서버의 길이 제한 (Notice.MAX_TITLE_LENGTH, MAX_CONTENT_LENGTH) */
export const MAX_TITLE_LENGTH = 100
export const MAX_CONTENT_LENGTH = 5000

/** 관리자용 공지 (AdminNoticeResponse) */
export interface Notice {
  id: number
  title: string
  content: string
  /** 전체 푸시를 보낸 적이 있는지 */
  isPushed: boolean
  createdBy: { id: number; name: string }
  createdAt: string
}

export interface NoticeInput {
  title: string
  content: string
  /** true면 활동 중인 모든 회원에게 푸시를 보낸다 */
  push: boolean
}

export const noticesApi = {
  /** GET /admin/notices. 최신순 */
  list: (page: number) =>
    request<Page<Notice>>({ url: '/admin/notices', params: { page, size: 20 } }),

  /** POST /admin/notices */
  create: (input: NoticeInput) =>
    request<Notice>({ method: 'POST', url: '/admin/notices', data: input }),

  /** PATCH /admin/notices/{noticeId} */
  update: (noticeId: number, input: NoticeInput) =>
    request<Notice>({ method: 'PATCH', url: `/admin/notices/${noticeId}`, data: input }),

  /** DELETE /admin/notices/{noticeId} */
  remove: (noticeId: number) =>
    request<null>({ method: 'DELETE', url: `/admin/notices/${noticeId}` }),
}
