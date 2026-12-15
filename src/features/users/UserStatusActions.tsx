import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toApiError } from '@/api/client'
import { usersApi, type AdminUserDetail } from '@/features/users/usersApi'

/** 활동 중이면 정지, 정지됐으면 해제 버튼. 탈퇴한 회원은 바꿀 수 없다. */
export default function UserStatusActions({ user }: { user: AdminUserDetail }) {
  const queryClient = useQueryClient()
  const mutation = useMutation({
    mutationFn: (status: 'ACTIVE' | 'SUSPENDED') => usersApi.changeStatus(user.id, status),
    onSuccess: (updated) => {
      queryClient.setQueryData(['users', 'detail', user.id], updated)
      void queryClient.invalidateQueries({ queryKey: ['users', 'list'] })
    },
  })

  if (user.status === 'WITHDRAWN') {
    return null
  }

  const suspend = user.status === 'ACTIVE'
  function handleClick() {
    const message = suspend
      ? `${user.name} 회원을 정지할까요? 정지하면 앱을 쓸 수 없습니다.`
      : `${user.name} 회원의 정지를 해제할까요?`
    if (window.confirm(message)) {
      mutation.mutate(suspend ? 'SUSPENDED' : 'ACTIVE')
    }
  }

  return (
    <div className="toolbar">
      <button
        type="button"
        className={suspend ? 'danger' : 'primary'}
        disabled={mutation.isPending}
        onClick={handleClick}
      >
        {suspend ? '회원 정지' : '정지 해제'}
      </button>
      {mutation.error && (
        <span className="error-text" role="alert">
          {toApiError(mutation.error).message}
        </span>
      )}
    </div>
  )
}
