import axios, { AxiosError, type AxiosRequestConfig } from 'axios'
import { env } from '@/config/env'
import { ApiError, type ApiResponse } from '@/api/types'
import { tokenStorage } from '@/auth/tokenStorage'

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
