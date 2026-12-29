'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowRight, ArrowUpRight, Layers, Sparkles, Star, Zap } from 'lucide-react'
import { useContent } from '../components/ContentContext'
import { DESIGNER_URL, PRESET_IMAGE, presetImage } from '../data/themeShowcase'
import { fromThemes } from '../components/ThemesContext'
import { withUtm } from '../utils/utm'
import ThemeLink from '../components/ThemeLink'

/**
 * Hero — copy on the left, layered live-theme previews on the right.
 * The previews are a card deck: it rotates on its own, and can be dragged,
 * swiped, clicked or picked from the dots. The front card slowly scrolls a
 * real Pixel Template homepage screenshot and links to that theme.
 */

const useHero = fromThemes(({ themes }) => {
  const slides = themes.map((theme) => ({
    id: theme.id,
    name: theme.name,
    path: theme.path,
    href: theme.href,
    host: new URL(theme.presets[0].demo).host,
    ...presetImage(theme.presets[0].img),
  }))
  return {
    slides,
    start: Math.max(0, slides.findIndex((slide) => slide.id === 'flute')),
    newest: themes.find((theme) => theme.badge) ?? themes[0],
    themeCount: themes.length,
    presetCount: themes.reduce((sum, theme) => sum + theme.presets.length, 0),
  }
})
const AUTOPLAY_MS = 4000
const SWIPE_PX = 50

function slotOf(index, active, count) {
  const offset = (index - active + count) % count
  if (offset === 0) return 'center'
  if (offset === 1) return 'right'
  if (offset === count - 1) return 'left'
  return 'back'
}

