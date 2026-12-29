'use client'

import { useEffect, useRef, useState } from 'react'
import {
  ArrowRight, ArrowUpRight, BookOpen, Check, ChevronLeft, ChevronRight,
  Meh, PlayCircle, ShoppingBag, Sparkles, Star, ThumbsDown, ThumbsUp,
} from 'lucide-react'
import Link from '../components/Link'
import SectionHeading from '../components/SectionHeading'
import { THEME_ICONS } from '../components/themeIcons'
import { PRESET_IMAGE, presetImage } from '../data/themeShowcase'
import useLoopSlider from '../hooks/useLoopSlider'
import { withUtm } from '../utils/utm'
import ThemeLink from '../components/ThemeLink'
import { useThemes } from '../components/ThemesContext'

const ICONS = THEME_ICONS

const IMG_SIZES = '(max-width: 1100px) 92vw, 600px'

function preload(id) {
  const img = new Image()
  img.sizes = IMG_SIZES
  img.srcset = presetImage(id).srcSet
}

const initials = (name) =>
  name.replace(/[^\p{L}\p{N} ]/gu, '').split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase()

const REVIEW_MS = 5000

/** One review at a time on a sliding track; auto-advances, pauses on
 *  hover/focus, and follows the pointer while dragging. */
function ReviewSlider({ items, playing, themeName }) {
  const [held, setHeld] = useState(false)
  const count = items.length
  const { index, dragging, animate, go, show, stageProps, trackProps, slides } =
    useLoopSlider({ count, autoplayMs: REVIEW_MS, paused: !playing || held })
  const running = playing && !held && !dragging

  return (
    <div
      className={`tsc-rev-slider${running ? ' is-playing' : ''}`}
      role="region"
      aria-roledescription="carousel"
      aria-label={`${themeName} customer reviews`}
      style={{ '--tsc-rev-ms': `${REVIEW_MS}ms` }}
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setHeld(false) }}
    >
      <div className={`tsc-rev-stage${dragging ? ' is-dragging' : ''}`} aria-live={running ? 'off' : 'polite'} {...stageProps}>
        <div className={`tsc-rev-track${animate ? '' : ' is-jump'}`} {...trackProps('--tsc-rev-gap')}>
          {slides(items).map(({ item, slot, clone, active, live }) => (
            <article
              key={clone ? `clone-${slot}` : item.store}
              className={`tsc-rev${active ? ' is-active' : ''}`}
              role={clone ? undefined : 'group'}
              aria-roledescription={clone ? undefined : 'slide'}
              aria-label={clone ? undefined : `${slot} of ${count}`}
              aria-hidden={live ? undefined : true}
              inert={!live}
            >
              <div className="tsc-rev-head">
                <span className="tsc-rev-avatar" aria-hidden="true">{initials(item.store)}</span>
                <span className="tsc-rev-who">
                  <strong>{item.store}</strong>
                  <time>{item.date}</time>
                </span>
                <span className="tsc-rev-thumb"><ThumbsUp size={14} aria-hidden="true" /> Positive</span>
              </div>
              <blockquote className="tsc-rev-text">{item.text}</blockquote>
            </article>
          ))}
        </div>
      </div>

      <div className="tsc-rev-nav">
        <button type="button" className="tsc-rev-arrow" onClick={() => go(-1)} aria-label="Previous review">
          <ChevronLeft size={16} aria-hidden="true" />
        </button>
        <div className="tsc-rev-dots">
          {items.map((item, k) => (
            <button
              key={item.store}
              type="button"
              className="tsc-rev-dot"
              aria-label={`Show review ${k + 1}`}
              aria-current={k === index}
              onClick={() => show(k)}
            >
              <span />
            </button>
          ))}
        </div>
        <button type="button" className="tsc-rev-arrow" onClick={() => go(1)} aria-label="Next review">
          <ChevronRight size={16} aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}

