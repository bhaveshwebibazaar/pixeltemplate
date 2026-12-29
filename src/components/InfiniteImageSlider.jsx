'use client'

import { useEffect, useRef } from 'react'
import Link from './Link'

/**
 * InfiniteImageSlider — seamless horizontal marquee you can also drag.
 *
 * The slide list is painted `copies` times inside one track. A small
 * requestAnimationFrame loop moves the track left and wraps it by one
 * copy's width, so the loop has no jump and no empty gap. Mouse/touch
 * drag moves it by hand; a drag never opens a card link.
 *
 * Spacing is margin (not flex gap) so every repeat, including the
 * seam between copies, is the same width.
 *
 * Pass `href` (and optional `label`) on an image to make the card a link.
 * Auto-scroll pauses on hover (real hover devices only), on keyboard
 * focus and while off screen. prefers-reduced-motion turns auto-scroll
 * off but keeps drag.
 */

export default function InfiniteImageSlider({
  images,
  itemClassName = '',
  className = '',
  copies = 4, // long lists only need 2 copies to fill the screen
  secondsPerCard = 6,
  reverse = false, // true: moves left to right
  sizes,
  style,
}) {
  const rootRef = useRef(null)
  const trackRef = useRef(null)

  useEffect(() => {
    const root = rootRef.current
    const track = trackRef.current
    const auto = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    let copyW = track.scrollWidth / copies
    let speed = copyW / (images.length * secondsPerCard) // px per second
    let x = 0
    let last = performance.now()
    let raf = 0
    let hovered = false
    let focused = false
    const drag = { id: null, startX: 0, startOffset: 0, moved: false }

    const wrap = (v) => ((v % copyW) - copyW) % copyW // keep x in (-copyW, 0]
    const paint = () => { track.style.transform = `translate3d(${x}px,0,0)` }

    const tick = (now) => {
      const dt = Math.min(now - last, 100) / 1000
      last = now
      if (auto && drag.id === null && !hovered && !focused) x = wrap(x + (reverse ? speed : -speed) * dt)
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
      if (!drag.moved && Math.abs(dx) > 5) {
        drag.moved = true
        root.classList.add('is-dragging')
        try { root.setPointerCapture(e.pointerId) } catch { /* pointer gone */ }
      }
      if (drag.moved) { x = wrap(drag.startOffset + dx); if (!raf) paint() }
    }
    const onUp = (e) => {
      if (drag.id !== e.pointerId) return
      drag.id = null
      root.classList.remove('is-dragging')
    }
    // a drag should not open the card link it ended on
    const onClick = (e) => {
      if (drag.moved) { e.preventDefault(); e.stopPropagation(); drag.moved = false }
    }
    const onEnter = () => { if (canHover) hovered = true }
    const onLeave = () => { hovered = false }
    const onFocusIn = () => { focused = true }
    const onFocusOut = () => { focused = false }

    const io = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) start(); else stop() })
    const ro = new ResizeObserver(() => {
      copyW = track.scrollWidth / copies
      speed = copyW / (images.length * secondsPerCard)
      x = wrap(x)
      paint()
    })

    io.observe(root)
    ro.observe(track)
    root.addEventListener('pointerdown', onDown)
    root.addEventListener('pointermove', onMove)
    root.addEventListener('pointerup', onUp)
    root.addEventListener('pointercancel', onUp)
    root.addEventListener('click', onClick, true)
    root.addEventListener('mouseenter', onEnter)
    root.addEventListener('mouseleave', onLeave)
    root.addEventListener('focusin', onFocusIn)
    root.addEventListener('focusout', onFocusOut)
    paint()

    return () => {
      stop()
      io.disconnect()
      ro.disconnect()
      root.removeEventListener('pointerdown', onDown)
      root.removeEventListener('pointermove', onMove)
      root.removeEventListener('pointerup', onUp)
      root.removeEventListener('pointercancel', onUp)
      root.removeEventListener('click', onClick, true)
      root.removeEventListener('mouseenter', onEnter)
      root.removeEventListener('mouseleave', onLeave)
      root.removeEventListener('focusin', onFocusIn)
      root.removeEventListener('focusout', onFocusOut)
    }
  }, [copies, images.length, secondsPerCard, reverse])

  return (
    <div ref={rootRef} className={className ? `iis ${className}` : 'iis'} style={style}>
      <ul ref={trackRef} className="iis-track">
        {Array.from({ length: copies }, (_, copy) =>
          images.map((image, index) => {
            const duplicate = copy > 0
            const eager = !duplicate && index < 5
            const img = (
              <img
                src={image.src}
                srcSet={image.srcSet}
                sizes={image.srcSet ? sizes : undefined}
                alt={duplicate ? '' : image.alt}
                width={image.width}
                height={image.height}
                loading={eager ? 'eager' : 'lazy'}
                fetchPriority={eager ? 'auto' : 'low'}
                decoding="async"
                draggable="false"
              />
            )
            return (
              <li
                className={itemClassName ? `iis-item ${itemClassName}` : 'iis-item'}
                key={`${image.id}-${copy}`}
                aria-hidden={duplicate ? true : undefined}
              >
                {image.to ? (
                  <Link
                    className="iis-link"
                    to={image.to}
                    draggable="false"
                    tabIndex={duplicate ? -1 : undefined}
                    aria-label={duplicate ? undefined : image.label ?? image.alt}
                  >
                    {img}
                  </Link>
                ) : image.href ? (
                  <a
                    className="iis-link"
                    href={image.href}
                    target="_blank"
                    rel="noopener"
                    draggable="false"
                    tabIndex={duplicate ? -1 : undefined}
                    aria-label={duplicate ? undefined : `${image.label ?? image.alt} (opens in new tab)`}
                  >
                    {img}
                  </a>
                ) : img}
              </li>
            )
          }),
        )}
      </ul>
    </div>
  )
}
