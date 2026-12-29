'use client'

import { useEffect, useRef } from 'react'
import {
  ArrowUpRight,  Check, Heart, Menu, Plus, RefreshCw, Rocket, Ruler, Search,
  ShoppingBag, ShoppingCart, SlidersHorizontal, Truck,
} from 'lucide-react'
import SectionHeading from '../components/SectionHeading'
import { PRODUCTS as P } from '../data/salesFeatures'
import { useContent } from '../components/ContentContext'
import { useThemes } from '../components/ThemesContext'
import { withUtm } from '../utils/utm'

/**
 * All Boost Sales Features — two infinite marquee rows (row 1 scrolls
 * right→left, row 2 left→right) of pastel feature cards. Each row renders
 * its cards twice; a tiny rAF loop moves it and wraps at half its width for
 * a seamless loop. Rows can be dragged with mouse or touch, then carry on. Every card has a small UI
 * mock-up of the feature built from real demo-store product photos plus
 * HTML/CSS. Mock-ups are decorative (aria-hidden); the title and text
 * carry the meaning. Cards with a live demo link to that feature page.
 */

function Img({ p, className = '', sizes = '120px' }) {
  return (
    <img
      className={className}
      src={p.src}
      srcSet={p.srcSet}
      sizes={sizes}
      width="240"
      height="300"
      alt=""
      loading="lazy"
      decoding="async"
      draggable="false"
    />
  )
}

const Lines = ({ n = 2 }) => (
  <span className="fx-lines">{Array.from({ length: n }, (_, i) => <i key={i} />)}</span>
)

