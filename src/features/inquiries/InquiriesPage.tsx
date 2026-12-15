import { useState } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import Badge from '@/components/Badge'
import Pagination from '@/components/Pagination'
import QueryState from '@/components/QueryState'
import InquiryAnswerForm from '@/features/inquiries/InquiryAnswerForm'
import { inquiriesApi } from '@/features/inquiries/inquiriesApi'
import { formatDateTime } from '@/lib/format'
import './InquiriesPage.css'

type Filter = 'unanswered' | 'answered' | 'all'

const filterToAnswered: Record<Filter, boolean | undefined> = {
  unanswered: false,
  answered: true,
  all: undefined,
}

export default function InquiriesPage() {
  const [filter, setFilter] = useState<Filter>('unanswered')
  const [page, setPage] = useState(0)
  const query = useQuery({
    queryKey: ['inquiries', 'list', { filter, page }],
    queryFn: () => inquiriesApi.search(filterToAnswered[filter], page),
    placeholderData: keepPreviousData,
  })

  return (
    <section>
      <div className="page-header">
        <h2>문의 관리</h2>
        {query.data && <span className="muted">총 {query.data.totalElements}건</span>}
      </div>
      <div className="toolbar">
        <select
          aria-label="답변 여부"
          value={filter}
          onChange={(e) => {
            setFilter(e.target.value as Filter)
            setPage(0)
          }}
        >
          <option value="unanswered">답변 대기</option>
          <option value="answered">답변 완료</option>
          <option value="all">전체</option>
        </select>
      </div>
      <QueryState isPending={query.isPending} error={query.error} />
      {query.data && (
        <>
          {query.data.content.length === 0 && <p className="card muted">문의가 없습니다.</p>}
          <ul className="inquiry-list">
            {query.data.content.map((inquiry) => (
              <li key={inquiry.id} className="card">
                <div className="inquiry-head">
                  <strong>{inquiry.title}</strong>
                  {inquiry.answer ? (
                    <Badge tone="green">답변 완료</Badge>
                  ) : (
                    <Badge tone="yellow">답변 대기</Badge>
                  )}
                </div>
                <p className="muted">
                  #{inquiry.id} · {inquiry.user.name} ({inquiry.user.email})
                </p>
                <p className="inquiry-text">{inquiry.content}</p>
                {inquiry.answer ? (
                  <div className="inquiry-answer">
                    <p className="inquiry-text">{inquiry.answer}</p>
                    <p className="muted">
                      {inquiry.answeredBy?.name} · {formatDateTime(inquiry.answeredAt)}
                    </p>
                  </div>
                ) : (
                  <InquiryAnswerForm inquiryId={inquiry.id} />
                )}
              </li>
            ))}
          </ul>
          <Pagination page={page} totalPages={query.data.totalPages} onChange={setPage} />
        </>
      )}
    </section>
  )
}
