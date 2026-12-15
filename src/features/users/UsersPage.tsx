import { useState, type FormEvent } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import Pagination from '@/components/Pagination'
import QueryState from '@/components/QueryState'
import UserStatusBadge from '@/features/users/UserStatusBadge'
import { userStatusLabels, usersApi, type UserStatus } from '@/features/users/usersApi'
import { formatDateTime } from '@/lib/format'

export default function UsersPage() {
  const [keywordInput, setKeywordInput] = useState('')
  const [keyword, setKeyword] = useState('')
  const [status, setStatus] = useState<UserStatus | ''>('')
  const [page, setPage] = useState(0)

  const query = useQuery({
    queryKey: ['users', 'list', { keyword, status, page }],
    queryFn: () => usersApi.search({ keyword, status: status || undefined, page }),
    placeholderData: keepPreviousData,
  })

  function handleSearch(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setKeyword(keywordInput.trim())
    setPage(0)
  }

  return (
    <section>
      <div className="page-header">
        <h2>회원 관리</h2>
        {query.data && <span className="muted">총 {query.data.totalElements}명</span>}
      </div>

      <form className="toolbar" onSubmit={handleSearch}>
        <input
          aria-label="검색어"
          placeholder="이메일이나 이름"
          value={keywordInput}
          onChange={(e) => setKeywordInput(e.target.value)}
        />
        <select
          aria-label="상태"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value as UserStatus | '')
            setPage(0)
          }}
        >
          <option value="">전체 상태</option>
          {Object.entries(userStatusLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <button type="submit">검색</button>
      </form>

      <QueryState isPending={query.isPending} error={query.error} />
      {query.data && (
        <>
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>이메일</th>
                <th>이름</th>
                <th>상태</th>
                <th>가입일</th>
              </tr>
            </thead>
            <tbody>
              {query.data.content.length === 0 && (
                <tr>
                  <td className="empty" colSpan={5}>
                    회원이 없습니다.
                  </td>
                </tr>
              )}
              {query.data.content.map((user) => (
                <tr key={user.id}>
                  <td>{user.id}</td>
                  <td>
                    <Link to={`/users/${user.id}`}>{user.email}</Link>
                  </td>
                  <td>{user.name}</td>
                  <td>
                    <UserStatusBadge status={user.status} />
                  </td>
                  <td>{formatDateTime(user.createdAt)}</td>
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
