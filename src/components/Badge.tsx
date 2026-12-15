import './Badge.css'

export type BadgeTone = 'gray' | 'green' | 'red' | 'blue' | 'yellow'

interface BadgeProps {
  tone: BadgeTone
  children: string
}

/** 상태를 색으로 구분해 보여 주는 작은 표시. */
export default function Badge({ tone, children }: BadgeProps) {
  return <span className={`badge badge-${tone}`}>{children}</span>
}
