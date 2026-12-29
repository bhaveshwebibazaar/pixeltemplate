'use client'

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import Link from '../components/Link'
import {
  ArrowRight, ArrowUpRight, BookOpen, CalendarDays, Check, ChevronLeft, ChevronRight, Gift, Monitor, Package, Pause, Play,
  PlayCircle, Plus, Search, Smartphone, Sparkles, X,
} from 'lucide-react'
import ThemeLink from '../components/ThemeLink'
import { useThemes } from '../components/ThemesContext'
import { PRESET_IMAGE, presetThumb } from '../data/themeShowcase'
import { withUtm } from '../utils/utm'
import './ThemePage.css'

/**
 * Theme details page (/themes/<id>). Content: public/data/theme-details.json.
 * Gallery + buy card, section highlights, homepage map, page layouts,
 * searchable feature list, specs + FAQ, closing call to action, more themes.
 */

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const NewTab = () => <span className="sr-only"> (opens in a new tab)</span>

/** True while the element is on screen. */
function useOnScreen(ref, options) {
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting), options)
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  return seen
}

/* ── Gallery: one large screenshot, thumbnails with arrows below ── */
function Gallery({ shots, themeName }) {
  const [index, setIndex] = useState(0)
  const stripRef = useRef(null)

  // keep the selected thumbnail in view, without moving the page
  useEffect(() => {
    const strip = stripRef.current
    const thumb = strip.children[index]
    strip.scrollTo({
      left: thumb.offsetLeft - (strip.clientWidth - thumb.offsetWidth) / 2,
      behavior: reducedMotion() ? 'auto' : 'smooth',
    })
  }, [index])

  const step = (by) => setIndex((i) => (i + by + shots.length) % shots.length)

  return (
    <div className="tdp-gallery">
      <div className="tdp-stage">
        <div className="tdp-shot">
          <img
            src={shots[index].src}
            width="1440"
            height="900"
            alt={`${themeName} theme: ${shots[index].label.toLowerCase()}`}
            fetchPriority="high"
          />
        </div>
      </div>
      <div className="tdp-strip">
        <ul ref={stripRef} className="tdp-thumbs">
          {shots.map((shot, i) => (
            <li key={shot.src}>
              <button type="button" aria-pressed={i === index} aria-label={`Show ${shot.label.toLowerCase()}`} onClick={() => setIndex(i)}>
                <img src={shot.src} width="1440" height="900" alt="" loading="lazy" draggable="false" />
              </button>
            </li>
          ))}
        </ul>
        <button type="button" className="tdp-round tdp-strip-prev" onClick={() => step(-1)} aria-label="Previous image"><ChevronLeft size={18} aria-hidden="true" /></button>
        <button type="button" className="tdp-round tdp-strip-next" onClick={() => step(1)} aria-label="Next image"><ChevronRight size={18} aria-hidden="true" /></button>
      </div>
    </div>
  )
}

/* ── Homepage map: a photo per section; the picked one is shown large ── */
const STEP_MS = 1800        // auto play: time per section
const WHEEL_STEP_MS = 280   // mouse wheel: shortest time between two sections
const WHEEL_REST_MS = 3000  // auto play waits this long after the wheel is used
const HEADER_H = 80

