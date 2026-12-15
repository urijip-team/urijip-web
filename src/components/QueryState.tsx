import { toApiError } from '@/api/client'

interface QueryStateProps {
  isPending: boolean
  error: unknown
}

/** 불러오는 중이거나 실패했을 때 보여 줄 내용. 둘 다 아니면 null. */
export default function QueryState({ isPending, error }: QueryStateProps) {
  if (error) {
    return (
      <p className="error-text" role="alert">
        {toApiError(error).message}
      </p>
    )
  }
  if (isPending) {
    return <p className="muted">불러오는 중…</p>
  }
  return null
}
