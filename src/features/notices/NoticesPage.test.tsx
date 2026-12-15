import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import NoticesPage from '@/features/notices/NoticesPage'
import { noticesApi, type Notice } from '@/features/notices/noticesApi'
import { renderPage } from '@/test/render'

vi.mock('@/features/notices/noticesApi', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/features/notices/noticesApi')>()),
  noticesApi: { list: vi.fn(), create: vi.fn(), update: vi.fn(), remove: vi.fn() },
}))

const notice: Notice = {
  id: 8,
  title: '점검 안내',
  content: '12월 20일 새벽에 점검합니다.',
  isPushed: false,
  createdBy: { id: 99, name: '운영자' },
  createdAt: '2026-12-12T09:00:00+09:00',
}

describe('NoticesPage', () => {
  beforeEach(() => {
    vi.mocked(noticesApi.list).mockResolvedValue({
      content: [notice],
      page: 0,
      size: 20,
      totalElements: 1,
      totalPages: 1,
    })
    vi.spyOn(window, 'confirm').mockReturnValue(true)
  })

  it('목록에 푸시 여부와 작성자를 보여 준다', async () => {
    vi.mocked(noticesApi.list).mockResolvedValue({
      content: [notice, { ...notice, id: 9, title: '새 기능', isPushed: true }],
      page: 0,
      size: 20,
      totalElements: 2,
      totalPages: 1,
    })
    renderPage(<NoticesPage />)

    const pushedRow = (await screen.findByText('새 기능')).closest('tr')!
    const plainRow = screen.getByText('점검 안내').closest('tr')!

    expect(within(pushedRow).getByText('보냄')).toBeInTheDocument()
    expect(within(plainRow).getByText('안 보냄')).toBeInTheDocument()
    expect(within(plainRow).getByText('운영자')).toBeInTheDocument()
  })

  it('새 공지를 푸시와 함께 등록한다', async () => {
    vi.mocked(noticesApi.create).mockResolvedValue({ ...notice, id: 9 })
    renderPage(<NoticesPage />)

    await userEvent.click(await screen.findByRole('button', { name: '새 공지' }))
    await userEvent.type(screen.getByLabelText('제목'), ' 새 기능 ')
    await userEvent.type(screen.getByLabelText('내용'), '장소 알림이 생겼어요.')
    await userEvent.click(screen.getByRole('checkbox'))
    await userEvent.click(screen.getByRole('button', { name: '등록' }))

    expect(window.confirm).toHaveBeenCalledWith('모든 회원에게 푸시 알림을 보냅니다. 계속할까요?')
    expect(noticesApi.create).toHaveBeenCalledWith({
      title: '새 기능',
      content: '장소 알림이 생겼어요.',
      push: true,
    })
    expect(screen.queryByLabelText('제목')).not.toBeInTheDocument()
  })

  it('수정하면 기존 내용을 채운 양식을 보여 주고 바꾼 내용을 보낸다', async () => {
    vi.mocked(noticesApi.update).mockResolvedValue(notice)
    renderPage(<NoticesPage />)

    const row = (await screen.findByText('점검 안내')).closest('tr')!
    await userEvent.click(within(row).getByRole('button', { name: '수정' }))

    const title = screen.getByLabelText('제목')
    expect(title).toHaveValue('점검 안내')
    await userEvent.clear(title)
    await userEvent.type(title, '점검 안내 (변경)')
    await userEvent.click(screen.getByRole('button', { name: '저장' }))

    expect(noticesApi.update).toHaveBeenCalledWith(8, {
      title: '점검 안내 (변경)',
      content: '12월 20일 새벽에 점검합니다.',
      push: false,
    })
  })

  it('삭제를 확인하면 지운다', async () => {
    vi.mocked(noticesApi.remove).mockResolvedValue(null)
    renderPage(<NoticesPage />)

    const row = (await screen.findByText('점검 안내')).closest('tr')!
    await userEvent.click(within(row).getByRole('button', { name: '삭제' }))

    expect(noticesApi.remove).toHaveBeenCalledWith(8)
    expect(noticesApi.list).toHaveBeenCalledTimes(2)
  })
})
