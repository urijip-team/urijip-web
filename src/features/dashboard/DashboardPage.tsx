import { useState } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import QueryState from '@/components/QueryState'
import SignupChart from '@/features/dashboard/SignupChart'
import { statsApi } from '@/features/dashboard/statsApi'
import { formatNumber } from '@/lib/format'
import './DashboardPage.css'

const ranges = [
  { days: 7, label: '7일' },
  { days: 30, label: '30일' },
  { days: 90, label: '90일' },
]

/** 서울 날짜로 오늘부터 days-1일 전까지. */
function rangeOf(days: number) {
  const format = (date: Date) => date.toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' })
  const to = new Date()
  const from = new Date(to.getTime() - (days - 1) * 24 * 60 * 60 * 1000)
  return { from: format(from), to: format(to) }
}

export default function DashboardPage() {
  const [days, setDays] = useState(7)
  const query = useQuery({
    queryKey: ['stats', days],
    queryFn: () => {
      const { from, to } = rangeOf(days)
      return statsApi.get(from, to)
    },
    placeholderData: keepPreviousData,
  })
  const stats = query.data

  return (
    <section>
      <div className="page-header">
        <h2>대시보드</h2>
      </div>
      <QueryState isPending={query.isPending} error={query.error} />
      {stats && (
        <>
          <div className="stat-cards">
            <div className="card stat-card">
              <span className="muted">전체 회원</span>
              <strong>{formatNumber(stats.totalUsers)}</strong>
            </div>
            <div className="card stat-card">
              <span className="muted">전체 가족</span>
              <strong>{formatNumber(stats.totalFamilies)}</strong>
            </div>
            <Link to="/reports" className="card stat-card">
              <span className="muted">처리 대기 신고</span>
              <strong>{formatNumber(stats.pendingReports)}</strong>
            </Link>
            <Link to="/inquiries" className="card stat-card">
              <span className="muted">답변 대기 문의</span>
              <strong>{formatNumber(stats.unansweredInquiries)}</strong>
            </Link>
          </div>

          <div className="card">
            <div className="page-header">
              <h3 style={{ margin: 0 }}>
                가입자 {formatNumber(stats.signupCount)}명{' '}
                <span className="muted">
                  ({stats.from} ~ {stats.to})
                </span>
              </h3>
              <div className="toolbar" style={{ margin: 0 }}>
                {ranges.map((range) => (
                  <button
                    key={range.days}
                    type="button"
                    className={range.days === days ? 'primary' : undefined}
                    aria-pressed={range.days === days}
                    onClick={() => setDays(range.days)}
                  >
                    {range.label}
                  </button>
                ))}
              </div>
            </div>
            <SignupChart signups={stats.signups} />
          </div>
        </>
      )}
    </section>
  )
}
