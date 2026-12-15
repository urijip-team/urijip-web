const dateTimeFormat = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'Asia/Seoul',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
})

/** 서버의 ISO-8601 시각(+09:00)을 "2026. 12. 15. 10:30" 형식으로 보여 준다. */
export function formatDateTime(value: string | null | undefined): string {
  if (!value) {
    return '-'
  }
  return dateTimeFormat.format(new Date(value))
}

/** 숫자를 천 단위 쉼표로 보여 준다. */
export function formatNumber(value: number): string {
  return value.toLocaleString('ko-KR')
}