/* ── one mock-up per feature ─────────────────────────── */
const VISUALS = {
  filter: () => (
    <div className="fx-filter">
      <div className="fx-panel">
        <b><SlidersHorizontal size={13} /> Filters</b>
        <small>By colour</small>
        <span className="fx-opt is-on"><i style={{ background: '#a7f3d0' }} /> Mint</span>
        <span className="fx-opt"><i style={{ background: '#2b2b2b' }} /> Black</span>
        <small>By size</small>
        <span className="fx-sizes"><i>S</i><i className="is-on">M</i><i>L</i></span>
        <small>By price</small>
        <span className="fx-range"><i /></span>
      </div>
      <div className="fx-results">
        {[P.peachSweat, P.sweatShorts, P.hoodie].map((p, i) => (
          <span className={`fx-prod${i === 0 ? ' is-hit' : ''}`} key={p.name}>
            <Img p={p} />
            <em>{p.name}</em>
            <strong>{p.price}</strong>
          </span>
        ))}
      </div>
    </div>
  ),

  variants: () => (
    <div className="fx-variants">
      <span className="fx-stack">
        <Img p={P.peachSweat} className="fx-v1" sizes="160px" />
        <Img p={P.blackSweat} className="fx-v2" sizes="160px" />
      </span>
      <span className="fx-swatches"><i style={{ background: '#a7f3d0' }} /><i style={{ background: '#222' }} /><i style={{ background: '#9fb9d9' }} /></span>
      <span className="fx-sizes"><i>XS</i><i>S</i><i className="is-on">M</i><i>L</i><i>XL</i></span>
    </div>
  ),

  fbt: () => (
    <div className="fx-fbt">
      <span className="fx-row">
        <Img p={P.denimJacket} /><Plus size={14} /><Img p={P.blackSweat} /><Plus size={14} /><Img p={P.jeans} />
      </span>
      <span className="fx-checks">
        {[P.denimJacket, P.blackSweat, P.jeans].map((p) => (
          <span key={p.name}><i><Check size={10} strokeWidth={3} /></i>{p.name}<s>{p.price}</s></span>
        ))}
      </span>
      <span className="fx-btn">Add 3 to cart · $149</span>
    </div>
  ),

  cart: () => (
    <div className="fx-cart">
      <b><ShoppingCart size={13} /> Shopping cart</b>
      <span className="fx-goal"><Truck size={12} /> $12 away from free shipping</span>
      <span className="fx-bar"><i /></span>
      {[P.floralDress, P.jumper].map((p) => (
        <span className="fx-item" key={p.name}>
          <Img p={p} /><span><em>{p.name}</em><small>– 1 +</small></span><strong>{p.price}</strong>
        </span>
      ))}
    </div>
  ),

  size: () => (
    <div className="fx-size">
      <span className="fx-size-head"><Ruler size={14} /> Size guide</span>
      <table>
        <thead><tr><th>Size</th><th>Chest</th><th>Waist</th></tr></thead>
        <tbody>
          <tr><td>S</td><td>36&quot;</td><td>30&quot;</td></tr>
          <tr className="is-on"><td>M</td><td>39&quot;</td><td>32&quot;</td></tr>
          <tr><td>L</td><td>42&quot;</td><td>35&quot;</td></tr>
        </tbody>
      </table>
      <Img p={P.blazer} className="fx-size-img" />
    </div>
  ),

  sticky: () => (
    <div className="fx-sticky">
      <span className="fx-header">
        <Menu size={12} /><b>store.</b><Search size={12} /><ShoppingBag size={12} />
      </span>
      <span className="fx-scroll">
        {[P.utilityJacket, P.midiDress, P.jumper, P.denimSkirt, P.utilityJacket, P.midiDress].map((p, i) => (
          <Img p={p} key={i} />
        ))}
      </span>
    </div>
  ),

  lookbook: () => (
    <div className="fx-look">
      <span className="fx-look-img">
        <Img p={P.denimJacket} sizes="300px" />
        <i className="fx-dot fx-dot-1" /><i className="fx-dot fx-dot-2" />
      </span>
      <span className="fx-look-list">
        {[P.denimJacket, P.jeans].map((p) => (
          <span className="fx-item" key={p.name}>
            <Img p={p} /><span><em>{p.name}</em><strong>{p.price}</strong></span><ShoppingBag size={14} />
          </span>
        ))}
      </span>
    </div>
  ),

  menu: () => (
    <div className="fx-menu">
      <span className="fx-nav"><b>Women</b><b className="is-on">Men</b><b>Sale <i>Hot</i></b></span>
      <span className="fx-mega">
        <span><small>Clothing</small><Lines n={4} /></span>
        <span><small>Brands</small><Lines n={4} /></span>
        <Img p={P.leatherCoat} className="fx-promo" />
      </span>
    </div>
  ),

  search: () => (
    <div className="fx-search">
      <span className="fx-input"><Search size={13} /> jack<i /></span>
      {[P.denimJacket, P.utilityJacket, P.leatherCoat].map((p) => (
        <span className="fx-item" key={p.name}>
          <Img p={p} /><span><em>{p.name}</em><strong>{p.price}</strong></span>
        </span>
      ))}
    </div>
  ),

  promoted: () => (
    <div className="fx-promoted">
      {[P.midiDress, P.leopardDress, P.floralDress].map((p, i) => (
        <span className={`fx-prod${i === 1 ? ' is-hit' : ''}`} key={p.name}>
          {i === 1 && <span className="fx-ribbon">Best seller</span>}
          <Img p={p} sizes="140px" />
          <strong>{p.price}</strong>
        </span>
      ))}
    </div>
  ),

  combined: () => (
    <div className="fx-combined">
      <Img p={P.printSweat} className="fx-main" sizes="160px" />
      <span className="fx-combo">
        <small>Colour: <b>Navy print</b></small>
        <span className="fx-thumbs">
          {[P.printSweat, P.peachSweat, P.blackSweat, P.hoodie].map((p, i) => (
            <Img p={p} key={p.name} className={i === 0 ? 'is-on' : ''} />
          ))}
        </span>
        <span className="fx-btn"><ShoppingBag size={12} /> Add to cart</span>
      </span>
    </div>
  ),

  infinite: () => (
    <div className="fx-infinite">
      <span className="fx-grid">
        {[P.jumper, P.linenShorts, P.denimSkirt, P.blazer, P.hoodie, P.sweatShorts, P.jumper, P.linenShorts, P.denimSkirt].map((p, i) => (
          <Img p={p} key={i} />
        ))}
      </span>
      <span className="fx-loader"><i /> Loading more</span>
    </div>
  ),

  updates: () => (
    <div className="fx-updates">
      <span className="fx-ring"><RefreshCw size={30} /></span>
      <span className="fx-log">
        <span><b>v5.0</b> New mega menu layouts</span>
        <span><b>v4.8</b> Faster collection filters</span>
        <span><b>v4.6</b> Latest Shopify features</span>
      </span>
      <span className="fx-free"><Heart size={11} /> Free for life</span>
    </div>
  ),
}

const TONES = ['blush', 'sky', 'mint', 'lavender', 'butter', 'peach']

function FeatureCard({ item, index, copy }) {
  const Visual = VISUALS[item.id]
  const { themes } = useThemes()
  const theme = item.link && themes.find((t) => t.presets.some((p) => new URL(p.demo).hostname === new URL(item.link).hostname))
  return (
    <li
      className={`sf-card sf-${item.id} tone-${TONES[index % TONES.length]}${item.wide ? ' is-wide' : ''}`}
      style={{ '--i': index }}
      aria-hidden={copy || undefined}
    >
      <div className="sf-visual" aria-hidden="true">
        <div className="sf-float">
          <Visual />
        </div>
      </div>
      {item.link && <span className="sf-go" aria-hidden="true"><ArrowUpRight size={18} /></span>}
      <div className="sf-copy">
        <h3>
          {item.link ? (
            // the link covers the whole card (.sf-link::after)
            <a
              className="sf-link"
              href={withUtm(item.link, `feature-${item.id}`, theme?.id)}
              target="_blank"
              rel="noopener"
              draggable="false"
              tabIndex={copy ? -1 : undefined}
            >
              {item.title}
              <span className="sr-only"> (live demo, opens in a new tab)</span>
            </a>
          ) : item.title}
        </h3>
        <p>{item.text}</p>
      </div>
    </li>
  )
}

