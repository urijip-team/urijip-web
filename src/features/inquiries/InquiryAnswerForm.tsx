import { useState, type FormEvent } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toApiError } from '@/api/client'
import { inquiriesApi, MAX_ANSWER_LENGTH } from '@/features/inquiries/inquiriesApi'

/** 답변하지 않은 문의에 답변을 단다. */
export default function InquiryAnswerForm({ inquiryId }: { inquiryId: number }) {
  const [answer, setAnswer] = useState('')
  const queryClient = useQueryClient()
  const mutation = useMutation({
    mutationFn: () => inquiriesApi.answer(inquiryId, answer.trim()),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['inquiries'] }),
  })

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (window.confirm('답변을 보낼까요? 보내면 고칠 수 없고, 문의한 회원에게 알림이 갑니다.')) {
      mutation.mutate()
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 8 }}>
      <textarea
        aria-label="답변"
        rows={4}
        maxLength={MAX_ANSWER_LENGTH}
        value={answer}
        onChange={(e) => setAnswer(e.target.value)}
        placeholder="답변을 입력하세요"
      />
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <button type="submit" className="primary" disabled={!answer.trim() || mutation.isPending}>
          답변 보내기
        </button>
        <span className="muted">
          {answer.length} / {MAX_ANSWER_LENGTH}
        </span>
        {mutation.error && (
          <span className="error-text" role="alert">
            {toApiError(mutation.error).message}
          </span>
        )}
      </div>
    </form>
  )
}
