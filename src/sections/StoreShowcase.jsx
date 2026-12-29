// client component: otherwise Next.js writes all store cards into the home page HTML twice
'use client'

import { ArrowUpRight, Globe2, Store } from 'lucide-react'
import SectionHeading from '../components/SectionHeading'

/**
 * Store showcase (home) — real, live stores built on our themes, in five
 * columns that each scroll vertically in a loop, alternating up and down
 * (pure CSS; a column pauses while hovered). Each column is rendered twice for a seamless
 * loop; the copy is hidden from assistive tech and keyboard focus.
 */
const COLUMN_COUNT = 5
function Tile({ s, copy }) {
  const host = new URL(s.url).hostname.replace(/^www\./, '')
  return (
    <li className="ssw-tile" aria-hidden={copy || undefined}>
      <a href={s.url} target="_blank" rel="noopener nofollow" tabIndex={copy ? -1 : undefined}>
        <img src={s.img} alt={copy ? '' : `${s.name} homepage`} width="640" height="800" loading="lazy" decoding="async" draggable="false" />
        <span className="ssw-info">
          <span className="ssw-name">{s.name}</span>
          <span className="ssw-host">{host} <ArrowUpRight size={13} aria-hidden="true" /></span>
        </span>
        {!copy && <span className="sr-only"> (opens in a new tab)</span>}
      </a>
    </li>
  )
}

export default function StoreShowcase({ stores, copy }) {
  const per = stores.length / COLUMN_COUNT
  const columns = Array.from({ length: COLUMN_COUNT }, (_, c) => stores.slice(Math.round(c * per), Math.round((c + 1) * per)))
  const industries = new Set(stores.map((s) => s.category)).size

  return (
    <section className="ssw" aria-labelledby="ssw-title">
      <div className="container ssw-head">
        <SectionHeading
          id="ssw-title"
          eyebrow={copy.eyebrow}
          icon={Store}
          align="center"
          title={<>{copy.title} <span className="px-hl is-low">{copy.titleAccent}</span> {copy.titleEnd}</>}
          text={copy.text}
        />
        <ul className="ssw-stats">
          <li><strong>{stores.length}+</strong> live stores</li>
          <li><strong>{industries}</strong> industries</li>
          <li><Globe2 size={16} aria-hidden="true" /> Stores worldwide</li>
        </ul>
      </div>

      <div className="ssw-stage">
        <div className="ssw-cols">
          {columns.map((col, c) => (
            <ul className={`ssw-col${c % 2 ? ' is-down' : ''}`} key={c} style={{ '--dur': `${col.length * 1.6}s` }}>
              {col.map((st) => <Tile key={st.slug} s={st} />)}
              {col.map((st) => <Tile key={`${st.slug}-c`} s={st} copy />)}
            </ul>
          ))}
        </div>
      </div>
    </section>
  )
}
