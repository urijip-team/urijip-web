# urijip-web

가족 안전 + 소통 앱 '우리집'의 관리자 웹입니다. 운영자가 회원·가족 그룹·신고·문의·공지를 관리합니다.

> 개발 준비 중입니다. 프로젝트를 세팅하면 이 문서를 함께 채웁니다.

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

- React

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
