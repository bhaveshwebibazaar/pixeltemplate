'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Clapperboard, Play, X } from 'lucide-react'
import SectionHeading from '../components/SectionHeading'
import { fromContent } from '../components/ContentContext'
import { presetThumb } from '../data/themeShowcase'
import { useThemes } from '../components/ThemesContext'

/**
 * Video testimonials: heading on the left, poster cards on the right (under
 * the heading on smaller screens). Two cards show at a time and slide in an
 * endless loop: by themselves, or with the arrows, a swipe or a trackpad. Pressing a card opens a lightbox player with
 * previous/next, so the videos can be watched in turn.
 *
 * Fast by design: only poster images load (lazily). The video file or
 * YouTube player is created when a visitor presses play, and removed again
 * when the lightbox closes.
 */

const who = (v) => [v.role, v.store].filter(Boolean).join(', ')
const label = (v) => [v.name, who(v)].filter(Boolean).join(', ')

function poster(v, theme) {
  if (v.video?.youtube) {
    const base = `https://i.ytimg.com/vi/${v.video.youtube}`
    return { src: `${base}/hqdefault.jpg`, srcSet: `${base}/mqdefault.jpg 320w, ${base}/hqdefault.jpg 480w, ${base}/sddefault.jpg 640w` }
  }
  if (v.video?.poster) return { src: v.video.poster }
  // no video yet: fall back to a screenshot of the customer's theme
  return theme ? presetThumb(theme.presets[0].img) : { src: '' }
}

// Endless loop (three videos or more): the cards are drawn three times and the
// row always rests in the middle set. A set has an even number of cards, because
// every second card sits lower.
const useVideos = fromContent(({ videoTestimonials }) => {
  const { videos } = videoTestimonials
  const COUNT = videos.length
  const LOOP = COUNT > 2
  const SET = COUNT % 2 ? COUNT * 2 : COUNT
  const CARDS = LOOP ? Array.from({ length: SET * 3 }, (_, i) => videos[i % COUNT]) : videos
  return { ...videoTestimonials, COUNT, LOOP, SET, CARDS }
})
const AUTOPLAY_MS = 4000
const SLIDE_MS = 600

const playable = (v) => Boolean(v.video?.youtube || v.video?.src)

// preview on hover/focus for self-hosted videos (nothing loads until then).
// Plays with sound; browsers block sound until the visitor has clicked or
// tapped somewhere on the page, so until then it falls back to muted.
const previewPlay = (e) => {
  const vid = e.currentTarget.querySelector('.vts-preview')
  if (!vid) return
  vid.muted = false
  vid.play().catch(() => {
    vid.muted = true
    vid.play().catch(() => {})
  })
}
const previewStop = (e) => {
  const vid = e.currentTarget.querySelector('.vts-preview')
  if (vid) { vid.pause(); vid.currentTime = 0 }
}

function Player({ v }) {
  if (v.video.youtube) {
    return (
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${v.video.youtube}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
        title={`${label(v)}: video testimonial`}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
      />
    )
  }
  return (
    // eslint-disable-next-line jsx-a11y/media-has-caption
    <video src={v.video.src} poster={v.video.poster} controls autoPlay playsInline preload="metadata" />
  )
}

