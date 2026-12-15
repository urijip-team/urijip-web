import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router'
import QueryState from '@/components/QueryState'
import UserStatusActions from '@/features/users/UserStatusActions'
import UserStatusBadge from '@/features/users/UserStatusBadge'
import { usersApi } from '@/features/users/usersApi'
import { formatDateTime } from '@/lib/format'
import './UserDetailPage.css'

const reportStatusLabels = { PENDING: '대기', DONE: '처리', REJECTED: '반려' } as const
const reportTargetLabels = { USER: '회원', PHOTO: '사진' } as const

export default function UserDetailPage() {
  const userId = Number(useParams().userId)
  const query = useQuery({
    queryKey: ['users', 'detail', userId],
    queryFn: () => usersApi.get(userId),
  })
  const user = query.data

  return (
    <section>
      <div className="page-header">
        <h2>회원 상세</h2>
        <Link to="/users">목록으로</Link>
      </div>
      <QueryState isPending={query.isPending} error={query.error} />
      {user && (
        <>
          <UserStatusActions user={user} />
          <dl className="card detail-list">
            <dt>ID</dt>
            <dd>{user.id}</dd>
            <dt>이메일</dt>
            <dd>{user.email}</dd>
            <dt>이름</dt>
            <dd>{user.name}</dd>
            <dt>상태</dt>
            <dd>
              <UserStatusBadge status={user.status} />
            </dd>
            <dt>생일</dt>
            <dd>{user.birthday ?? '-'}</dd>
            <dt>상태 메시지</dt>
            <dd>{user.statusMessage ?? '-'}</dd>
            <dt>가족</dt>
            <dd>{user.family ? `${user.family.name} (ID ${user.family.id})` : '-'}</dd>
            <dt>가입일</dt>
            <dd>{formatDateTime(user.createdAt)}</dd>
          </dl>

          <h3>이 회원이 받은 신고 ({user.reportCount}건)</h3>
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>대상</th>
                <th>사유</th>
                <th>상태</th>
                <th>신고일</th>
              </tr>
            </thead>
            <tbody>
              {user.reports.length === 0 && (
                <tr>
                  <td className="empty" colSpan={5}>
                    받은 신고가 없습니다.
                  </td>
                </tr>
              )}
              {user.reports.map((report) => (
                <tr key={report.id}>
                  <td>{report.id}</td>
                  <td>{reportTargetLabels[report.targetType]}</td>
                  <td>{report.reason}</td>
                  <td>{reportStatusLabels[report.status]}</td>
                  <td>{formatDateTime(report.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </section>
  )
}
