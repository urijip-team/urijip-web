import { useState } from 'react'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toApiError } from '@/api/client'
import Badge from '@/components/Badge'
import Pagination from '@/components/Pagination'
import QueryState from '@/components/QueryState'
import NoticeForm from '@/features/notices/NoticeForm'
import { noticesApi, type Notice, type NoticeInput } from '@/features/notices/noticesApi'
import { formatDateTime } from '@/lib/format'

export default function NoticesPage() {
  const [page, setPage] = useState(0)
  const [creating, setCreating] = useState(false)
  const [editing, setEditing] = useState<Notice | null>(null)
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

  const update = useMutation({
    mutationFn: ({ id, input }: { id: number; input: NoticeInput }) => noticesApi.update(id, input),
    onSuccess: async () => {
      setEditing(null)
      await queryClient.invalidateQueries({ queryKey: ['notices'] })
    },
  })
  const remove = useMutation({
    mutationFn: (id: number) => noticesApi.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notices'] }),
  })
  const error = create.error ?? update.error ?? remove.error

  function handleDelete(notice: Notice) {
    if (window.confirm(`"${notice.title}" 공지를 삭제할까요?`)) {
      remove.mutate(notice.id)
    }
  }

  return (
    <section>
      <div className="page-header">
        <h2>공지 관리</h2>
        {!creating && !editing && (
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
      {editing && (
        <NoticeForm
          key={editing.id}
          initial={editing}
          submitLabel="저장"
          submitting={update.isPending}
          onSubmit={(input) => update.mutate({ id: editing.id, input })}
          onCancel={() => setEditing(null)}
        />
      )}
      {error && (
        <p className="error-text" role="alert">
          {toApiError(error).message}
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
                <th>푸시</th>
                <th>작성자</th>
                <th>작성일</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {query.data.content.length === 0 && (
                <tr>
                  <td className="empty" colSpan={6}>
                    공지가 없습니다.
                  </td>
                </tr>
              )}
              {query.data.content.map((notice) => (
                <tr key={notice.id}>
                  <td>{notice.id}</td>
                  <td>{notice.title}</td>
                  <td>
                    {notice.isPushed ? (
                      <Badge tone="blue">보냄</Badge>
                    ) : (
                      <Badge tone="gray">안 보냄</Badge>
                    )}
                  </td>
                  <td>{notice.createdBy.name}</td>
                  <td>{formatDateTime(notice.createdAt)}</td>
                  <td>
                    <div className="toolbar" style={{ margin: 0 }}>
                      <button
                        type="button"
                        onClick={() => {
                          setCreating(false)
                          setEditing(notice)
                        }}
                      >
                        수정
                      </button>
                      <button
                        type="button"
                        className="danger"
                        disabled={remove.isPending}
                        onClick={() => handleDelete(notice)}
                      >
                        삭제
                      </button>
                    </div>
                  </td>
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
