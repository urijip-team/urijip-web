import { request } from '@/api/client'
import type { Page } from '@/api/types'

/** 서버의 답변 최대 길이 (Inquiry.MAX_TEXT_LENGTH) */
export const MAX_ANSWER_LENGTH = 2000

export interface AdminInquiry {
  id: number
  user: { id: number; email: string; name: string }
  title: string
  content: string
  answer: string | null
  answeredBy: { id: number; name: string } | null
  answeredAt: string | null
}

export const inquiriesApi = {
  /** GET /admin/inquiries. answered를 비우면 전체 */
  search: (answered: boolean | undefined, page: number) =>
    request<Page<AdminInquiry>>({
      url: '/admin/inquiries',
      params: { answered, page, size: 20 },
    }),

  /** POST /admin/inquiries/{inquiryId}/answer. 한 번만 답변할 수 있고, 문의한 회원에게 푸시가 간다 */
  answer: (inquiryId: number, answer: string) =>
    request<AdminInquiry>({
      method: 'POST',
      url: `/admin/inquiries/${inquiryId}/answer`,
      data: { answer },
    }),
}
