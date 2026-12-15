import type { DailyCount } from '@/features/dashboard/statsApi'

/** 날짜별 가입자 수 막대그래프. 가장 많은 날을 꽉 찬 높이로 둔다. */
export default function SignupChart({ signups }: { signups: DailyCount[] }) {
  const max = Math.max(1, ...signups.map((day) => day.count))
  return (
    <div className="signup-chart" role="list" aria-label="날짜별 가입자 수">
      {signups.map((day) => (
        <div
          key={day.date}
          className="signup-bar"
          role="listitem"
          title={`${day.date}: ${day.count}명`}
          aria-label={`${day.date} ${day.count}명`}
        >
          <div className="signup-bar-fill" style={{ height: `${(day.count / max) * 100}%` }} />
        </div>
      ))}
    </div>
  )
}
