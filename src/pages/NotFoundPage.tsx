import { Link } from 'react-router'

export default function NotFoundPage() {
  return (
    <section>
      <h2>페이지를 찾을 수 없습니다</h2>
      <p>
        <Link to="/">대시보드로 가기</Link>
      </p>
    </section>
  )
}
