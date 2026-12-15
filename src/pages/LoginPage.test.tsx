import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '@/api/types'
import { authApi } from '@/auth/authApi'
import { AuthProvider } from '@/auth/AuthProvider'
import { tokenStorage } from '@/auth/tokenStorage'
import LoginPage from '@/pages/LoginPage'

vi.mock('@/auth/authApi', () => ({
  authApi: { login: vi.fn(), logout: vi.fn() },
}))

function renderLoginPage() {
  const router = createMemoryRouter(
    [
      { path: '/login', element: <LoginPage /> },
      { path: '/', element: <p>대시보드 화면</p> },
    ],
    { initialEntries: ['/login'] },
  )
  render(
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>,
  )
}

async function submit(email: string, password: string) {
  const user = userEvent.setup()
  await user.type(screen.getByLabelText('이메일'), email)
  await user.type(screen.getByLabelText('비밀번호'), password)
  await user.click(screen.getByRole('button', { name: '로그인' }))
}

describe('LoginPage', () => {
  beforeEach(() => {
    vi.mocked(authApi.login).mockReset()
  })

  it('로그인하면 토큰을 저장하고 대시보드로 이동한다', async () => {
    vi.mocked(authApi.login).mockResolvedValue({
      accessToken: 'access',
      refreshToken: 'refresh',
      admin: { id: 1, name: '관리자', adminLevel: 'SUPER' },
    })
    renderLoginPage()

    await submit('admin@urijip.com', 'password1234')

    expect(await screen.findByText('대시보드 화면')).toBeInTheDocument()
    expect(authApi.login).toHaveBeenCalledWith('admin@urijip.com', 'password1234')
    expect(tokenStorage.getAccessToken()).toBe('access')
  })

  it('로그인에 실패하면 서버의 메시지를 보여 준다', async () => {
    vi.mocked(authApi.login).mockRejectedValue(
      new ApiError('LOGIN_FAILED', '이메일 또는 비밀번호가 올바르지 않습니다', 401),
    )
    renderLoginPage()

    await submit('admin@urijip.com', 'wrong-password')

    expect(await screen.findByRole('alert')).toHaveTextContent(
      '이메일 또는 비밀번호가 올바르지 않습니다',
    )
    expect(tokenStorage.getAccessToken()).toBeNull()
  })
})
