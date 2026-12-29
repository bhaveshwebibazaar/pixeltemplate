import Link from '../components/Link'
import { ArrowLeft, ArrowRight, CalendarDays } from 'lucide-react'
import { coverOf } from '../data/blog'
import ArticleBody from './ArticleBody'
import './Blog.css'

/** One blog article, shown on this site. Body text comes from blog-content.json
 *  (sanitized copy of the original article: headings, paragraphs, lists, links). */
const fmt = (d) => new Date(`${d}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

export default function BlogPost({ posts, slug, html }) {
  const index = posts.findIndex((p) => p.slug === slug)
  const post = posts[index]
  const related = [...posts.slice(index + 1), ...posts.slice(0, index)].slice(0, 3)

  return (
    <main className="blg-post">
      <section className="blg-post-hero">
        <div className="container blg-post-narrow">
          <Link className="blg-back" to="/blog"><ArrowLeft size={16} aria-hidden="true" /> All articles</Link>
          <span className="blg-post-meta">
            <span className="blg-post-cat">{post.category}</span>
            <span className="blg-date"><CalendarDays size={14} aria-hidden="true" /><time dateTime={post.date}>{fmt(post.date)}</time></span>
          </span>
          <h1>{post.title}</h1>
        </div>
        <div className="container blg-post-wide">
          <img className="blg-post-cover" src={coverOf(post)} alt="" width={post.w} height={post.h} decoding="async" fetchPriority="high" />
        </div>
      </section>

      <ArticleBody html={html || `<p>${post.excerpt}</p>`} />

      {related.length > 0 && (
        <section className="blg-related container" aria-labelledby="blg-related-h">
          <h2 id="blg-related-h">More articles</h2>
          <ul className="blg-grid">
            {related.map((p) => (
              <li className="blg-card" key={p.slug}>
                <Link to={`/blog/${p.slug}`}>
                  <span className="blg-media">
                    <img src={coverOf(p)} alt="" width={p.w} height={p.h} loading="lazy" decoding="async" />
                    <span className="blg-tag">{p.category}</span>
                  </span>
                  <span className="blg-body">
                    <span className="blg-date"><CalendarDays size={14} aria-hidden="true" />{fmt(p.date)}</span>
                    <h3>{p.title}</h3>
                    <span className="blg-ex">{p.excerpt}</span>
                    <span className="blg-more">Read article <ArrowRight size={15} aria-hidden="true" /></span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  )
}
