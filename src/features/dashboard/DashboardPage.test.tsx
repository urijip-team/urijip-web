import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import DashboardPage from '@/features/dashboard/DashboardPage'
import { statsApi } from '@/features/dashboard/statsApi'
import { renderPage } from '@/test/render'

vi.mock('@/features/dashboard/statsApi', () => ({ statsApi: { get: vi.fn() } }))

describe('DashboardPage', () => {
  beforeEach(() => {
    // 서울 2026-12-15 00:30 (UTC로는 전날)
    vi.useFakeTimers({ now: new Date('2026-12-14T15:30:00Z'), toFake: ['Date'] })
    vi.mocked(statsApi.get).mockResolvedValue({
      totalUsers: 1234,
      totalFamilies: 300,
      pendingReports: 2,
      unansweredInquiries: 5,
      from: '2026-12-09',
      to: '2026-12-15',
      signupCount: 3,
      signups: [
        { date: '2026-12-14', count: 1 },
        { date: '2026-12-15', count: 2 },
      ],
    })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('운영 현황과 가입자 수를 보여 준다', async () => {
    renderPage(<DashboardPage />)

    expect(await screen.findByText('1,234')).toBeInTheDocument()
    expect(screen.getByText('처리 대기 신고').closest('a')).toHaveAttribute('href', '/reports')
    expect(screen.getByText(/가입자 3명/)).toBeInTheDocument()
    expect(screen.getByLabelText('2026-12-15 2명')).toBeInTheDocument()
  })

  it('서울 날짜 기준으로 기간을 정해 불러온다', async () => {
    renderPage(<DashboardPage />)
    await screen.findByText('1,234')

    expect(statsApi.get).toHaveBeenCalledWith('2026-12-09', '2026-12-15')

    await userEvent.click(screen.getByRole('button', { name: '30일' }))

    expect(statsApi.get).toHaveBeenLastCalledWith('2026-11-16', '2026-12-15')
  })
})
