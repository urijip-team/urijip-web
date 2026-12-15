import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import ReportsPage from '@/features/reports/ReportsPage'
import { reportsApi, type AdminReport } from '@/features/reports/reportsApi'
import { renderPage } from '@/test/render'

vi.mock('@/features/reports/reportsApi', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/features/reports/reportsApi')>()),
  reportsApi: { search: vi.fn(), handle: vi.fn() },
}))

const base = {
  reason: '부적절한 사진',
  status: 'PENDING',
  reporter: { id: 2, email: 'dad@urijip.com', name: '아빠' },
  handledBy: null,
  createdAt: '2026-12-10T12:00:00+09:00',
} as const

const photoReport: AdminReport = {
  ...base,
  id: 21,
  targetType: 'PHOTO',
  targetId: 5,
  targetUser: null,
  targetPhoto: { id: 5, thumbnailUrl: 'https://s3/thumb.jpg', imageUrl: 'https://s3/image.jpg' },
}

const deletedUserReport: AdminReport = {
  ...base,
  id: 22,
  reason: '욕설',
  targetType: 'USER',
  targetId: 9,
  targetUser: null,
  targetPhoto: null,
}

describe('ReportsPage', () => {
  beforeEach(() => {
    vi.mocked(reportsApi.search).mockResolvedValue({
      content: [photoReport, deletedUserReport],
      page: 0,
      size: 20,
      totalElements: 2,
      totalPages: 1,
    })
    vi.spyOn(window, 'confirm').mockReturnValue(true)
  })

  it('처음에는 대기 중인 신고를 불러온다', async () => {
    renderPage(<ReportsPage />)

    expect(await screen.findByText('부적절한 사진')).toBeInTheDocument()
    expect(reportsApi.search).toHaveBeenCalledWith('PENDING', 0)
  })

  it('대상 종류에 맞는 처리만 보여 준다', async () => {
    renderPage(<ReportsPage />)

    const photoRow = (await screen.findByText('부적절한 사진')).closest('tr')!
    const userRow = screen.getByText('욕설').closest('tr')!

    expect(within(photoRow).getByAltText('신고된 사진 #5')).toBeInTheDocument()
    expect(within(photoRow).getByRole('button', { name: '사진 삭제' })).toBeInTheDocument()
    expect(within(photoRow).queryByRole('button', { name: '회원 정지' })).not.toBeInTheDocument()
    expect(within(userRow).getByText('회원 #9 (없음)')).toBeInTheDocument()
    expect(within(userRow).getByRole('button', { name: '회원 정지' })).toBeInTheDocument()
  })

  it('처리하면 서버에 보내고 목록을 다시 불러온다', async () => {
    vi.mocked(reportsApi.handle).mockResolvedValue({ ...photoReport, status: 'DONE' })
    renderPage(<ReportsPage />)

    const photoRow = (await screen.findByText('부적절한 사진')).closest('tr')!
    await userEvent.click(within(photoRow).getByRole('button', { name: '사진 삭제' }))

    expect(reportsApi.handle).toHaveBeenCalledWith(21, 'DELETE_PHOTO')
    expect(reportsApi.search).toHaveBeenCalledTimes(2)
  })
})