const SPEED = 45 // px per second

function MarqueeRow({ items, offset, reverse }) {
  const rowRef = useRef(null)
  const trackRef = useRef(null)

  useEffect(() => {
    const row = rowRef.current
    const track = trackRef.current
    const auto = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const dir = reverse ? 1 : -1
    let half = track.scrollWidth / 2
    let x = reverse ? -half / 2 : 0
    let last = performance.now()
    let raf = 0
    let visible = true
    const drag = { id: null, startX: 0, startOffset: 0, moved: false }

    // keep x inside (-half, 0] so the duplicated half always covers the gap
    const wrap = (v) => ((v % half) - half) % half
    const paint = () => { track.style.transform = `translate3d(${x}px,0,0)` }

    const tick = (now) => {
      const dt = Math.min(now - last, 100) / 1000
      last = now
      if (auto && drag.id === null && !row.querySelector(':focus-visible')) x = wrap(x + dir * SPEED * dt)
      paint()
      raf = requestAnimationFrame(tick)
    }
    const start = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick) } }
    const stop = () => { cancelAnimationFrame(raf); raf = 0 }

    const onDown = (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return
      Object.assign(drag, { id: e.pointerId, startX: e.clientX, startOffset: x, moved: false })
    }
    const onMove = (e) => {
      if (drag.id !== e.pointerId) return
      const dx = e.clientX - drag.startX
      if (!drag.moved && Math.abs(dx) > 4) {
        drag.moved = true
        row.classList.add('is-dragging')
        try { row.setPointerCapture(e.pointerId) } catch { /* pointer gone */ }
      }
      if (drag.moved) { x = wrap(drag.startOffset + dx); if (!raf) paint() }
    }
    const onUp = (e) => {
      if (drag.id !== e.pointerId) return
      drag.id = null
      row.classList.remove('is-dragging')
    }

    // a drag that ends on a card must not open its link
    const onClick = (e) => {
      if (drag.moved) e.preventDefault()
      drag.moved = false
    }
    // keyboard: bring the focused card into view
    const onFocus = (e) => {
      if (!e.target.matches(':focus-visible')) return
      const card = e.target.closest('.sf-card')
      const left = card.getBoundingClientRect().left - track.getBoundingClientRect().left
      x = Math.min(0, (row.clientWidth - card.offsetWidth) / 2 - left)
      paint()
    }

    // only animate while on screen
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) start(); else stop()
    })
    const ro = new ResizeObserver(() => { half = track.scrollWidth / 2; x = wrap(x); paint() })

    io.observe(row)
    ro.observe(track)
    row.addEventListener('pointerdown', onDown)
    row.addEventListener('pointermove', onMove)
    row.addEventListener('pointerup', onUp)
    row.addEventListener('pointercancel', onUp)
    row.addEventListener('click', onClick)
    row.addEventListener('focusin', onFocus)
    paint()

    return () => {
      stop()
      io.disconnect()
      ro.disconnect()
      row.removeEventListener('pointerdown', onDown)
      row.removeEventListener('pointermove', onMove)
      row.removeEventListener('pointerup', onUp)
      row.removeEventListener('pointercancel', onUp)
      row.removeEventListener('click', onClick)
      row.removeEventListener('focusin', onFocus)
    }
  }, [reverse])

  return (
    <div className="sf-row" ref={rowRef}>
      <ul className="sf-track" ref={trackRef}>
        {[0, 1].map((copy) =>
          items.map((item, i) => (
            <FeatureCard item={item} index={offset + i} copy={copy === 1} key={`${item.id}-${copy}`} />
          )),
        )}
      </ul>
    </div>
  )
}

export default function SalesFeatures() {
  const { eyebrow, heading, headingAccent, intro, items } = useContent().salesFeatures
  const half = Math.ceil(items.length / 2)

  return (
    <section className="sf" aria-labelledby="sf-heading">
      <div className="container">
        <SectionHeading
          id="sf-heading"
          eyebrow={eyebrow}
          icon={Rocket}
          title={<>{heading} <span className="px-hl">{headingAccent}</span></>}
          text={intro}
          align="center"
        />
      </div>
      <div className="sf-rows">
        <MarqueeRow items={items.slice(0, half)} offset={0} />
        <MarqueeRow items={items.slice(half)} offset={half} reverse />
      </div>
    </section>
  )
}
