import { useState, type FormEvent } from 'react'
import {
  MAX_CONTENT_LENGTH,
  MAX_TITLE_LENGTH,
  type NoticeInput,
} from '@/features/notices/noticesApi'

interface NoticeFormProps {
  initial?: { title: string; content: string }
  submitLabel: string
  submitting: boolean
  onSubmit: (input: NoticeInput) => void
  onCancel: () => void
}

/** 공지 작성·수정 양식. */
export default function NoticeForm({
  initial,
  submitLabel,
  submitting,
  onSubmit,
  onCancel,
}: NoticeFormProps) {
  const [title, setTitle] = useState(initial?.title ?? '')
  const [content, setContent] = useState(initial?.content ?? '')
  const [push, setPush] = useState(false)
  const valid = title.trim() !== '' && content.trim() !== ''

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (push && !window.confirm('모든 회원에게 푸시 알림을 보냅니다. 계속할까요?')) {
      return
    }
    onSubmit({ title: title.trim(), content: content.trim(), push })
  }

  return (
    <form className="card" onSubmit={handleSubmit} style={{ display: 'grid', gap: 12 }}>
      <input
        aria-label="제목"
        placeholder="제목"
        maxLength={MAX_TITLE_LENGTH}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <textarea
        aria-label="내용"
        placeholder="내용"
        rows={8}
        maxLength={MAX_CONTENT_LENGTH}
        value={content}
        onChange={(e) => setContent(e.target.value)}
      />
      <label>
        <input type="checkbox" checked={push} onChange={(e) => setPush(e.target.checked)} /> 모든
        회원에게 푸시 알림 보내기
      </label>
      <div className="toolbar" style={{ margin: 0 }}>
        <button type="submit" className="primary" disabled={!valid || submitting}>
          {submitLabel}
        </button>
        <button type="button" onClick={onCancel}>
          취소
        </button>
      </div>
    </form>
  )
}
