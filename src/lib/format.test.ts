import { describe, expect, it } from 'vitest'
import { formatDateTime, formatNumber } from '@/lib/format'

describe('formatDateTime', () => {
  it('서울 시간으로 보여 준다', () => {
    expect(formatDateTime('2026-12-15T01:30:00Z')).toBe('2026. 12. 15. 10:30')
  })

  it('값이 없으면 -를 보여 준다', () => {
    expect(formatDateTime(null)).toBe('-')
  })
})

describe('formatNumber', () => {
  it('천 단위 쉼표를 넣는다', () => {
    expect(formatNumber(12345)).toBe('12,345')
  })
})
