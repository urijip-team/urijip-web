import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import Pagination from '@/components/Pagination'

describe('Pagination', () => {
  it('페이지가 하나면 그리지 않는다', () => {
    const { container } = render(<Pagination page={0} totalPages={1} onChange={() => {}} />)

    expect(container).toBeEmptyDOMElement()
  })

  it('첫 페이지에서는 이전 버튼을 막고, 다음을 누르면 다음 페이지를 알린다', async () => {
    const onChange = vi.fn()
    render(<Pagination page={0} totalPages={3} onChange={onChange} />)

    expect(screen.getByRole('button', { name: '이전' })).toBeDisabled()
    await userEvent.click(screen.getByRole('button', { name: '다음' }))

    expect(onChange).toHaveBeenCalledWith(1)
    expect(screen.getByText('1 / 3')).toBeInTheDocument()
  })
})
