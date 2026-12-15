import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toApiError } from '@/api/client'
import {
  reportActionLabels,
  reportActionsFor,
  reportsApi,
  type AdminReport,
  type ReportAction,
} from '@/features/reports/reportsApi'

const confirmMessages: Record<ReportAction, string> = {
  DELETE_PHOTO: '사진을 지울까요? 같은 사진의 다른 신고도 함께 처리됩니다.',
  SUSPEND_USER: '이 회원을 정지할까요? 같은 회원의 다른 신고도 함께 처리됩니다.',
  REJECT: '이 신고를 반려할까요?',
}

/** 대기 중인 신고의 처리 버튼. 처리한 신고는 아무것도 그리지 않는다. */
export default function ReportActions({ report }: { report: AdminReport }) {
  const queryClient = useQueryClient()
  const mutation = useMutation({
    mutationFn: (action: ReportAction) => reportsApi.handle(report.id, action),
    // 다른 신고도 함께 처리될 수 있고, 회원 정지는 회원 목록에도 보인다.
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['reports'] }),
        queryClient.invalidateQueries({ queryKey: ['users'] }),
      ]),
  })

  if (report.status !== 'PENDING') {
    return null
  }

  return (
    <div>
      {reportActionsFor[report.targetType].map((action) => (
        <button
          key={action}
          type="button"
          className={action === 'REJECT' ? undefined : 'danger'}
          disabled={mutation.isPending}
          onClick={() => window.confirm(confirmMessages[action]) && mutation.mutate(action)}
          style={{ marginRight: 6 }}
        >
          {reportActionLabels[action]}
        </button>
      ))}
      {mutation.error && (
        <div className="error-text" role="alert">
          {toApiError(mutation.error).message}
        </div>
      )}
    </div>
  )
}
