# urijip-web

가족 안전 + 소통 앱 '우리집'의 관리자 웹입니다. 운영자가 회원·가족 그룹·신고·문의·공지를 관리합니다.

## 주요 기능

| 메뉴 | 설명 |
| --- | --- |
| 대시보드 | 회원·가족 등 운영 통계 |
| 회원 관리 | 회원 조회, 정지·해제 |
| 가족 관리 | 가족 그룹 조회, 정지·해제 |
| 신고 관리 | 신고 조회와 처리 |
| 문의 관리 | 문의 조회와 답변 (답변하면 문의한 회원에게 푸시) |
| 공지 관리 | 공지 작성·수정·삭제, 전체 푸시 |
| 관리자 기록 | 관리자가 한 작업(정지, 처리, 답변, 작성·수정·삭제) 내역 |

## 기술 스택

| 기술 | 용도 |
| --- | --- |
| React 19 + TypeScript | 화면 |
| Vite | 개발 서버, 빌드 |
| React Router | 화면 이동 |
| TanStack Query | 서버 데이터 조회·캐시 |
| axios | HTTP 요청 (토큰 자동 첨부, 만료 시 재발급) |
| oxlint, Prettier | 린트, 코드 형식 |
| Vitest, Testing Library | 테스트 |
| GitHub Actions | PR마다 린트·테스트·빌드 |

## 시작하기

준비물은 Node.js 26입니다(`.nvmrc`). 서버([urijip-server](https://github.com/urijip-team/urijip-server))를 로컬에서 함께 띄워 둡니다.

```bash
git clone https://github.com/urijip-team/urijip-web.git
cd urijip-web
npm install
cp .env.example .env.local   # 서버 주소. 기본값은 http://localhost:8080
npm run dev                  # http://localhost:5173
```

| 명령 | 내용 |
| --- | --- |
| `npm run dev` | 개발 서버 |
| `npm run build` | 타입 검사 + 빌드 (`dist/`) |
| `npm test` | 테스트 |
| `npm run lint` | 린트 |
| `npm run format` | 코드 형식 맞추기 |

## 폴더 구조

```
src/
├── api/          # axios 클라이언트, 공통 응답 타입(ApiResponse, ApiError)
├── app/          # 라우터, 메뉴, TanStack Query 설정
├── auth/         # 로그인 API, 토큰 저장, AuthProvider, useAuth
├── components/   # 레이아웃, 로그인 확인, 페이지 이동, 상태 표시 등 공통 컴포넌트
├── config/       # 환경변수
├── features/     # 메뉴별 API와 화면
│   ├── dashboard/   # 대시보드 (GET /admin/stats)
│   ├── users/       # 회원 관리 (/admin/users)
│   ├── families/    # 가족 관리 (/admin/families)
│   ├── reports/     # 신고 관리 (/admin/reports)
│   ├── inquiries/   # 문의 관리 (/admin/inquiries)
│   ├── notices/     # 공지 관리 (/admin/notices, 목록은 GET /api/notices)
│   └── adminLogs/   # 관리자 기록 (/admin/logs)
├── lib/          # 날짜·숫자 표시
├── pages/        # 로그인, 404
└── test/         # 테스트 설정, 화면 테스트 도우미(renderPage)
```

- 서버를 부를 때는 `api/client`의 `request`를 씁니다. 응답의 `data`만 돌려주고, 실패하면 `ApiError`(`code`, `message`, `status`)를 던집니다.
- Access 토큰이 만료되면(`TOKEN_EXPIRED`) 자동으로 재발급받아 다시 보냅니다. 재발급도 실패하면 로그인 화면으로 돌아갑니다.
- 메뉴마다 `features/<메뉴>/`에 `xxxApi.ts`(요청과 타입)와 화면을 둡니다. 새 화면은 `app/router.tsx`와 `app/menus.ts`에 경로를 추가합니다.
- 목록과 상세는 TanStack Query 키를 `['users', 'list', ...]`, `['users', 'detail', id]`처럼 나눕니다. 데이터를 바꾼 뒤에는 목록 키만 무효화하고 상세는 응답으로 바로 갱신합니다.
- 화면 테스트는 `test/render.tsx`의 `renderPage`로 감싸고, API 모듈을 `vi.mock`으로 바꿉니다.

## 서버 연동

API는 [urijip-server](https://github.com/urijip-team/urijip-server)가 제공합니다. 서버를 로컬에서 띄우면 <http://localhost:8080/swagger-ui.html>에서 API 문서를 볼 수 있습니다.

- 관리자 API는 `/admin/...`이고, ADMIN 계정만 쓸 수 있습니다.

| 경로 | 내용 |
| --- | --- |
| `/admin/auth` | 관리자 로그인 |
| `/admin/stats` | 통계 |
| `/admin/users` | 회원 |
| `/admin/families` | 가족 그룹 |
| `/admin/reports` | 신고 |
| `/admin/inquiries` | 문의 |
| `/admin/notices` | 공지 |
| `/admin/logs` | 관리자 기록 |

- 로그인하면 Access 토큰(30분)과 Refresh 토큰(14일)을 받습니다. 요청마다 `Authorization: Bearer <Access 토큰>` 헤더를 붙입니다.
- 같은 이메일로 10분 안에 5번 틀리면 10분 동안 로그인이 막힙니다(429 `TOO_MANY_LOGIN_ATTEMPTS`).
- 모든 응답은 같은 형식입니다. 실패하면 `error.code`로 원인을 구분합니다.

```json
{ "success": true, "data": { }, "error": null }
{ "success": false, "data": null, "error": { "code": "USER_NOT_FOUND", "message": "존재하지 않는 회원입니다" } }
```

## CORS

서버는 허용한 출처의 브라우저 요청만 받습니다.

- 로컬: `http://localhost:5173`, `http://localhost:3000`. 개발 서버는 이 둘 중 하나의 포트로 띄웁니다.
- 운영: 서버의 `CORS_ALLOWED_ORIGINS` 환경변수에 관리자 웹 주소를 넣어야 합니다.

## 작업 방식

- `main`에 직접 커밋하지 않습니다. 작업마다 `<type>/<짧은-영문-이름>` 브랜치를 만들고 PR로 합칩니다.
- 커밋 메시지와 PR 제목은 `<type>: <한국어 설명>` 형식입니다. type은 `feat`, `fix`, `refactor`, `test`, `docs`, `chore` 중 하나입니다.
- 기능, API, 화면은 노션 기획서(기능명세서, API 명세서)를 따릅니다.
