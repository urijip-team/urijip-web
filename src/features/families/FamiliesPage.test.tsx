import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import FamiliesPage from '@/features/families/FamiliesPage'
import { familiesApi } from '@/features/families/familiesApi'
import { renderPage } from '@/test/render'

vi.mock('@/features/families/familiesApi', () => ({
  familiesApi: { list: vi.fn(), changeStatus: vi.fn() },
}))

describe('FamiliesPage', () => {
  beforeEach(() => {
    vi.mocked(familiesApi.list).mockResolvedValue({
      content: [
        {
          id: 3,
          name: '우리 가족',
          memberCount: 4,
          status: 'ACTIVE',
          createdAt: '2026-12-01T09:00:00+09:00',
        },
      ],
      page: 0,
      size: 20,
      totalElements: 1,
      totalPages: 1,
    })
    vi.spyOn(window, 'confirm').mockReturnValue(true)
  })

  it('가족 목록을 보여 주고, 정지를 누르면 SUSPENDED로 바꾼다', async () => {
    vi.mocked(familiesApi.changeStatus).mockResolvedValue({
      id: 3,
      name: '우리 가족',
      memberCount: 4,
      status: 'SUSPENDED',
      createdAt: '2026-12-01T09:00:00+09:00',
    })
    renderPage(<FamiliesPage />)

    expect(await screen.findByText('우리 가족')).toBeInTheDocument()
    expect(screen.getByText('4명')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: '정지' }))

    expect(familiesApi.changeStatus).toHaveBeenCalledWith(3, 'SUSPENDED')
    expect(familiesApi.list).toHaveBeenCalledTimes(2)
  })

  it('확인 창에서 취소하면 바꾸지 않는다', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false)
    renderPage(<FamiliesPage />)

    await userEvent.click(await screen.findByRole('button', { name: '정지' }))

    expect(familiesApi.changeStatus).not.toHaveBeenCalled()
  })
})
