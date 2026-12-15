import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import InquiriesPage from '@/features/inquiries/InquiriesPage'
import { inquiriesApi, type AdminInquiry } from '@/features/inquiries/inquiriesApi'
import { renderPage } from '@/test/render'

vi.mock('@/features/inquiries/inquiriesApi', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/features/inquiries/inquiriesApi')>()),
  inquiriesApi: { search: vi.fn(), answer: vi.fn() },
}))

const unanswered: AdminInquiry = {
  id: 4,
  user: { id: 1, email: 'mom@urijip.com', name: '엄마' },
  title: '위치가 안 보여요',
  content: '아이 위치가 지도에 안 나와요.',
  answer: null,
  answeredBy: null,
  answeredAt: null,
}

describe('InquiriesPage', () => {
  beforeEach(() => {
    vi.mocked(inquiriesApi.search).mockResolvedValue({
      content: [unanswered],
      page: 0,
      size: 20,
      totalElements: 1,
      totalPages: 1,
    })
    vi.spyOn(window, 'confirm').mockReturnValue(true)
  })

  it('처음에는 답변 대기 문의를 불러온다', async () => {
    renderPage(<InquiriesPage />)

    expect(await screen.findByText('위치가 안 보여요')).toBeInTheDocument()
    expect(inquiriesApi.search).toHaveBeenCalledWith(false, 0)
  })

  it('답변을 앞뒤 공백 없이 보내고 목록을 다시 불러온다', async () => {
    vi.mocked(inquiriesApi.answer).mockResolvedValue({
      ...unanswered,
      answer: '앱의 위치 권한을 확인해 주세요.',
    })
    renderPage(<InquiriesPage />)

    const submit = await screen.findByRole('button', { name: '답변 보내기' })
    expect(submit).toBeDisabled()

    await userEvent.type(screen.getByLabelText('답변'), '  앱의 위치 권한을 확인해 주세요. ')
    await userEvent.click(submit)

    expect(inquiriesApi.answer).toHaveBeenCalledWith(4, '앱의 위치 권한을 확인해 주세요.')
    expect(inquiriesApi.search).toHaveBeenCalledTimes(2)
  })

  it('답변한 문의는 답변과 답변한 관리자를 보여 준다', async () => {
    vi.mocked(inquiriesApi.search).mockResolvedValue({
      content: [
        {
          ...unanswered,
          answer: '확인했습니다.',
          answeredBy: { id: 99, name: '운영자' },
          answeredAt: '2026-12-11T10:00:00+09:00',
        },
      ],
      page: 0,
      size: 20,
      totalElements: 1,
      totalPages: 1,
    })
    renderPage(<InquiriesPage />)

    expect(await screen.findByText('확인했습니다.')).toBeInTheDocument()
    expect(screen.getByText('운영자 · 2026. 12. 11. 10:00')).toBeInTheDocument()
    expect(screen.queryByLabelText('답변')).not.toBeInTheDocument()
  })
})
