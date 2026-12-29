'use client'

import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowUpRight, LayoutGrid, Star } from 'lucide-react'
import { PRESET_IMAGE, presetThumb } from '../data/themeShowcase'
import { THEME_ICONS, themeTile } from '../components/themeIcons'
import ThemeLink from '../components/ThemeLink'
import { fromThemes } from '../components/ThemesContext'
import { withUtm } from '../utils/utm'

/**
 * Themes — one card per demo (preset) of every Pixel Template theme, with its
 * real screenshot. Content: public/data/themes.json and theme-reviews.json.
 */
const ALL = 'all'
const PAGE_SIZE = 15 // demos shown first, and added by each "Load more"

// Each theme's main demo first, so all themes show at the top; then the other demos, theme by theme.
const useDemos = fromThemes(({ themes }) => {
  const demos = themes.flatMap((theme) => theme.presets.map((preset, i) => ({ theme, preset, main: i === 0 })))
  return { themes, demos: [...demos.filter((d) => d.main), ...demos.filter((d) => !d.main)] }
})

function DemoCard({ theme, preset, eager }) {
  const img = presetThumb(preset.img)
  const Icon = THEME_ICONS[theme.icon]
  const { reviews } = theme
  const demoHref = withUtm(preset.demo, 'themes-page-demo', theme.id)

  return (
    <li className="thp-card">
      <div className="thp-shot">
        <span className="thp-bar" aria-hidden="true"><i /><i /><i /><em>{new URL(preset.demo).hostname}</em></span>
        <span className="thp-frame">
          <img
            src={img.src}
            srcSet={img.srcSet}
            sizes="(max-width: 700px) 92vw, (max-width: 1100px) 46vw, 390px"
            width={PRESET_IMAGE.width}
            height={PRESET_IMAGE.height}
            alt=""
            loading={eager ? 'eager' : 'lazy'}
            decoding="async"
          />
        </span>
        {theme.badge && <span className="thp-badge">{theme.badge}</span>}
      </div>

      <div className="thp-body">
        <div className="thp-head">
          <span className="thp-tile" style={themeTile(theme.id)} aria-hidden="true"><Icon size={20} strokeWidth={1.8} /></span>
          <div>
            <h2>{preset.name}</h2>
            <p>{theme.name} theme</p>
          </div>
          <strong className="thp-price">{theme.price}</strong>
        </div>

        {reviews?.total > 0 && (
          <p className="thp-rating"><Star size={14} aria-hidden="true" /> <strong>{Math.floor((reviews.positive / reviews.total) * 100)}% positive</strong> from {reviews.total} reviews</p>
        )}

        <div className="thp-actions">
          <a className="thp-btn" href={demoHref} target="_blank" rel="noopener">
            Live demo<span className="sr-only"> of {preset.name} (opens in a new tab)</span> <ArrowUpRight size={16} aria-hidden="true" />
          </a>
          {/* covers the whole card (see .thp-more-link::after); only "Live demo" sits above it */}
          <ThemeLink className="thp-more-link" id={theme.id} href={preset.href} content="themes-page">{theme.name} details</ThemeLink>
        </div>
      </div>
    </li>
  )
}

export default function Themes() {
  const { themes, demos } = useDemos()
  const [filter, setFilter] = useState(ALL)
  const [count, setCount] = useState(PAGE_SIZE)
  const gridRef = useRef(null)
  const focusFrom = useRef(null)

  const list = filter === ALL ? demos : demos.filter((d) => d.theme.id === filter)
  const shown = list.slice(0, count)
  const next = Math.min(PAGE_SIZE, list.length - shown.length)

  const pick = (id) => { setFilter(id); setCount(PAGE_SIZE) }
  const loadMore = () => { focusFrom.current = shown.length; setCount(count + PAGE_SIZE) }

  // Keyboard and screen reader users continue at the first new demo.
  useEffect(() => {
    if (focusFrom.current === null) return
    gridRef.current.children[focusFrom.current]?.querySelector('a').focus({ preventScroll: true })
    focusFrom.current = null
  }, [count])

  return (
    <main className="thp">
      <section className="thp-hero">
        <div className="container">
          <span className="thp-eyebrow"><LayoutGrid size={15} aria-hidden="true" /> Shopify themes</span>
          <h1>Find the right theme <span className="px-hl is-low">for your store</span></h1>
          <p>{themes.length} themes, {demos.length} ready-made store designs. Open a live demo to see how your store could look.</p>
        </div>
      </section>

      <section className="container thp-list" aria-label="Theme demos">
        <div className="thp-filters" role="group" aria-label="Filter demos by theme">
          {[{ id: ALL, name: 'All demos', n: demos.length }, ...themes.map((t) => ({ id: t.id, name: t.name, n: t.presets.length }))].map(({ id, name, n }) => (
            <button key={id} type="button" className={filter === id ? 'is-on' : undefined} aria-pressed={filter === id} onClick={() => pick(id)}>{name}<span>{n}</span></button>
          ))}
        </div>

        <ul className="thp-grid" ref={gridRef}>
          {shown.map(({ theme, preset }, i) => <DemoCard key={`${theme.id}-${preset.name}`} theme={theme} preset={preset} eager={i < 3} />)}
        </ul>

        <div className="thp-loadmore">
          <p aria-live="polite">Showing <strong>{shown.length}</strong> of <strong>{list.length}</strong> {list.length === 1 ? 'demo' : 'demos'}</p>
          {next > 0 && <button type="button" className="thp-btn" onClick={loadMore}>Load {next} more <ArrowDown size={16} aria-hidden="true" /></button>}
        </div>
      </section>
    </main>
  )
}
