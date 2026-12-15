import { request } from '@/api/client'

export interface DailyCount {
  date: string
  count: number
}

export interface AdminStats {
  totalUsers: number
  totalFamilies: number
  pendingReports: number
  unansweredInquiries: number
  from: string
  to: string
  signupCount: number
  signups: DailyCount[]
}

export const statsApi = {
  /** GET /admin/stats. 기간을 비우면 오늘까지 7일, 최대 90일 */
  get: (from?: string, to?: string) =>
    request<AdminStats>({ url: '/admin/stats', params: { from, to } }),
}
