import { useState } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import Badge, { type BadgeTone } from '@/components/Badge'
import Pagination from '@/components/Pagination'
import QueryState from '@/components/QueryState'
import ReportActions from '@/features/reports/ReportActions'
import ReportTarget from '@/features/reports/ReportTarget'
import { reportStatusLabels, reportsApi, type ReportStatus } from '@/features/reports/reportsApi'
import { formatDateTime } from '@/lib/format'

const statusTones: Record<ReportStatus, BadgeTone> = {
  PENDING: 'yellow',
  DONE: 'green',
  REJECTED: 'gray',
}

export default function ReportsPage() {
  const [status, setStatus] = useState<ReportStatus | ''>('PENDING')
  const [page, setPage] = useState(0)
  const query = useQuery({
    queryKey: ['reports', 'list', { status, page }],
    queryFn: () => reportsApi.search(status || undefined, page),
    placeholderData: keepPreviousData,
  })

  return (
    <section>
      <div className="page-header">
        <h2>신고 관리</h2>
        {query.data && <span className="muted">총 {query.data.totalElements}건</span>}
      </div>
      <div className="toolbar">
        <select
          aria-label="상태"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value as ReportStatus | '')
            setPage(0)
          }}
        >
          <option value="">전체 상태</option>
          {Object.entries(reportStatusLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>
      <QueryState isPending={query.isPending} error={query.error} />
      {query.data && (
        <>
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>대상</th>
                <th>사유</th>
                <th>신고한 회원</th>
                <th>상태</th>
                <th>신고일</th>
                <th>처리</th>
              </tr>
            </thead>
            <tbody>
              {query.data.content.length === 0 && (
                <tr>
                  <td className="empty" colSpan={7}>
                    신고가 없습니다.
                  </td>
                </tr>
              )}
              {query.data.content.map((report) => (
                <tr key={report.id}>
                  <td>{report.id}</td>
                  <td>
                    <ReportTarget report={report} />
                  </td>
                  <td>{report.reason}</td>
                  <td>
                    {report.reporter.name}
                    <br />
                    <span className="muted">{report.reporter.email}</span>
                  </td>
                  <td>
                    <Badge tone={statusTones[report.status]}>
                      {reportStatusLabels[report.status]}
                    </Badge>
                    {report.handledBy && <div className="muted">{report.handledBy.name} 처리</div>}
                  </td>
                  <td>{formatDateTime(report.createdAt)}</td>
                  <td>
                    <ReportActions report={report} />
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
