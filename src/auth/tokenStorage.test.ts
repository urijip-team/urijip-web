import { describe, expect, it } from 'vitest'
import { tokenStorage } from '@/auth/tokenStorage'

describe('tokenStorage', () => {
  it('저장한 토큰을 읽고 지운다', () => {
    tokenStorage.save({ accessToken: 'access', refreshToken: 'refresh' })

    expect(tokenStorage.getAccessToken()).toBe('access')
    expect(tokenStorage.getRefreshToken()).toBe('refresh')

    tokenStorage.clear()

    expect(tokenStorage.getAccessToken()).toBeNull()
    expect(tokenStorage.getRefreshToken()).toBeNull()
  })
})
