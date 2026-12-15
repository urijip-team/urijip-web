import { Link } from 'react-router'
import type { AdminReport } from '@/features/reports/reportsApi'

/** 신고 대상. 회원이면 상세 링크, 사진이면 썸네일. 대상이 지워졌으면 그렇게 알린다. */
export default function ReportTarget({ report }: { report: AdminReport }) {
  if (report.targetType === 'USER') {
    return report.targetUser ? (
      <Link to={`/users/${report.targetUser.id}`}>
        회원 {report.targetUser.name} ({report.targetUser.email})
      </Link>
    ) : (
      <span className="muted">회원 #{report.targetId} (없음)</span>
    )
  }
  return report.targetPhoto ? (
    <a href={report.targetPhoto.imageUrl} target="_blank" rel="noreferrer">
      <img
        src={report.targetPhoto.thumbnailUrl}
        alt={`신고된 사진 #${report.targetId}`}
        width={64}
        height={64}
        style={{ objectFit: 'cover', borderRadius: 6 }}
      />
    </a>
  ) : (
    <span className="muted">사진 #{report.targetId} (삭제됨)</span>
  )
}
