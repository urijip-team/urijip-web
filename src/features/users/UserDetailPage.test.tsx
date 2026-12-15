import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '@/api/types'
import UserDetailPage from '@/features/users/UserDetailPage'
import { usersApi, type AdminUserDetail } from '@/features/users/usersApi'
import { renderPage } from '@/test/render'

vi.mock('@/features/users/usersApi', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/features/users/usersApi')>()),
  usersApi: { search: vi.fn(), get: vi.fn(), changeStatus: vi.fn() },
}))

const active: AdminUserDetail = {
  id: 7,
  email: 'kid@urijip.com',
  name: '아이',
  status: 'ACTIVE',
  createdAt: '2026-12-01T09:00:00+09:00',
  profileImageUrl: null,
  birthday: '2012-03-04',
  statusMessage: null,
  family: { id: 3, name: '우리 가족' },
  reportCount: 1,
  reports: [
    {
      id: 11,
      targetType: 'USER',
      targetId: 7,
      reason: '욕설',
      status: 'PENDING',
      createdAt: '2026-12-10T12:00:00+09:00',
    },
  ],
}

function renderDetail() {
  renderPage(<UserDetailPage />, { path: '/users/:userId', url: '/users/7' })
}

describe('UserDetailPage', () => {
  beforeEach(() => {
    vi.mocked(usersApi.get).mockResolvedValue(active)
    vi.spyOn(window, 'confirm').mockReturnValue(true)
  })

  it('회원 정보와 받은 신고를 보여 준다', async () => {
    renderDetail()

    expect(await screen.findByText('kid@urijip.com')).toBeInTheDocument()
    expect(screen.getByText('우리 가족 (ID 3)')).toBeInTheDocument()
    expect(screen.getByText('욕설')).toBeInTheDocument()
    expect(usersApi.get).toHaveBeenCalledWith(7)
  })

  it('정지하면 상태를 SUSPENDED로 바꾸고 해제 버튼을 보여 준다', async () => {
    vi.mocked(usersApi.changeStatus).mockResolvedValue({ ...active, status: 'SUSPENDED' })
    renderDetail()

    await userEvent.click(await screen.findByRole('button', { name: '회원 정지' }))

    expect(usersApi.changeStatus).toHaveBeenCalledWith(7, 'SUSPENDED')
    expect(await screen.findByRole('button', { name: '정지 해제' })).toBeInTheDocument()
  })

  it('정지에 실패하면 서버의 메시지를 보여 준다', async () => {
    vi.mocked(usersApi.changeStatus).mockRejectedValue(
      new ApiError('ACCESS_DENIED', '관리자 계정은 정지할 수 없습니다', 403),
    )
    renderDetail()

    await userEvent.click(await screen.findByRole('button', { name: '회원 정지' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('관리자 계정은 정지할 수 없습니다')
  })

  it('탈퇴한 회원은 상태를 바꿀 수 없다', async () => {
    vi.mocked(usersApi.get).mockResolvedValue({ ...active, status: 'WITHDRAWN' })
    renderDetail()

    await screen.findByText('kid@urijip.com')

    expect(screen.queryByRole('button', { name: '회원 정지' })).not.toBeInTheDocument()
  })
})
