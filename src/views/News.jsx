'use client'

import { useMemo, useState } from 'react'
import Link from '../components/Link'
import { ArrowRight, ArrowUpRight, Bug, ChevronDown, Megaphone, Rocket, Sparkles } from 'lucide-react'
import { releases as allReleases } from '../data/themeReleases'
import { useThemes } from '../components/ThemesContext'
import { THEME_ICONS, themeTile } from '../components/themeIcons'
import ThemeLink from '../components/ThemeLink'
import './News.css'

/**
 * News — theme release notes, taken from each theme's public changelog on
 * the Shopify Theme Store (releases from 2026), newest first.
 */
const ALL = 'all'
const PREVIEW = 4
const fmt = (d, o = { month: 'short', day: 'numeric', year: 'numeric' }) => new Date(`${d}T00:00:00`).toLocaleDateString('en-US', o)
const kind = (title) => (/new|introduc|added/i.test(title) ? 'new' : /fix/i.test(title) ? 'fix' : 'update')
const KIND = { new: { one: 'new feature', many: 'new features', Icon: Sparkles }, fix: { one: 'fix', many: 'fixes', Icon: Bug }, update: { one: 'update', many: 'updates', Icon: Rocket } }

function Tile({ theme, size = 20 }) {
  const Icon = THEME_ICONS[theme.icon]
  return <span className="nws-tile" style={themeTile(theme.id)} aria-hidden="true"><Icon size={size} /></span>
}

function Release({ r, t }) {
  const [open, setOpen] = useState(false)
  const items = r.sections.flatMap((s) => s.items.map((text) => ({ text, k: kind(s.title) })))
  const counts = items.reduce((m, i) => ({ ...m, [i.k]: (m[i.k] || 0) + 1 }), {})
  const shown = open ? items : items.slice(0, PREVIEW)
  const badge = r.version === '1.0.0' ? 'Launch' : /^\d+\.0\.0$/.test(r.version) ? 'Major' : null

  return (
    <article className="nws-card">
      <header className="nws-card-head">
        <Tile theme={t} />
        <div>
          <h3>{t.name} <span className="nws-ver">v{r.version}</span>{badge && <span className="nws-major new-badge">{badge}</span>}</h3>
          <time dateTime={r.date}>{fmt(r.date, { month: 'long', day: 'numeric', year: 'numeric' })}</time>
        </div>
        <ul className="nws-counts" aria-label="Changes in this release">
          {Object.entries(KIND).map(([k, { one, many, Icon }]) => counts[k] ? (
            <li key={k} className={`is-${k}`}><Icon size={13} aria-hidden="true" />{counts[k]} {counts[k] === 1 ? one : many}</li>
          ) : null)}
        </ul>
      </header>

      <ul className="nws-items">
        {shown.map((i, n) => <li key={n} className={`is-${i.k}`}>{i.text}</li>)}
      </ul>

      <footer className="nws-card-foot">
        {items.length > PREVIEW ? (
          <button type="button" className="nws-toggle" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            {open ? 'Show less' : `Show all ${items.length} changes`} <ChevronDown size={16} aria-hidden="true" />
          </button>
        ) : <span />}
        <ThemeLink id={t.id} href={t.href} content="news-page">
          {t.path ? `${t.name} details` : `${t.name} on Theme Store`} <ArrowUpRight size={14} aria-hidden="true" />
        </ThemeLink>
      </footer>
    </article>
  )
}

export default function News() {
  const { themes } = useThemes()
  const [theme, setTheme] = useState(ALL)
  const byId = useMemo(() => Object.fromEntries(themes.map((t) => [t.id, t])), [themes])
  const releases = useMemo(() => allReleases.filter((r) => byId[r.theme]), [byId])
  // latest release per theme (data is sorted newest first)
  const latest = themes.map((t) => releases.find((r) => r.theme === t.id)).filter(Boolean)

  const months = useMemo(() => {
    const list = theme === ALL ? releases : releases.filter((r) => r.theme === theme)
    const groups = new Map()
    list.forEach((r) => {
      const key = r.date.slice(0, 7)
      if (!groups.has(key)) groups.set(key, [])
      groups.get(key).push(r)
    })
    return [...groups]
  }, [releases, theme])

  const total = theme === ALL ? releases.length : releases.filter((r) => r.theme === theme).length

  return (
    <main className="nws">
      <section className="nws-hero">
        <div className="container">
          <span className="nws-eyebrow"><Megaphone size={15} aria-hidden="true" /> News</span>
          <h1>What’s new in <span className="px-hl">our themes</span></h1>
          <p>Every update we ship: new features, fixes and improvements across all {themes.length} Pixel Template themes. Updates are free for everyone who owns the theme.</p>

          <h2 className="nws-sub">Latest versions</h2>
          <ul className="nws-latest">
            {latest.map((r) => (
              <li key={r.theme}>
                <button type="button" onClick={() => { setTheme(r.theme); document.getElementById('nws-feed')?.scrollIntoView({ behavior: 'smooth' }) }}>
                  <Tile theme={byId[r.theme]} size={18} />
                  <span><strong>{byId[r.theme].name}</strong> v{r.version}</span>
                  <time dateTime={r.date}>{fmt(r.date, { month: 'short', day: 'numeric' })}</time>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="container nws-feed" id="nws-feed" aria-labelledby="nws-feed-t">
        <div className="nws-toolbar">
          <h2 id="nws-feed-t">Release notes <span>{total} release{total === 1 ? '' : 's'} in 2026</span></h2>
          <div className="nws-filter" role="group" aria-label="Filter by theme">
            <button type="button" className={theme === ALL ? 'is-on' : ''} aria-pressed={theme === ALL} onClick={() => setTheme(ALL)}>All themes</button>
            {themes.map((t) => (
              <button key={t.id} type="button" className={theme === t.id ? 'is-on' : ''} aria-pressed={theme === t.id} onClick={() => setTheme(t.id)}>{t.name}</button>
            ))}
          </div>
        </div>

        <ol className="nws-timeline">
          {months.map(([key, list]) => (
            <li key={key} className="nws-month">
              <h3 className="nws-month-label"><span>{fmt(`${key}-01`, { month: 'long' })}</span> {key.slice(0, 4)}</h3>
              <div className="nws-month-list">
                {list.map((r) => <Release key={`${r.theme}-${r.version}`} r={r} t={byId[r.theme]} />)}
              </div>
            </li>
          ))}
        </ol>

        <div className="nws-cta">
          <div>
            <h2>Looking for tips and guides?</h2>
            <p>Read our blog for ideas on store design, speed, SEO and selling on Shopify.</p>
          </div>
          <Link className="nws-btn" to="/blog">Visit the blog <ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
      </section>
    </main>
  )
}