function HeroDeck() {
  const { slides, start, presetCount } = useHero()
  const count = slides.length
  const wrap = useCallback((i) => (i + count) % count, [count])
  const [active, setActive] = useState(start)
  const [paused, setPaused] = useState(false)
  const [inView, setInView] = useState(true)
  const [loaded, setLoaded] = useState(() => new Set([wrap(start - 1), start, wrap(start + 1)]))
  const stageRef = useRef(null)
  const drag = useRef({ id: null, x: 0, dx: 0, moved: false })

  const goTo = useCallback((i) => {
    const next = wrap(i)
    setActive(next)
    // fetch the new neighbours' screenshots just before they're needed
    setLoaded((prev) => new Set([...prev, wrap(next - 1), next, wrap(next + 1), wrap(next + 2)]))
  }, [wrap])

  // auto-rotate; restarts after every manual change
  useEffect(() => {
    if (paused || !inView) return undefined
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    const timer = setTimeout(() => goTo(active + 1), AUTOPLAY_MS)
    return () => clearTimeout(timer)
  }, [active, paused, inView, goTo])

  // stop rotating while the hero is off screen
  useEffect(() => {
    const el = stageRef.current
    if (!el || !('IntersectionObserver' in window)) return undefined
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting))
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const setDragX = (px) => stageRef.current?.style.setProperty('--drag', `${px}px`)

  const onPointerDown = (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    drag.current = { id: e.pointerId, x: e.clientX, dx: 0, moved: false }
  }

  const onPointerMove = (e) => {
    const d = drag.current
    if (d.id !== e.pointerId) return
    d.dx = e.clientX - d.x
    if (!d.moved && Math.abs(d.dx) > 6) {
      d.moved = true
      stageRef.current.classList.add('is-dragging')
      try { stageRef.current.setPointerCapture(e.pointerId) } catch { /* pointer already gone */ }
    }
    if (d.moved) setDragX(d.dx)
  }

  const endDrag = (e) => {
    const d = drag.current
    if (d.id !== e.pointerId) return
    d.id = null
    stageRef.current.classList.remove('is-dragging')
    setDragX(0)
    if (d.moved && Math.abs(d.dx) > SWIPE_PX) goTo(active + (d.dx < 0 ? 1 : -1))
  }

  const onSlideClick = (e, index) => {
    // a drag is not a click; a side card is brought to the front instead of opened
    if (drag.current.moved) {
      e.preventDefault()
      drag.current.moved = false
      return
    }
    if (index !== active) {
      e.preventDefault()
      goTo(index)
    }
  }

  return (
    <div
      className="hero-visual"
      role="region"
      aria-roledescription="carousel"
      aria-label="Pixel Template theme previews"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div
        ref={stageRef}
        className="hero-stage"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        {slides.map((slide, index) => {
          const slot = slotOf(index, active, count)
          const isCenter = slot === 'center'
          return (
            <ThemeLink
              key={slide.id}
              id={slide.id}
              className={`hero-slide is-${slot}`}
              href={slide.href}
              content="hero-slider"
              note={false}
              draggable="false"
              tabIndex={isCenter ? 0 : -1}
              aria-hidden={isCenter ? undefined : true}
              aria-label={isCenter ? `${slide.name} Shopify theme${slide.path ? ' details' : ' preview (opens in a new tab)'}` : undefined}
              onClick={(e) => onSlideClick(e, index)}
            >
              <span className="hero-chrome" aria-hidden="true">
                <span className="hero-dots"><i /><i /><i /></span>
                <span className="hero-url">{slide.host}</span>
              </span>
              <span className="hero-screen">
                {loaded.has(index) && (
                  <img
                    src={slide.src}
                    srcSet={slide.srcSet}
                    sizes="(max-width: 560px) 70vw, (max-width: 900px) 300px, 360px"
                    width={PRESET_IMAGE.width}
                    height={PRESET_IMAGE.height}
                    alt=""
                    draggable="false"
                    loading={index === start ? 'eager' : 'lazy'}
                    fetchPriority={index === start ? 'high' : undefined}
                    decoding="async"
                  />
                )}
              </span>
            </ThemeLink>
          )
        })}

        <span className="hero-chip hero-chip-1" aria-hidden="true">
          <span className="hero-chip-icon"><Zap size={16} /></span>
          Speed-optimized
        </span>
        <span className="hero-chip hero-chip-2" aria-hidden="true">
          <span className="hero-chip-icon"><Layers size={16} /></span>
          {presetCount} presets
        </span>
        <span className="hero-chip hero-chip-3" aria-hidden="true">
          <span className="hero-chip-icon"><Sparkles size={16} /></span>
          Conversion-ready
        </span>
      </div>

      <div className="hero-nav">
        <div className="hero-pager">
          {slides.map((slide, index) => (
            <button
              key={slide.id}
              type="button"
              className={index === active ? 'is-active' : ''}
              aria-label={`Show ${slide.name} theme`}
              aria-current={index === active ? 'true' : undefined}
              onClick={() => goTo(index)}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

export default function Hero() {
  const { hero: copy } = useContent()
  const { newest, themeCount, presetCount } = useHero()
  return (
    <section className="hero" aria-labelledby="hero-heading">
      <div className="hero-bg" aria-hidden="true" />

      <div className="container hero-layout">
        {/* ── Copy ── */}
        <div className="hero-copy">
          <ThemeLink className="hero-pill" id={newest.id} href={newest.href} content="hero-new-pill">
            <span className="hero-pill-tag"><Sparkles className="hero-pill-spark" size={12} aria-hidden="true" />New</span>
            {newest.name} theme is live
            <ArrowRight size={15} aria-hidden="true" />
          </ThemeLink>

          <h1 id="hero-heading" className="hero-title">
            {copy.title} <span className="px-hl">{copy.titleAccent}</span>
          </h1>

          <p className="hero-desc">
            {copy.text}
          </p>

          <div className="hero-actions">
            <a className="hero-btn hero-btn-primary" href={withUtm(DESIGNER_URL, 'hero-cta')} target="_blank" rel="noopener">
              Explore our theme
              <ArrowUpRight size={18} aria-hidden="true" />
            </a>
            <a className="hero-btn hero-btn-ghost" href="#themes">
              Compare themes
            </a>
          </div>

          <ul className="hero-proof" aria-label="Pixel Template at a glance">
            <li>
              <span className="hero-stars" aria-hidden="true">
                {Array.from({ length: 5 }, (_, i) => <Star key={i} size={14} />)}
              </span>
              <span><strong>{copy.rating}</strong> positive ratings</span>
            </li>
            <li><span><strong>{themeCount}</strong> premium themes</span></li>
            <li><span><strong>{presetCount}</strong> ready presets</span></li>
          </ul>
        </div>

        {/* ── Visual ── */}
        <HeroDeck />
      </div>
    </section>
  )
}