export default function VideoTestimonials() {
  const { eyebrow, heading, headingAccent, intro, videos, COUNT, LOOP, SET, CARDS } = useVideos()
  const { themes } = useThemes()
  const themeOf = (v) => themes.find((t) => t.id === v.theme)
  const [open, setOpen] = useState(null) // index of the video in the lightbox
  const dialogRef = useRef(null)
  const rowRef = useRef(null)
  const [pos, setPos] = useState(LOOP ? SET : 0) // card at the left edge
  const [fit, setFit] = useState(2) // how many whole cards fit
  const [held, setHeld] = useState(false) // pointer or keyboard focus on the slider
  const [onScreen, setOnScreen] = useState(false)
  const posRef = useRef(pos)
  const moving = useRef(null) // the running slide: { frame, target }
  const list = videos.filter(playable)

  // open/close the native <dialog> together with state
  useEffect(() => {
    const d = dialogRef.current
    if (!d) return
    if (open !== null && !d.open) d.showModal()
    if (open === null && d.open) d.close()
  }, [open])

  /** Width of one card plus the gap (measured over all cards, so rounding does not add up). */
  const cardStep = () => {
    const cards = rowRef.current.children
    return cards.length > 1 ? (cards[cards.length - 1].offsetLeft - cards[0].offsetLeft) / (cards.length - 1) : 1
  }
  /** Ends a running slide, e.g. when a finger or the wheel takes over. */
  const stop = () => {
    if (!moving.current) return
    cancelAnimationFrame(moving.current.frame)
    moving.current = null
    rowRef.current.style.scrollSnapType = ''
  }
  /** Back to the same card in the middle set; the cards look the same, so nothing seems to move. */
  const recentre = () => {
    const row = rowRef.current
    const width = SET * cardStep()
    const at = Math.round(row.scrollLeft / cardStep())
    if (at < SET) row.scrollLeft += width
    else if (at >= SET * 2) row.scrollLeft -= width
  }

  // before the first paint: start in the middle set
  useLayoutEffect(() => {
    if (LOOP) rowRef.current.scrollLeft = SET * cardStep()
  }, [])

  useEffect(() => {
    const row = rowRef.current
    let rest
    const onScroll = () => {
      posRef.current = Math.round(row.scrollLeft / cardStep())
      setPos(posRef.current)
      clearTimeout(rest)
      // once the row stands still
      if (LOOP) rest = setTimeout(() => { if (!moving.current) recentre() }, 140)
    }
    const onResize = () => {
      stop()
      setFit(Math.max(1, Math.floor((row.clientWidth + 8) / cardStep())))
      if (LOOP) row.scrollLeft = posRef.current * cardStep()
    }
    onResize()
    row.addEventListener('scroll', onScroll, { passive: true })
    row.addEventListener('wheel', stop, { passive: true })
    row.addEventListener('touchstart', stop, { passive: true })
    window.addEventListener('resize', onResize)
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), { threshold: 0.4 })
    observer.observe(row)
    return () => {
      clearTimeout(rest)
      stop()
      observer.disconnect()
      row.removeEventListener('wheel', stop)
      row.removeEventListener('touchstart', stop)
      row.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  /** One card on or back. A click during a slide counts on from where that slide was going. */
  const slide = (dir) => {
    const row = rowRef.current
    const size = cardStep()
    let from = row.scrollLeft
    let target = moving.current ? moving.current.target : Math.round(from / size)
    stop()
    const shift = target < SET ? SET : target >= SET * 2 ? -SET : 0 // stay near the middle set
    from += shift * size
    target += shift + dir

    row.style.scrollSnapType = 'none' // snapping would fight the movement
    row.scrollLeft = from
    const quick = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const start = performance.now()
    const run = { target }
    const tick = (now) => {
      const t = quick ? 1 : Math.min(1, Math.max(0, (now - start) / SLIDE_MS))
      row.scrollLeft = from + (target * size - from) * (1 - (1 - t) ** 3)
      if (t < 1) run.frame = requestAnimationFrame(tick)
      else { stop(); recentre() }
    }
    moving.current = run
    run.frame = requestAnimationFrame(tick)
  }

  // moves on by itself, but not while someone points at it, uses it or watches a video
  useEffect(() => {
    if (!LOOP || held || !onScreen || open !== null) return undefined
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    const timer = setInterval(() => { if (!document.hidden) slide(1) }, AUTOPLAY_MS)
    return () => clearInterval(timer)
  }, [held, onScreen, open])

  const inView = (i) => Array.from({ length: fit }, (_, k) => (pos + k) % COUNT).includes(i)

  const step = (dir) => setOpen((i) => (i + dir + list.length) % list.length)

  const onKey = (e) => {
    if (list.length < 2) return
    if (e.key === 'ArrowRight') step(1)
    if (e.key === 'ArrowLeft') step(-1)
  }

  const current = open !== null ? list[open] : null

  return (
    <section className="vts" aria-labelledby="vts-heading">
      <div className="container vts-layout">
        <div className="vts-top">
          <SectionHeading id="vts-heading" eyebrow={eyebrow} icon={Clapperboard} title={<>{heading} <span className="px-hl">{headingAccent}</span></>} text={intro} />
        </div>

        <div
          className="vts-panel"
          onPointerEnter={() => setHeld(true)}
          onPointerLeave={() => setHeld(false)}
          onFocus={(e) => { if (e.target.matches(':focus-visible')) setHeld(true) }}
          onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setHeld(false) }}
        >
        <ul className="vts-row" ref={rowRef}>
          {CARDS.map((v, i) => {
            const copy = LOOP && (i < SET || i >= SET + COUNT) // repeated card: mouse and touch only
            const img = poster(v, themeOf(v))
            const can = playable(v)
            const theme = themeOf(v)?.name
            return (
              <li key={i} aria-hidden={copy || undefined}>
                <button
                  type="button"
                  className={`vts-card${can ? '' : ' is-soon'}`}
                  onClick={can ? () => setOpen(list.indexOf(v)) : undefined}
                  onMouseEnter={v.video?.src ? previewPlay : undefined}
                  onMouseLeave={v.video?.src ? previewStop : undefined}
                  onFocus={v.video?.src ? previewPlay : undefined}
                  onBlur={v.video?.src ? previewStop : undefined}
                  tabIndex={copy ? -1 : undefined}
                  aria-disabled={can ? undefined : true}
                  aria-label={can ? `Play video: ${label(v)}` : `${label(v)}: video coming soon`}
                >
                  {img.src && (
                    <img
                      className="vts-poster"
                      src={img.src}
                      srcSet={img.srcSet}
                      sizes="(max-width: 760px) 50vw, 340px"
                      alt=""
                      loading="lazy"
                      decoding="async"
                    />
                  )}
                  {v.video?.src && (
                    <video className="vts-preview" src={v.video.src} loop playsInline preload="none" aria-hidden="true" tabIndex={-1} />
                  )}
                  <span className="vts-shade" aria-hidden="true" />
                  {theme && <span className="vts-theme">{theme} theme</span>}
                  {v.duration && <span className="vts-time">{v.duration}</span>}
                  <span className="vts-play" aria-hidden="true">
                    {can ? <Play size={22} fill="currentColor" /> : 'Soon'}
                  </span>
                  <span className="vts-info">
                    {v.quote && <span className="vts-quote">“{v.quote}”</span>}
                    <strong>{v.name}</strong>
                    {who(v) && <span className="vts-role">{who(v)}</span>}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
        {LOOP && (
          <div className="vts-ctrl">
            <span className="vts-pixels" aria-hidden="true">
              {videos.map((v, i) => <i key={v.id} className={inView(i) ? 'is-on' : undefined} />)}
            </span>
            <button type="button" className="vts-arrow" aria-label="Previous video" onClick={() => slide(-1)}><ArrowLeft size={18} aria-hidden="true" /></button>
            <button type="button" className="vts-arrow" aria-label="Next video" onClick={() => slide(1)}><ArrowRight size={18} aria-hidden="true" /></button>
          </div>
        )}
        </div>
      </div>

      <dialog
        ref={dialogRef}
        className={`vts-dialog${current?.video?.portrait ? ' is-portrait' : ''}`}
        aria-label={current ? `${label(current)}: video testimonial` : 'Video testimonial'}
        onClose={() => setOpen(null)}
        onKeyDown={onKey}
        onClick={(e) => { if (e.target === e.currentTarget) setOpen(null) }}
      >
        {current && (
          <div className="vts-box">
            <button type="button" className="vts-close" aria-label="Close video" onClick={() => setOpen(null)}>
              <X size={20} aria-hidden="true" />
            </button>
            <div className="vts-frame">
              <Player key={current.id} v={current} />
            </div>
            <div className="vts-meta">
              <span>
                <strong>{current.name}</strong>
                <span>
                  {current.role && `${current.role}, `}
                  {current.url
                    ? <a href={current.url} target="_blank" rel="noopener">{current.store}<span className="vts-sr"> (opens in a new tab)</span></a>
                    : current.store}
                  {themeOf(current) && `${current.store ? ' · ' : ''}${themeOf(current).name} theme`}
                </span>
              </span>
              {list.length > 1 && (
                <span className="vts-step">
                  <button type="button" aria-label="Previous video" onClick={() => step(-1)}><ArrowLeft size={18} aria-hidden="true" /></button>
                  <span aria-live="polite">{open + 1} / {list.length}</span>
                  <button type="button" aria-label="Next video" onClick={() => step(1)}><ArrowRight size={18} aria-hidden="true" /></button>
                </span>
              )}
            </div>
          </div>
        )}
      </dialog>
    </section>
  )
}
