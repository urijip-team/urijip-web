import axios, { AxiosError, type AxiosRequestConfig, type InternalAxiosRequestConfig } from 'axios'
import { env } from '@/config/env'
import { ApiError, type ApiResponse } from '@/api/types'
import { tokenStorage, type Tokens } from '@/auth/tokenStorage'

export const http = axios.create({
  baseURL: env.apiBaseUrl,
  headers: { 'Content-Type': 'application/json' },
})

// 저장된 Access 토큰을 모든 요청에 붙인다.
http.interceptors.request.use((config) => {
  const accessToken = tokenStorage.getAccessToken()
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`
  }
  return config
})

type RetriableConfig = InternalAxiosRequestConfig & { _retried?: boolean }

let sessionExpiredListener: (() => void) | null = null

/** 토큰 재발급까지 실패해 다시 로그인해야 할 때 부를 함수를 정한다. */
export function onSessionExpired(listener: () => void) {
  sessionExpiredListener = listener
  return () => {
    if (sessionExpiredListener === listener) {
      sessionExpiredListener = null
    }
  }
}

let reissuing: Promise<string> | null = null

// 여러 요청이 동시에 만료돼도 재발급은 한 번만 한다.
function reissueAccessToken(): Promise<string> {
  reissuing ??= (async () => {
    const refreshToken = tokenStorage.getRefreshToken()
    if (!refreshToken) {
      throw new ApiError('INVALID_TOKEN', '다시 로그인해 주세요.', 401)
    }
    // http를 쓰면 이 요청에도 인터셉터가 걸리므로 axios로 바로 보낸다.
    const response = await axios.post<ApiResponse<Tokens>>(`${env.apiBaseUrl}/api/auth/reissue`, {
      refreshToken,
    })
    const tokens = response.data.data as Tokens
    tokenStorage.save(tokens)
    return tokens.accessToken
  })().finally(() => {
    reissuing = null
  })
  return reissuing
}

// Access 토큰이 만료되면(TOKEN_EXPIRED) 재발급받아 한 번 다시 보낸다.
http.interceptors.response.use(undefined, async (e: unknown) => {
  const error = toApiError(e)
  const config = (e as AxiosError).config as RetriableConfig | undefined
  if (error.code !== 'TOKEN_EXPIRED' || !config || config._retried) {
    throw e
  }
  config._retried = true
  try {
    const accessToken = await reissueAccessToken()
    config.headers.Authorization = `Bearer ${accessToken}`
    return http.request(config)
  } catch (reissueError) {
    tokenStorage.clear()
    sessionExpiredListener?.()
    throw reissueError
  }
})

/** 요청을 보내고 ApiResponse의 data만 돌려준다. 실패하면 ApiError를 던진다. */
export async function request<T>(config: AxiosRequestConfig): Promise<T> {
  try {
    const response = await http.request<ApiResponse<T>>(config)
    return response.data.data as T
  } catch (e) {
    throw toApiError(e)
  }
}

export function toApiError(e: unknown): ApiError {
  if (e instanceof ApiError) {
    return e
  }
  if (e instanceof AxiosError) {
    const body = e.response?.data as ApiResponse<unknown> | undefined
    if (body?.error) {
      return new ApiError(body.error.code, body.error.message, e.response?.status ?? 0)
    }
    return new ApiError('NETWORK_ERROR', '서버에 연결할 수 없습니다.', e.response?.status ?? 0)
  }
  return new ApiError('UNKNOWN_ERROR', '알 수 없는 오류가 발생했습니다.', 0)
}
