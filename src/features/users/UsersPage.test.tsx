import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import UsersPage from '@/features/users/UsersPage'
import { usersApi, type AdminUser } from '@/features/users/usersApi'
import { renderPage } from '@/test/render'

vi.mock('@/features/users/usersApi', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/features/users/usersApi')>()),
  usersApi: { search: vi.fn(), get: vi.fn(), changeStatus: vi.fn() },
}))

const mom: AdminUser = {
  id: 1,
  email: 'mom@urijip.com',
  name: '엄마',
  status: 'SUSPENDED',
  createdAt: '2026-12-01T09:00:00+09:00',
}

describe('UsersPage', () => {
  beforeEach(() => {
    vi.mocked(usersApi.search).mockResolvedValue({
      content: [mom],
      page: 0,
      size: 20,
      totalElements: 1,
      totalPages: 1,
    })
  })

  it('회원 목록과 상태를 보여 준다', async () => {
    renderPage(<UsersPage />)

    expect(await screen.findByText('mom@urijip.com')).toBeInTheDocument()
    expect(screen.getByText('엄마')).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: '정지' })).toBeInTheDocument()
    expect(screen.getByText('총 1명')).toBeInTheDocument()
  })

  it('검색어와 상태로 다시 찾는다', async () => {
    renderPage(<UsersPage />)
    await screen.findByText('mom@urijip.com')

    await userEvent.selectOptions(screen.getByLabelText('상태'), 'SUSPENDED')
    await userEvent.type(screen.getByLabelText('검색어'), ' mom ')
    await userEvent.click(screen.getByRole('button', { name: '검색' }))

    expect(usersApi.search).toHaveBeenLastCalledWith({
      keyword: 'mom',
      status: 'SUSPENDED',
      page: 0,
    })
  })
})
