/** 서버의 공통 응답 형식 (urijip-server의 ApiResponse) */
export interface ApiResponse<T> {
  success: boolean
  data: T | null
  error: ApiErrorBody | null
}

export interface ApiErrorBody {
  code: string
  message: string
}

/** 서버가 실패로 응답했을 때 던지는 에러. code로 원인을 구분한다. */
export class ApiError extends Error {
  readonly code: string
  readonly status: number

  constructor(code: string, message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.code = code
    this.status = status
  }
}

/** 서버의 목록 응답 (PageResponse). page는 0부터 센다. */
export interface Page<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}
