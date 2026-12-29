'use client'

import { useEffect, useRef } from 'react'

/**
 * Floating "Back to top" button (bottom-right).
 *
 * Scroll-driven pixel motif: near the top of the page the icon is four
 * square pixels in a 2x2 grid. As the visitor scrolls down, the pixels move
 * to the four points of an up arrow (tip, left wing, right wing, tail) and
 * lines grow out from the tip to join them. At the bottom of the page the
 * arrow is complete and the button turns black. The border is a ring of
 * pixel dots too: a line joins them one by one as the page scrolls.
 *
 * Everything is updated straight on the SVG in one requestAnimationFrame per
 * scroll, so React does not re-render while scrolling.
 */

// 2x2 pixel grid → arrow points (viewBox 0 0 24 24)
const DOTS = [
  { from: [9, 9], to: [6.5, 11.5] },   // left wing
  { from: [15, 9], to: [12, 5.5] },    // tip
  { from: [15, 15], to: [17.5, 11.5] }, // right wing
  { from: [9, 15], to: [12, 18.5] },   // tail
]
const TIP = 1
const LINKS = [0, 2, 3] // each joins the tip

const RING_R = 22
const RING_LEN = 2 * Math.PI * RING_R
const RING_N = 24 // pixel dots around the border
const RING_DOTS = Array.from({ length: RING_N }, (_, i) => {
  const a = (i / RING_N) * 2 * Math.PI
  return [24 + RING_R * Math.cos(a), 24 + RING_R * Math.sin(a)]
})

const clamp = (v) => Math.min(1, Math.max(0, v))
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)
const lerp = (a, b, t) => a + (b - a) * t

export default function BackToTop() {
  const btn = useRef(null)
  const dots = useRef([])
  const lines = useRef([])
  const ring = useRef(null)
  const ringDots = useRef([])

  useEffect(() => {
    let frame = 0

    const draw = () => {
      frame = 0
      const max = document.documentElement.scrollHeight - window.innerHeight
      const y = window.scrollY
      const p = max > 0 ? clamp(y / max) : 0
      const move = ease(clamp(p / 0.7))          // pixels travel to the arrow points
      const join = ease(clamp((p - 0.45) / 0.55)) // lines connect them

      const pos = DOTS.map(({ from, to }) => [lerp(from[0], to[0], move), lerp(from[1], to[1], move)])
      const size = lerp(3.4, 2.6, move)
      pos.forEach(([x, y0], i) => {
        const r = dots.current[i]
        if (!r) return
        r.setAttribute('x', (x - size / 2).toFixed(2))
        r.setAttribute('y', (y0 - size / 2).toFixed(2))
        r.setAttribute('width', size.toFixed(2))
        r.setAttribute('height', size.toFixed(2))
      })

      const [tx, ty] = pos[TIP]
      LINKS.forEach((d, i) => {
        const l = lines.current[i]
        if (!l) return
        const [x, yy] = pos[d]
        l.setAttribute('x1', tx.toFixed(2))
        l.setAttribute('y1', ty.toFixed(2))
        l.setAttribute('x2', lerp(tx, x, join).toFixed(2))
        l.setAttribute('y2', lerp(ty, yy, join).toFixed(2))
        l.style.opacity = join > 0.01 ? 1 : 0
      })

      if (ring.current) ring.current.style.strokeDashoffset = (RING_LEN * (1 - p)).toFixed(1)
      // border pixels light up as the line reaches them
      ringDots.current.forEach((el, i) => el && el.classList.toggle('is-on', p > 0.005 && i / RING_N <= p + 0.0001))

      const b = btn.current
      if (b) {
        const show = y > 80
        b.classList.toggle('is-visible', show)
        b.classList.toggle('is-done', p > 0.985)
        b.tabIndex = show ? 0 : -1
        if (show) b.removeAttribute('aria-hidden')
        else b.setAttribute('aria-hidden', 'true')
      }
    }

    const onScroll = () => { if (!frame) frame = requestAnimationFrame(draw) }
    draw()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <button
      ref={btn}
      type="button"
      className="btt"
      aria-label="Back to top"
      title="Back to top"
      tabIndex={-1}
      aria-hidden="true"
      onClick={() => window.scrollTo({ top: 0 })}
    >
      <svg className="btt-ring" viewBox="0 0 48 48" aria-hidden="true">
        {RING_DOTS.map(([x, y], i) => (
          <rect key={i} ref={(el) => { ringDots.current[i] = el }} x={x - 1} y={y - 1} width="2" height="2" rx="0.4" />
        ))}
        <circle ref={ring} className="btt-ring-bar" cx="24" cy="24" r={RING_R} strokeDasharray={RING_LEN} strokeDashoffset={RING_LEN} />
      </svg>
      <svg className="btt-icon" viewBox="0 0 24 24" aria-hidden="true">
        {LINKS.map((d, i) => (
          <line key={d} ref={(el) => { lines.current[i] = el }} />
        ))}
        {DOTS.map((d, i) => (
          <rect key={i} ref={(el) => { dots.current[i] = el }} rx="0.6" />
        ))}
      </svg>
    </button>
  )
}
