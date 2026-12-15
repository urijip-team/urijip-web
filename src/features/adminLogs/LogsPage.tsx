import { useState, type FormEvent } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import Pagination from '@/components/Pagination'
import QueryState from '@/components/QueryState'
import {
  adminActionLabels,
  logsApi,
  targetTypeLabels,
  type AdminLog,
} from '@/features/adminLogs/logsApi'
import { formatDateTime } from '@/lib/format'

/** 대상이 회원이면 상세로 가는 링크, 아니면 종류와 ID만. */
function LogTarget({ log }: { log: AdminLog }) {
  const label = `${targetTypeLabels[log.targetType]} #${log.targetId}`
  return log.targetType === 'USER' ? <Link to={`/users/${log.targetId}`}>{label}</Link> : label
}

export default function LogsPage() {
  const [adminIdInput, setAdminIdInput] = useState('')
  const [adminId, setAdminId] = useState<number | undefined>()
  const [page, setPage] = useState(0)
  const query = useQuery({
    queryKey: ['logs', 'list', { adminId, page }],
    queryFn: () => logsApi.search(adminId, page),
    placeholderData: keepPreviousData,
  })

  function handleFilter(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const value = Number(adminIdInput)
    setAdminId(adminIdInput.trim() && Number.isInteger(value) ? value : undefined)
    setPage(0)
  }

  return (
    <section>
      <div className="page-header">
        <h2>관리자 기록</h2>
        {query.data && <span className="muted">총 {query.data.totalElements}건</span>}
      </div>
      <form className="toolbar" onSubmit={handleFilter}>
        <input
          aria-label="관리자 ID"
          placeholder="관리자 ID (비우면 전체)"
          inputMode="numeric"
          value={adminIdInput}
          onChange={(e) => setAdminIdInput(e.target.value)}
        />
        <button type="submit">보기</button>
      </form>
      <QueryState isPending={query.isPending} error={query.error} />
      {query.data && (
        <>
          <table className="data-table">
            <thead>
              <tr>
                <th>시각</th>
                <th>관리자</th>
                <th>작업</th>
                <th>대상</th>
                <th>내용</th>
              </tr>
            </thead>
            <tbody>
              {query.data.content.length === 0 && (
                <tr>
                  <td className="empty" colSpan={5}>
                    기록이 없습니다.
                  </td>
                </tr>
              )}
              {query.data.content.map((log) => (
                <tr key={log.id}>
                  <td>{formatDateTime(log.createdAt)}</td>
                  <td>
                    {log.admin.name} <span className="muted">#{log.admin.id}</span>
                  </td>
                  <td>{adminActionLabels[log.action]}</td>
                  <td>
                    <LogTarget log={log} />
                  </td>
                  <td>{log.detail ?? '-'}</td>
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
