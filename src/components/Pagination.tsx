import './Pagination.css'

interface PaginationProps {
  /** 0부터 센 현재 페이지 */
  page: number
  totalPages: number
  onChange: (page: number) => void
}

/** 이전·다음 버튼과 현재 페이지. 페이지가 하나뿐이면 그리지 않는다. */
export default function Pagination({ page, totalPages, onChange }: PaginationProps) {
  if (totalPages <= 1) {
    return null
  }
  return (
    <nav className="pagination" aria-label="페이지">
      <button type="button" disabled={page <= 0} onClick={() => onChange(page - 1)}>
        이전
      </button>
      <span>
        {page + 1} / {totalPages}
      </span>
      <button type="button" disabled={page >= totalPages - 1} onClick={() => onChange(page + 1)}>
        다음
      </button>
    </nav>
  )
}
