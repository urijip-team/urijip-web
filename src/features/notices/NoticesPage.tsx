import { useState } from 'react'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toApiError } from '@/api/client'
import Pagination from '@/components/Pagination'
import QueryState from '@/components/QueryState'
import NoticeForm from '@/features/notices/NoticeForm'
import { noticesApi, type NoticeInput } from '@/features/notices/noticesApi'
import { formatDateTime } from '@/lib/format'

export default function NoticesPage() {
  const [page, setPage] = useState(0)
  const [creating, setCreating] = useState(false)
  const queryClient = useQueryClient()
  const query = useQuery({
    queryKey: ['notices', 'list', page],
    queryFn: () => noticesApi.list(page),
    placeholderData: keepPreviousData,
  })
  const create = useMutation({
    mutationFn: (input: NoticeInput) => noticesApi.create(input),
    onSuccess: async () => {
      setCreating(false)
      setPage(0)
      await queryClient.invalidateQueries({ queryKey: ['notices'] })
    },
  })

  return (
    <section>
      <div className="page-header">
        <h2>공지 관리</h2>
        {!creating && (
          <button type="button" className="primary" onClick={() => setCreating(true)}>
            새 공지
          </button>
        )}
      </div>
      {creating && (
        <NoticeForm
          submitLabel="등록"
          submitting={create.isPending}
          onSubmit={(input) => create.mutate(input)}
          onCancel={() => setCreating(false)}
        />
      )}
      {create.error && (
        <p className="error-text" role="alert">
          {toApiError(create.error).message}
        </p>
      )}
      <QueryState isPending={query.isPending} error={query.error} />
      {query.data && (
        <>
          <table className="data-table" style={{ marginTop: 16 }}>
            <thead>
              <tr>
                <th>ID</th>
                <th>제목</th>
                <th>작성일</th>
              </tr>
            </thead>
            <tbody>
              {query.data.content.length === 0 && (
                <tr>
                  <td className="empty" colSpan={3}>
                    공지가 없습니다.
                  </td>
                </tr>
              )}
              {query.data.content.map((notice) => (
                <tr key={notice.id}>
                  <td>{notice.id}</td>
                  <td>{notice.title}</td>
                  <td>{formatDateTime(notice.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination page={page} totalPages={query.data.totalPages} onChange={setPage} />
        </>
      )}
    </section>
  )
}