/** Score summary + real Theme Store reviews (or a "new release" note). */
function ThemeReviews({ theme, items, playing }) {
  const r = theme.reviews
  const headingId = `tsc-rev-${theme.id}`

  if (!r) {
    return (
      <section className="tsc-reviews is-empty" aria-labelledby={headingId}>
        <span className="tsc-rev-new" aria-hidden="true"><Sparkles size={22} /></span>
        <div>
          <h4 id={headingId}>New release</h4>
          <p>{theme.name} just launched on the Shopify Theme Store. Try the demo and be one of the first stores to review it.</p>
        </div>
        <a className="tsc-rev-all" href={withUtm(theme.reviewsHref, 'theme-tab-write-review')} target="_blank" rel="noopener">
          Write a review <ArrowUpRight size={16} aria-hidden="true" />
          <span className="sr-only">(opens in new tab)</span>
        </a>
      </section>
    )
  }

  const bars = [
    { label: 'Positive', value: r.positive, Icon: ThumbsUp, tone: 'pos' },
    { label: 'Neutral', value: r.neutral, Icon: Meh, tone: 'neu' },
    { label: 'Negative', value: r.negative, Icon: ThumbsDown, tone: 'neg' },
  ]

  return (
    <section className="tsc-reviews" aria-labelledby={headingId}>
      <div className="tsc-score">
        <h4 id={headingId} className="sr-only">{theme.name} reviews</h4>
        <p className="tsc-score-num">
          {r.percent}<span>%</span>
        </p>
        <p className="tsc-score-label">positive · {r.total} reviews</p>
        <ul className="tsc-bars">
          {bars.map(({ label, value, Icon, tone }) => (
            <li key={label} className={`is-${tone}`}>
              <Icon size={15} aria-hidden="true" />
              <span className="tsc-bar" aria-hidden="true">
                <span style={{ width: `${r.total ? (value / r.total) * 100 : 0}%` }} />
              </span>
              <span className="tsc-bar-val">
                {value}<span className="sr-only"> {label.toLowerCase()}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>

      <ReviewSlider key={theme.id} items={items} playing={playing} themeName={theme.name} />

      <a className="tsc-rev-all" href={withUtm(theme.reviewsHref, 'theme-tab-all-reviews')} target="_blank" rel="noopener">
        All {r.total} reviews <ArrowUpRight size={16} aria-hidden="true" />
        <span className="sr-only">of {theme.name} on the Shopify Theme Store (opens in new tab)</span>
      </a>
    </section>
  )
}

/** Rating chip: opens the reviews, or the details page for a new theme without any. */
function ReviewsChip({ theme, children }) {
  const path = !theme.reviews && theme.path
  if (path) return <Link className="tsc-chip" to={path}>{children}<span className="sr-only"> – {theme.name} theme details</span></Link>
  return (
    <a className="tsc-chip" href={withUtm(theme.reviewsHref, 'theme-tab-reviews-chip')} target="_blank" rel="noopener">
      {children}<span className="sr-only"> – {theme.name} reviews (opens in new tab)</span>
    </a>
  )
}

function ThemePanel({ theme, reviews, active, playing, presetIndex, cycle, onPreset, onPanEnd }) {
  const preset = theme.presets[presetIndex] ?? theme.presets[0]
  const { src, srcSet } = presetImage(preset.img)
  const next = theme.presets[(presetIndex + 1) % theme.presets.length]

  return (
    <div
      className="tsc-panel"
      role="tabpanel"
      id={`tsc-panel-${theme.id}`}
      aria-labelledby={`tsc-tab-${theme.id}`}
      hidden={!active}
    >
      <div className="tsc-copy">
        <h3 className="tsc-title">
          {theme.name} <span className="tsc-price">{theme.price}</span>
          {theme.badge && (
            <span className="tsc-badge new-badge">
              <Sparkles size={13} aria-hidden="true" />
              {theme.badge}
            </span>
          )}
        </h3>
        <p className="tsc-desc">{theme.description}</p>

        <div className="tsc-meta">
          <ReviewsChip theme={theme}>
            <Star size={15} aria-hidden="true" />
            {theme.reviews
              ? <>{theme.reviews.percent}% positive <span className="tsc-chip-dim">· {theme.reviews.total} reviews</span></>
              : 'New release'}
          </ReviewsChip>
          {theme.docs && (
            <a className="tsc-chip tsc-chip-docs" href={withUtm(theme.docs, 'theme-tab-docs', theme.id)} target="_blank" rel="noopener">
              <BookOpen size={15} aria-hidden="true" />
              Documentation
              <ArrowUpRight size={14} aria-hidden="true" />
              <span className="sr-only"> for {theme.name} (opens in new tab)</span>
            </a>
          )}
        </div>

        <ul className="tsc-features">
          {theme.features.map((feature) => (
            <li key={feature}>
              <Check size={18} strokeWidth={2.6} aria-hidden="true" />
              {feature}
            </li>
          ))}
        </ul>

        <p className="tsc-presets-label" id={`tsc-presets-${theme.id}`}>
          {theme.presets.length} {theme.presets.length === 1 ? 'Preset' : 'Presets'}
        </p>
        <div className="tsc-presets" role="group" aria-labelledby={`tsc-presets-${theme.id}`}>
          {/* a single preset has nothing to switch to, so it opens the theme's details page */}
          {theme.presets.length === 1 && theme.path ? (
            <Link className="tsc-preset is-on" to={theme.path}>
              {preset.name}<span className="sr-only"> theme details</span>
            </Link>
          ) : theme.presets.map((item, index) => (
            <button
              key={item.name}
              type="button"
              className="tsc-preset"
              aria-pressed={index === presetIndex}
              onClick={() => onPreset(index)}
            >
              {item.name}
            </button>
          ))}
        </div>

        <div className="tsc-actions">
          <ThemeLink className="tsc-btn tsc-btn-solid" id={theme.id} href={preset.href} content="theme-tab-view-details" note={false}>
            Buy Now <span className="sr-only">{preset.name}{theme.path ? '' : ' (opens in new tab)'}</span>
            <ArrowRight size={18} aria-hidden="true" />
          </ThemeLink>
          <a className="tsc-btn tsc-btn-ghost" href={withUtm(preset.demo, 'theme-tab-live-demo', theme.id)} target="_blank" rel="noopener">
            <PlayCircle size={20} aria-hidden="true" />
            Live Demo <span className="sr-only">of {preset.name} (opens in new tab)</span>
          </a>
        </div>
      </div>

      <ThemeLink
        className="tsc-media"
        id={theme.id}
        href={preset.demo}
        content="theme-tab-preview"
        note={false}
        aria-label={theme.path ? `${theme.name} theme details` : `Open ${preset.name} live demo (opens in new tab)`}
      >
        {active && (
          <img
            key={`${preset.img}-${cycle}`}
            src={src}
            srcSet={srcSet}
            sizes={IMG_SIZES}
            width={PRESET_IMAGE.width}
            height={PRESET_IMAGE.height}
            alt={`${preset.name} preset of the ${theme.name} Shopify theme, full homepage preview`}
            loading="lazy"
            decoding="async"
            draggable="false"
            onLoad={(event) => {
              event.currentTarget.classList.add('is-loaded')
              if (next !== preset) preload(next.img)
            }}
            onAnimationEnd={(event) => {
              if (event.animationName === 'tsc-pan') onPanEnd()
            }}
          />
        )}
      </ThemeLink>

      <ThemeReviews theme={theme} items={reviews} playing={active && playing} />
    </div>
  )
}

/** `reviews`: review texts by theme id. */
export default function ThemeCollection({ reviews }) {
  const { eyebrow, heading, intro, themes } = useThemes()
  const [activeId, setActiveId] = useState(themes[0].id)
  const [presetIndex, setPresetIndex] = useState(0)
  const [cycle, setCycle] = useState(0)
  const [visible, setVisible] = useState(false)
  const sectionRef = useRef(null)
  const tabListRef = useRef(null)
  const tabRefs = useRef([])

  // Only animate (and autoplay) while the section is on screen.
  useEffect(() => {
    const node = sectionRef.current
    if (!node || !('IntersectionObserver' in window)) return undefined
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
      threshold: 0.25,
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  function selectTheme(index, focus = false) {
    setActiveId(themes[index].id)
    setPresetIndex(0)
    const tab = tabRefs.current[index]
    const list = tabListRef.current
    // On mobile the tab list scrolls sideways: keep the active tab in view
    // without moving the page vertically.
    if (tab && list && list.scrollWidth > list.clientWidth) {
      list.scrollTo({ left: tab.offsetLeft - 16, behavior: 'smooth' })
    }
    if (focus) tab?.focus({ preventScroll: true })
  }

  function onTabKeyDown(event, index) {
    const last = themes.length - 1
    const keys = {
      ArrowDown: index === last ? 0 : index + 1,
      ArrowRight: index === last ? 0 : index + 1,
      ArrowUp: index === 0 ? last : index - 1,
      ArrowLeft: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    }
    if (!(event.key in keys)) return
    event.preventDefault()
    selectTheme(keys[event.key], true)
  }

  // Called when the long screenshot finishes scrolling: move to the next preset.
  function onPanEnd() {
    const count = themes.find((t) => t.id === activeId).presets.length
    setPresetIndex((i) => (i + 1) % count)
    setCycle((c) => c + 1)
  }

  return (
    <section
      ref={sectionRef}
      id="themes"
      className={`tsc${visible ? '' : ' is-paused'}`}
      aria-labelledby="tsc-heading"
    >
      <div className="container">
        <header className="tsc-header">
          <SectionHeading id="tsc-heading" eyebrow={eyebrow} icon={ShoppingBag} title={heading} text={intro} />
        </header>

        <div className="tsc-body">
          <div
            ref={tabListRef}
            className="tsc-tabs"
            role="tablist"
            aria-label="Shopify themes"
            aria-orientation="vertical"
          >
            {themes.map((theme, index) => {
              const Icon = ICONS[theme.icon] ?? Sparkles
              const selected = theme.id === activeId
              return (
                <button
                  key={theme.id}
                  ref={(el) => { tabRefs.current[index] = el }}
                  type="button"
                  role="tab"
                  id={`tsc-tab-${theme.id}`}
                  aria-controls={`tsc-panel-${theme.id}`}
                  aria-selected={selected}
                  tabIndex={selected ? 0 : -1}
                  className="tsc-tab"
                  onClick={() => selectTheme(index)}
                  onKeyDown={(event) => onTabKeyDown(event, index)}
                >
                  <Icon className="tsc-tab-icon" size={26} strokeWidth={1.5} aria-hidden="true" />
                  <span className="tsc-tab-text">
                    <strong>{theme.name}</strong>
                    <span>{theme.category}</span>
                  </span>
                  <ArrowRight className="tsc-tab-arrow" size={20} aria-hidden="true" />
                </button>
              )
            })}
          </div>

          <div className="tsc-card">
            {themes.map((theme) => {
              const active = theme.id === activeId
              return (
                <ThemePanel
                  key={theme.id}
                  theme={theme}
                  reviews={reviews[theme.id]}
                  active={active}
                  playing={visible}
                  presetIndex={active ? presetIndex : 0}
                  cycle={cycle}
                  onPreset={(index) => {
                    setPresetIndex(index)
                    setCycle((c) => c + 1)
                  }}
                  onPanEnd={onPanEnd}
                />
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