function HomeMap({ map, themeName }) {
  const { sections } = map
  const count = sections.length
  const [active, setActive] = useState(0)
  const [device, setDevice] = useState('desktop')
  const [playing, setPlaying] = useState(true)
  useEffect(() => { if (reducedMotion()) setPlaying(false) }, [])
  const [held, setHeld] = useState(false)
  const [frame, setFrame] = useState({ w: 0, h: 0 })
  const rootRef = useRef(null)
  const frameRef = useRef(null)
  const listRef = useRef(null)
  const activeRef = useRef(0)
  const scrollRef = useRef(null) // scrolls inside a section that is taller than the frame
  const thumbRef = useRef(null)
  const pageRef = useRef(null)
  const scrolled = useRef(0)
  const lastOffset = useRef(0)
  const restTimer = useRef(0)
  const visible = useOnScreen(rootRef, { threshold: 0.35 })
  useEffect(() => { activeRef.current = active }, [active])

  // stop auto play for a moment while the visitor scrolls
  function hold() {
    setHeld(true)
    clearTimeout(restTimer.current)
    restTimer.current = setTimeout(() => setHeld(false), WHEEL_REST_MS)
  }
  useEffect(() => () => clearTimeout(restTimer.current), [])

  // Mouse wheel over the map moves through the sections. It starts once the map
  // is in place on screen, and the page scrolls on after the first / last section.
  // A section taller than the frame is scrolled to its end first.
  useEffect(() => {
    const root = rootRef.current
    let travelled = 0
    let lastStep = 0
    function onWheel(event) {
      if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return
      const down = event.deltaY > 0
      const box = scrollRef.current
      if (box.contains(event.target)) {
        const left = down ? box.scrollHeight - box.clientHeight - box.scrollTop : box.scrollTop
        if (left > 1) {
          lastStep = performance.now()
          travelled = 0
          return // the frame scrolls by itself
        }
      }
      const { top, bottom } = root.getBoundingClientRect()
      const screen = window.innerHeight
      const inPlace = down
        ? (bottom <= screen || top <= HEADER_H + 100) && top >= HEADER_H - 120
        : (top >= HEADER_H || bottom >= screen) && (bottom <= screen + 120 || top <= HEADER_H + 40)
      if (!inPlace) return

      const now = performance.now()
      const waiting = now - lastStep < WHEEL_STEP_MS
      const next = activeRef.current + (down ? 1 : -1)
      if (!waiting && (next < 0 || next >= count)) return // the page takes over
      event.preventDefault()
      hold()
      if (waiting) return

      if (Math.sign(travelled) !== Math.sign(event.deltaY)) travelled = 0
      travelled += event.deltaMode === 1 ? event.deltaY * 33 : event.deltaY
      if (Math.abs(travelled) < 50) return
      travelled = 0
      lastStep = now
      activeRef.current = next
      setActive(next)
      // short screens: line the map up under the header so its title stays visible
      const shift = top - (HEADER_H + 12)
      if (bottom - top > screen - HEADER_H - 12 && Math.abs(shift) > 2) window.scrollBy({ top: shift })
    }
    root.addEventListener('wheel', onWheel, { passive: false })
    return () => root.removeEventListener('wheel', onWheel)
  }, [count]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      setFrame({ w: entry.contentRect.width, h: entry.contentRect.height })
    })
    observer.observe(frameRef.current)
    return () => observer.disconnect()
  }, [])

  const running = playing && visible && !held
  useEffect(() => {
    if (!running) return undefined
    const timer = setTimeout(() => setActive((i) => (i + 1) % count), STEP_MS)
    return () => clearTimeout(timer)
  }, [running, active, count])

  // keep the active tile in view inside the list, without moving the page
  useEffect(() => {
    const list = listRef.current
    const tile = list.children[active]
    list.scrollTo({
      top: tile.offsetTop - (list.clientHeight - tile.offsetHeight) / 2,
      left: tile.offsetLeft - (list.clientWidth - tile.offsetWidth) / 2,
      behavior: reducedMotion() ? 'auto' : 'smooth',
    })
  }, [active])

  const shot = map[device]
  const [top, height] = sections[active][device === 'desktop' ? 'd' : 'm']
  const scale = frame.w / shot.width
  const full = shot.height * scale
  const winH = height * scale > frame.h + 8 ? height * scale : frame.h // what can be scrolled: the section, or the frame if it fits
  const offset = Math.max(0, Math.min(full - winH, top * scale - (winH - height * scale) / 2))
  const tall = winH > frame.h + 1

  function moveThumb() {
    const box = scrollRef.current
    const range = box.scrollHeight - box.clientHeight
    const thumb = thumbRef.current
    if (!thumb || range <= 0) return
    const track = box.clientHeight - 32
    const size = Math.max(36, (track * box.clientHeight) / box.scrollHeight)
    thumb.style.height = `${size}px`
    thumb.style.transform = `translateY(${(box.scrollTop / range) * (track - size)}px)`
  }

  function onFrameScroll() {
    scrolled.current = scrollRef.current.scrollTop
    moveThumb()
    if (scrolled.current > 0) hold()
  }

  // a new section starts at its top; slide there from where the last one was left
  useLayoutEffect(() => {
    const page = pageRef.current
    const from = lastOffset.current + scrolled.current
    if (scrolled.current > 0) {
      scrolled.current = 0
      scrollRef.current.scrollTop = 0
      page.style.transition = 'none'
      page.style.transform = `translateY(${-from}px)`
      page.getBoundingClientRect()
      page.style.transition = ''
      page.style.transform = `translateY(${-offset}px)`
    }
  }, [active, device]) // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    lastOffset.current = offset
    moveThumb()
  }, [offset, winH, frame.h])

  function pick(i) {
    setActive((i + count) % count)
    setPlaying(false)
  }

  return (
    <div ref={rootRef} className="tdp-map">
      <ol ref={listRef} className="tdp-map-list" aria-label={`${themeName} homepage sections, top to bottom`}>
        {sections.map((section, i) => (
          <li key={section.name}>
            <button type="button" aria-current={i === active || undefined} onClick={() => pick(i)}>
              <span className="tdp-tile" aria-hidden="true" style={{ '--i': i, '--n': count, backgroundImage: `url(${map.thumbs})` }} />
              {section.name}
            </button>
          </li>
        ))}
      </ol>

      <div className="tdp-map-view">
        <div className="tdp-map-bar">
          <p aria-live={running ? 'off' : 'polite'}>
            <strong>{sections[active].name}</strong>
            <span>{sections[active].text}</span>
          </p>
          <div className="tdp-map-tools">
            <div className="tdp-seg" role="group" aria-label="Preview size">
              <button type="button" aria-pressed={device === 'desktop'} aria-label="Desktop" title="Desktop" onClick={() => setDevice('desktop')}><Monitor size={18} aria-hidden="true" /></button>
              <button type="button" aria-pressed={device === 'phone'} aria-label="Phone" title="Phone" onClick={() => setDevice('phone')}><Smartphone size={18} aria-hidden="true" /></button>
            </div>
            <button type="button" className="tdp-round" onClick={() => pick(active - 1)} aria-label="Previous section"><ChevronLeft size={18} aria-hidden="true" /></button>
            <button type="button" className="tdp-round" onClick={() => setPlaying((p) => !p)} aria-label={playing ? 'Pause the tour' : 'Play the tour'}>
              {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
            </button>
            <button type="button" className="tdp-round" onClick={() => pick(active + 1)} aria-label="Next section"><ChevronRight size={18} aria-hidden="true" /></button>
          </div>
        </div>
        <div className="tdp-map-stage">
          <div ref={frameRef} className={`tdp-map-frame is-${device}`}>
            <div
              ref={scrollRef}
              className="tdp-map-scroll"
              onScroll={onFrameScroll}
              {...(tall ? { tabIndex: 0, role: 'region', 'aria-label': `${sections[active].name}, scroll to see all of it` } : {})}
            >
            <div className="tdp-map-win" style={{ height: frame.h ? winH : undefined }}>
            <div ref={pageRef} className="tdp-map-page" key={device} style={{ height: full || undefined, transform: `translateY(${-offset}px)` }}>
              <img
                src={shot.src}
                width={shot.width}
                height={shot.height}
                loading="lazy"
                decoding="async"
                alt={`${themeName} homepage on ${device}, showing ${sections[active].name}`}
              />
              <span className="tdp-map-spot" aria-hidden="true" style={{ top: top * scale, height: height * scale }} />
            </div>
            </div>
            </div>
            {tall && <span ref={thumbRef} className="tdp-map-thumb" aria-hidden="true" />}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ── Feature finder ── */
function Features({ groups, themeName }) {
  const [query, setQuery] = useState('')
  const q = query.trim().toLowerCase()
  const total = groups.reduce((n, g) => n + g.items.length, 0)
  const found = useMemo(
    () => groups
      .map((g) => ({ ...g, items: g.items.filter((item) => `${item} ${g.name}`.toLowerCase().includes(q)) }))
      .filter((g) => g.items.length),
    [groups, q],
  )
  const matches = found.reduce((n, g) => n + g.items.length, 0)

  return (
    <>
      <div className="tdp-find">
        <label htmlFor="tdp-find">Does {themeName} have…</label>
        <div className="tdp-find-box">
          <Search size={20} aria-hidden="true" />
          <input id="tdp-find" type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="size chart, mega menu, pre-order" autoComplete="off" />
          {query && <button type="button" onClick={() => setQuery('')} aria-label="Clear search"><X size={18} aria-hidden="true" /></button>}
        </div>
        <p role="status">{q ? `${matches} of ${total} features match` : `${total} features included`}</p>
      </div>

      {found.length ? (
        <div className="tdp-feats">
          {found.map((g) => (
            <section key={g.name}>
              <h3>{g.name}</h3>
              <ul>
                {g.items.map((item) => <li key={item}><Check size={16} strokeWidth={2.6} aria-hidden="true" />{item}</li>)}
              </ul>
            </section>
          ))}
        </div>
      ) : (
        <div className="tdp-none">
          <p>“{query.trim()}” is not on the feature list. It may still be possible with an app or a small customization.</p>
          <Link className="tdp-ghost" to="/contact">Ask our team <ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
      )}
    </>
  )
}

/** `details`: the theme's entry in theme-details.json. */
export default function ThemePage({ id, details: d }) {
  const { themes } = useThemes()
  const theme = themes.find((t) => t.id === id)
  const { demo } = theme.presets[0]
  const buyRef = useRef(null)
  const endRef = useRef(null)
  const [pastCard, setPastCard] = useState(false)
  const atEnd = useOnScreen(endRef)

  // the small buy bar appears once the main buy button has scrolled away
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      setPastCard(!entry.isIntersecting)
    }, { rootMargin: '0px 0px 100000px 0px' }) // below the screen counts as "not passed yet"
    observer.observe(buyRef.current)
    return () => observer.disconnect()
  }, [])

  const buy = (spot) => ({ href: withUtm(theme.href, spot, id), target: '_blank', rel: 'noopener' })
  const live = (spot) => ({ href: withUtm(demo, spot, id), target: '_blank', rel: 'noopener' })
  const others = themes.filter((t) => t.id !== id).slice(0, 4)
  const barShown = pastCard && !atEnd

  return (
    <main className="tdp" style={{ '--deep': d.colors.deep, '--bright': d.colors.bright, '--tint': d.colors.tint, '--soft': d.colors.soft }}>
      <div className="container">
        <nav className="tdp-crumbs" aria-label="Breadcrumb">
          <Link to="/">Home</Link><span aria-hidden="true">/</span>
          <Link to="/themes">Themes</Link><span aria-hidden="true">/</span>
          <span aria-current="page">{theme.name}</span>
        </nav>

        <div className="tdp-top">
          <Gallery shots={d.gallery} themeName={theme.name} />

          <div className="tdp-buy">
            <h1>
              {theme.name}
              {theme.badge && <span className="new-badge"><Sparkles size={13} aria-hidden="true" />{theme.badge}</span>}
            </h1>
            <p className="tdp-lead">{d.lead}</p>
            <p className="tdp-price">{theme.price} <span>USD, paid once</span></p>
            <a ref={buyRef} className="button button-primary tdp-cta" {...buy('theme-page-buy')}>
              Buy {theme.name}<NewTab /> <ArrowUpRight size={18} aria-hidden="true" />
            </a>
            <p className="tdp-note">Checkout is on the Shopify Theme Store. Try it free, pay when you publish.</p>
            <div className="tdp-links">
              <a className="tdp-ghost" {...live('theme-page-demo')}><PlayCircle size={18} aria-hidden="true" />Live demo<NewTab /></a>
              {theme.docs && <a className="tdp-ghost" href={withUtm(theme.docs, 'theme-page-docs', id)} target="_blank" rel="noopener"><BookOpen size={17} aria-hidden="true" />Documentation<NewTab /></a>}
            </div>
            <ul className="tdp-points">
              {d.points.map((point) => <li key={point}><Check size={17} strokeWidth={2.6} aria-hidden="true" />{point}</li>)}
              <li><Gift size={17} aria-hidden="true" /><span>Includes our <Link to="/free-perks">3 free perks</Link></span></li>
            </ul>
            <dl className="tdp-ver">
              <div><Package size={20} strokeWidth={1.8} aria-hidden="true" /><dt>Version</dt><dd>{d.version}</dd></div>
              <div><CalendarDays size={20} strokeWidth={1.8} aria-hidden="true" /><dt>Released</dt><dd>{d.released}</dd></div>
            </dl>
          </div>
        </div>
      </div>

      {d.blocks?.length > 0 && (
        <section className="tdp-decide" aria-labelledby="tdp-blocks">
          <div className="container">
            <header className="tdp-decide-head">
              <div>
                <h2 id="tdp-blocks">Sections that help people decide</h2>
                <p>All of these are part of the theme. Drop them on any page and edit them in the Shopify theme editor.</p>
              </div>
              {d.blocksDemo && <a className="tdp-ghost" href={withUtm(new URL(d.blocksDemo, demo).toString(), 'theme-page-sections', id)} target="_blank" rel="noopener">
                See them live <ArrowUpRight size={16} aria-hidden="true" /><NewTab />
              </a>}
            </header>
            <div className="tdp-blocks">
              {d.blocks.map((b) => (
                <article key={b.title} className={b.tone ? `is-${b.tone}` : undefined}>
                  <div className="tdp-block-text">
                    <h3>{b.title}</h3>
                    <p>{b.text}</p>
                  </div>
                  <div className="tdp-block-img"><img src={b.img} width={b.size[0]} height={b.size[1]} alt="" loading="lazy" decoding="async" /></div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {d.map && (
        <section className="tdp-tour" aria-labelledby="tdp-tour">
          <div className="container">
            <header className="tdp-head">
              <h2 id="tdp-tour">Walk through the homepage</h2>
              <p>Every section of the {theme.name} demo, in the order shoppers see it. Pick one to bring it into focus.</p>
            </header>
            <HomeMap map={d.map} themeName={theme.name} />
          </div>
        </section>
      )}

      {d.pages?.length > 0 && (
        <section className="tdp-sec container" aria-labelledby="tdp-pages">
          <header className="tdp-head">
            <h2 id="tdp-pages">Page layouts, ready to fill</h2>
            <p>Real pages from the {theme.name} demo store. Open any of them live.</p>
          </header>
          <ul className="tdp-pages">
            {d.pages.map((p) => (
              <li key={p.name}>
                <a href={withUtm(new URL(p.path, demo).toString(), 'theme-page-layouts', id)} target="_blank" rel="noopener">
                  <span className="tdp-page-img" style={{ '--ar': p.size[1] / p.size[0] }}><img src={p.img} width={p.size[0]} height={p.size[1]} alt="" loading="lazy" decoding="async" /></span>
                  <span className="tdp-page-name">{p.name} <ArrowUpRight size={16} aria-hidden="true" /></span>
                  <NewTab />
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      {d.features?.length > 0 && (
        <section className="tdp-sec container" aria-labelledby="tdp-feats">
          <header className="tdp-head">
            <h2 id="tdp-feats">Check a feature before you buy</h2>
            <p>The full list from the Shopify Theme Store. Type what you need.</p>
          </header>
          <Features groups={d.features} themeName={theme.name} />
        </section>
      )}

      <section className="tdp-sec container tdp-know">
        <div>
          <h2>Details</h2>
          <dl className="tdp-specs">
            {d.specs?.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
          </dl>
        </div>
        <div>
          <h2>Before you buy</h2>
          <div className="tdp-faq">
            {d.faq?.map(([question, answer], i) => (
              <details key={question} name="tdp-faq" open={i === 0}>
                <summary>{question}<Plus size={18} aria-hidden="true" /></summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <div className="container" ref={endRef}>
        <section className="tdp-end" aria-labelledby="tdp-end">
          <div className="tdp-end-pixels" aria-hidden="true" />
          <h2 id="tdp-end">Put your products in {theme.name}</h2>
          <p>Add it to your store for free, set it up at your own pace and pay {theme.price} when you publish.</p>
          <div className="tdp-end-links">
            <a className="tdp-end-buy" {...buy('theme-page-end-buy')}>Buy {theme.name} <ArrowUpRight size={18} aria-hidden="true" /><NewTab /></a>
            <a className="tdp-end-demo" {...live('theme-page-end-demo')}>Live demo<NewTab /></a>
          </div>
        </section>
      </div>

      <section className="tdp-sec container" aria-labelledby="tdp-more">
        <header className="tdp-head"><h2 id="tdp-more">More themes</h2></header>
        <ul className="tdp-more">
          {others.map((t) => (
            <li key={t.id}>
              <ThemeLink id={t.id} href={t.href} content="theme-page-more">
                <span className="tdp-more-img"><img {...presetThumb(t.presets[0].img)} sizes="(max-width: 680px) 45vw, 290px" width={PRESET_IMAGE.width} height={PRESET_IMAGE.height} alt="" loading="lazy" decoding="async" /></span>
                <span className="tdp-more-name"><strong>{t.name}</strong><span>{t.price}</span></span>
                <span className="tdp-more-cat">{t.category}</span>
              </ThemeLink>
            </li>
          ))}
        </ul>
      </section>

      <div className={`tdp-bar${barShown ? ' is-shown' : ''}`} inert={!barShown}>
        <strong>{theme.name}</strong>
        <span>{theme.price}</span>
        <a className="tdp-ghost" {...live('theme-page-bar-demo')}>Live demo<NewTab /></a>
        <a className="button button-primary" {...buy('theme-page-bar-buy')}>Buy<NewTab /> <ArrowUpRight size={18} aria-hidden="true" /></a>
      </div>
    </main>
  )
}
