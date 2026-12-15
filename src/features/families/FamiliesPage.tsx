import { useState } from 'react'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toApiError } from '@/api/client'
import Badge from '@/components/Badge'
import Pagination from '@/components/Pagination'
import QueryState from '@/components/QueryState'
import { familiesApi, type AdminFamily } from '@/features/families/familiesApi'
import { formatDateTime } from '@/lib/format'

export default function FamiliesPage() {
  const [page, setPage] = useState(0)
  const queryClient = useQueryClient()
  const query = useQuery({
    queryKey: ['families', 'list', page],
    queryFn: () => familiesApi.list(page),
    placeholderData: keepPreviousData,
  })
  const mutation = useMutation({
    mutationFn: (family: AdminFamily) =>
      familiesApi.changeStatus(family.id, family.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE'),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['families', 'list'] }),
  })

  function handleToggle(family: AdminFamily) {
    const message =
      family.status === 'ACTIVE'
        ? `"${family.name}" 가족을 정지할까요? 채팅·일정·앨범·용돈을 쓸 수 없게 됩니다.`
        : `"${family.name}" 가족의 정지를 해제할까요?`
    if (window.confirm(message)) {
      mutation.mutate(family)
    }
  }

  return (
    <section>
      <div className="page-header">
        <h2>가족 관리</h2>
        {query.data && <span className="muted">총 {query.data.totalElements}가족</span>}
      </div>
      {mutation.error && (
        <p className="error-text" role="alert">
          {toApiError(mutation.error).message}
        </p>
      )}
      <QueryState isPending={query.isPending} error={query.error} />
      {query.data && (
        <>
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>이름</th>
                <th>멤버 수</th>
                <th>상태</th>
                <th>만든 날</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {query.data.content.length === 0 && (
                <tr>
                  <td className="empty" colSpan={6}>
                    가족이 없습니다.
                  </td>
                </tr>
              )}
              {query.data.content.map((family) => (
                <tr key={family.id}>
                  <td>{family.id}</td>
                  <td>{family.name}</td>
                  <td>{family.memberCount}명</td>
                  <td>
                    {family.status === 'ACTIVE' ? (
                      <Badge tone="green">활동</Badge>
                    ) : (
                      <Badge tone="red">정지</Badge>
                    )}
                  </td>
                  <td>{formatDateTime(family.createdAt)}</td>
                  <td>
                    <button
                      type="button"
                      className={family.status === 'ACTIVE' ? 'danger' : undefined}
                      disabled={mutation.isPending}
                      onClick={() => handleToggle(family)}
                    >
                      {family.status === 'ACTIVE' ? '정지' : '정지 해제'}
                    </button>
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
