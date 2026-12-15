import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import LogsPage from '@/features/adminLogs/LogsPage'
import { logsApi } from '@/features/adminLogs/logsApi'
import { renderPage } from '@/test/render'

vi.mock('@/features/adminLogs/logsApi', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/features/adminLogs/logsApi')>()),
  logsApi: { search: vi.fn() },
}))

describe('LogsPage', () => {
  beforeEach(() => {
    vi.mocked(logsApi.search).mockResolvedValue({
      content: [
        {
          id: 1,
          admin: { id: 99, name: '운영자' },
          action: 'HANDLE_REPORT',
          targetType: 'REPORT',
          targetId: 21,
          detail: 'DELETE_PHOTO',
          createdAt: '2026-12-12T09:00:00+09:00',
        },
      ],
      page: 0,
      size: 20,
      totalElements: 1,
      totalPages: 1,
    })
  })

  it('작업과 대상을 한국어로 보여 준다', async () => {
    renderPage(<LogsPage />)

    expect(await screen.findByText('신고 처리')).toBeInTheDocument()
    expect(screen.getByText('신고 #21')).toBeInTheDocument()
    expect(screen.getByText('DELETE_PHOTO')).toBeInTheDocument()
  })

  it('관리자 ID로 걸러 본다', async () => {
    renderPage(<LogsPage />)
    await screen.findByText('신고 처리')

    await userEvent.type(screen.getByLabelText('관리자 ID'), '99')
    await userEvent.click(screen.getByRole('button', { name: '보기' }))

    expect(logsApi.search).toHaveBeenLastCalledWith(99, 0)
  })
})
