export default function PageBanner({ eyebrow, title, text }) {
  return (
    <section className="page-banner">
      <div className="container">
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h1>{title}</h1>
        {text && <p>{text}</p>}
      </div>
    </section>
  )
}
