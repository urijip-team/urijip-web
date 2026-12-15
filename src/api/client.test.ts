import { AxiosError, AxiosHeaders } from 'axios'
import { describe, expect, it } from 'vitest'
import { toApiError } from '@/api/client'
import { ApiError } from '@/api/types'

function axiosErrorWith(status: number, data: unknown) {
  const config = { headers: new AxiosHeaders() }
  return new AxiosError('fail', 'ERR', config, null, {
    status,
    statusText: '',
    headers: {},
    config,
    data,
  })
}

describe('toApiError', () => {
  it('서버가 보낸 에러 코드와 메시지를 꺼낸다', () => {
    const error = toApiError(
      axiosErrorWith(403, {
        success: false,
        data: null,
        error: { code: 'ACCESS_DENIED', message: '권한이 없습니다' },
      }),
    )

    expect(error).toBeInstanceOf(ApiError)
    expect(error.code).toBe('ACCESS_DENIED')
    expect(error.message).toBe('권한이 없습니다')
    expect(error.status).toBe(403)
  })

  it('응답 본문이 없으면 NETWORK_ERROR로 바꾼다', () => {
    const error = toApiError(new AxiosError('Network Error'))

    expect(error.code).toBe('NETWORK_ERROR')
  })

  it('ApiError는 그대로 돌려준다', () => {
    const original = new ApiError('TOKEN_EXPIRED', '만료', 401)

    expect(toApiError(original)).toBe(original)
  })
})
