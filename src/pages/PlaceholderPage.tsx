interface PlaceholderPageProps {
  title: string
}

/** 아직 만들지 않은 화면. 기능을 만들면 각 페이지로 바꾼다. */
export default function PlaceholderPage({ title }: PlaceholderPageProps) {
  return (
    <section>
      <h2>{title}</h2>
      <p>준비 중입니다.</p>
    </section>
  )
}
