'use client'

import { useMemo, useState } from 'react'
import Link from '../components/Link'
import { ArrowRight, CalendarDays, Newspaper, Search, X } from 'lucide-react'
import { coverOf } from '../data/blog'
import './Blog.css'

/**
 * Blog — guides for Shopify merchants. Cards open the full article on
 * this site (/blog/:slug).
 */
const ALL = 'All articles'
const PAGE = 9
const fmt = (d) => new Date(`${d}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
const href = (p) => `/blog/${p.slug}`

function PostCard({ p }) {
  return (
    <li className="blg-card">
      <Link to={href(p)}>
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
  )
}

export default function Blog({ posts }) {
  const [featured] = posts
  const [cat, setCat] = useState(ALL)
  const [q, setQ] = useState('')
  const [shown, setShown] = useState(PAGE)

  const cats = useMemo(() => [ALL, ...new Set(posts.map((p) => p.category))], [posts])
  const filtering = cat !== ALL || q.trim()
  const list = useMemo(() => {
    const term = q.trim().toLowerCase()
    return (filtering ? posts : posts.slice(1)).filter((p) =>
      (cat === ALL || p.category === cat) && (!term || `${p.title} ${p.excerpt}`.toLowerCase().includes(term)))
  }, [posts, cat, q, filtering])

  const pick = (c) => { setCat(c); setShown(PAGE) }

  return (
    <main className="blg">
      <section className="blg-hero">
        <div className="container">
          <div className="blg-hero-top">
            <div>
              <span className="blg-eyebrow"><Newspaper size={15} aria-hidden="true" /> Blog</span>
              <h1>Ideas to grow your <span className="px-hl is-low">Shopify store</span></h1>
              <p>Practical guides on store design, speed, SEO and selling, written for Shopify merchants.</p>
            </div>
            <Link className="blg-news-link" to="/news">
              <span className="blg-dot" aria-hidden="true" />
              <span><strong>Theme updates</strong> See the latest releases</span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>

          <Link className="blg-featured" to={href(featured)}>
            <span className="blg-featured-media">
              <img src={coverOf(featured)} alt="" width={featured.w} height={featured.h} decoding="async" fetchPriority="high" />
            </span>
            <span className="blg-featured-copy">
              <span className="blg-featured-label">Latest article · {featured.category}</span>
              <h2>{featured.title}</h2>
              <span className="blg-ex">{featured.excerpt}</span>
              <span className="blg-featured-foot">
                <span className="blg-date"><CalendarDays size={14} aria-hidden="true" />{fmt(featured.date)}</span>
                <span className="blg-cta">Read article <ArrowRight size={16} aria-hidden="true" /></span>
              </span>
            </span>
          </Link>
        </div>
      </section>

      <section className="blg-list container" aria-labelledby="blg-all">
        <div className="blg-toolbar">
          <h2 id="blg-all">{filtering ? `${list.length} article${list.length === 1 ? '' : 's'}` : 'More articles'}</h2>
          <div className="blg-tools">
            <div className="blg-cats" role="group" aria-label="Filter by topic">
              {cats.map((c) => (
                <button key={c} type="button" className={c === cat ? 'is-on' : ''} aria-pressed={c === cat} onClick={() => pick(c)}>{c}</button>
              ))}
            </div>
            <label className="blg-search">
              <Search size={16} aria-hidden="true" />
              <span className="sr-only">Search articles</span>
              <input type="search" value={q} placeholder="Search articles" onChange={(e) => { setQ(e.target.value); setShown(PAGE) }} />
              {q && <button type="button" aria-label="Clear search" onClick={() => setQ('')}><X size={15} /></button>}
            </label>
          </div>
        </div>

        {list.length ? (
          <ul className="blg-grid">{list.slice(0, shown).map((p) => <PostCard key={p.slug} p={p} />)}</ul>
        ) : (
          <p className="blg-empty">No articles match “{q}”. Try another word.</p>
        )}

        {shown < list.length && (
          <div className="blg-more-wrap">
            <button type="button" className="blg-load" onClick={() => setShown((n) => n + PAGE)}>
              Load more articles <span>{list.length - shown} left</span>
            </button>
          </div>
        )}
      </section>
    </main>
  )
}
