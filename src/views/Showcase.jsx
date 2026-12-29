'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Link from '../components/Link'
import { ArrowDown, ArrowRight, ArrowUpRight, Globe, LayoutGrid, Store } from 'lucide-react'
import { useThemes } from '../components/ThemesContext'
import ThemeLink from '../components/ThemeLink'

/** Showcase — real, live Shopify stores built with Pixel Template themes. */
const ALL = 'All stores'
const PAGE_SIZE = 15 // stores shown first, and added by each "Load more"

export default function Showcase({ stores }) {
  const { themes } = useThemes()
  const [filter, setFilter] = useState(ALL)
  const [count, setCount] = useState(PAGE_SIZE)
  const gridRef = useRef(null)
  const focusFrom = useRef(null)

  const categories = useMemo(() => {
    const counts = new Map()
    stores.forEach((s) => counts.set(s.category, (counts.get(s.category) || 0) + 1))
    return [[ALL, stores.length], ...[...counts].sort((a, b) => b[1] - a[1])]
  }, [stores])

  const list = filter === ALL ? stores : stores.filter((s) => s.category === filter)
  const shown = list.slice(0, count)
  const next = Math.min(PAGE_SIZE, list.length - shown.length)

  const pickFilter = (name) => { setFilter(name); setCount(PAGE_SIZE) }
  const loadMore = () => { focusFrom.current = shown.length; setCount(count + PAGE_SIZE) }

  // Keyboard and screen reader users continue at the first new store.
  useEffect(() => {
    if (focusFrom.current === null) return
    gridRef.current.children[focusFrom.current]?.querySelector('a').focus({ preventScroll: true })
    focusFrom.current = null
  }, [count])

  return (
    <main className="scs">
      <section className="scs-hero">
        <div className="container scs-hero-inner">          
          <h1>Real stores, <span className="px-hl is-split"><span>built with</span> <br /><span>our themes</span></span></h1>          
        </div>
      </section>

      <section className="scs-body">
        <div className="container">
          <div className="scs-filters" role="group" aria-label="Filter stores by industry">
            {categories.map(([name, n]) => (
              <button key={name} type="button" className={`scs-chip${filter === name ? ' is-on' : ''}`} aria-pressed={filter === name} onClick={() => pickFilter(name)}>
                {name === ALL && <LayoutGrid size={15} aria-hidden="true" />}{name}<span>{n}</span>
              </button>
            ))}
          </div>

          <ul className="scs-grid" ref={gridRef}>
            {shown.map((s) => {
              const theme = themes.find((t) => t.id === s.theme)
              const host = new URL(s.url).hostname.replace(/^www\./, '')
              return (
                <li key={s.slug} className="scs-card">
                  <a className="scs-shot" href={s.url} target="_blank" rel="noopener nofollow" aria-label={`Visit ${s.name} (opens in a new tab)`}>
                    <span className="scs-bar" aria-hidden="true"><i /><i /><i /><em>{host}</em></span>
                    <span className="scs-frame">
                      <img src={s.img} alt={`${s.name} homepage`} width="640" height="800" loading="lazy" decoding="async" />
                    </span>
                    <span className="scs-visit" aria-hidden="true">Visit store <ArrowUpRight size={15} /></span>
                  </a>
                  <div className="scs-meta">
                    <div>
                      <h2>{s.name}</h2>
                      <p>{s.text}</p>
                    </div>
                    <span className="scs-cat">{s.category}</span>
                  </div>
                  <div className="scs-foot">
                    {theme ? <ThemeLink className="scs-theme" id={theme.id} href={theme.href} content="showcase-card">
                      <Store size={14} aria-hidden="true" /> Built with <strong>{theme.name}</strong>
                    </ThemeLink> : <span />}
                    <span className="scs-host"><Globe size={13} aria-hidden="true" /> {host}</span>
                  </div>
                </li>
              )
            })}
          </ul>

          <div className="scs-more">
            <p aria-live="polite">Showing <strong>{shown.length}</strong> of <strong>{list.length}</strong> stores</p>
            <span className="scs-progress" aria-hidden="true"><i style={{ width: `${(shown.length / list.length) * 100}%` }} /></span>
            {next > 0 && (
              <button type="button" className="scs-btn" onClick={loadMore}>Load {next} more <ArrowDown size={17} aria-hidden="true" /></button>
            )}
          </div>

          <div className="scs-cta">
            <div>
              <h2>Your store could be next</h2>
              <p>Pick a theme, and our team can help you launch. Already live on a Pixel Template theme? Send us your store and we may feature it here.</p>
            </div>
            <div className="scs-cta-actions">
              <Link className="scs-btn scs-btn-light" to="/themes">Browse themes <ArrowRight size={16} aria-hidden="true" /></Link>
              <Link className="scs-btn scs-btn-ghost" to="/contact">Submit your store</Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
