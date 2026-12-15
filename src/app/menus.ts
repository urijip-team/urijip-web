export interface Menu {
  path: string
  label: string
}

/** 사이드바 메뉴. README의 주요 기능 표와 같은 순서다. */
export const menus: Menu[] = [
  { path: '/', label: '대시보드' },
  { path: '/users', label: '회원 관리' },
  { path: '/families', label: '가족 관리' },
  { path: '/reports', label: '신고 관리' },
  { path: '/inquiries', label: '문의 관리' },
  { path: '/notices', label: '공지 관리' },
  { path: '/logs', label: '관리자 기록' },
]
