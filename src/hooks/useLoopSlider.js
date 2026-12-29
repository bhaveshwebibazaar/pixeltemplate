import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Looping slide carousel with a track that follows the pointer while dragging.
 *
 * Render `slides(items)` on a flex track: [last clone, ...items, first clone],
 * so "next" on the last item slides on to the first instead of rewinding.
 * `pos` is the slot shown (1..count are the real items); `index` is 0-based.
 *
 *   <div className="stage" {...stageProps}>
 *     <div className="track" {...trackProps(gapVar)}>…slides…</div>
 *   </div>
 */
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export default function useLoopSlider({ count, autoplayMs = 0, paused = false, duration = 700 }) {
  const [pos, setPos] = useState(1)
  const [animate, setAnimate] = useState(true)
  const [dragX, setDragX] = useState(0)
  const [dragging, setDragging] = useState(false)
  const drag = useRef({ active: false, moved: false })
  const index = (pos - 1 + count) % count
  const onClone = pos === 0 || pos === count + 1

  const goTo = useCallback((target) => {
    setAnimate(true)
    setPos((p) => {
      const next = typeof target === 'function' ? target(p) : target
      if (next < 0 || next > count + 1) return p // still finishing a loop jump
      if (reduced()) return ((next - 1 + count) % count) + 1 // no transition to wait for
      return next
    })
  }, [count])
  const go = useCallback((step) => goTo((p) => p + step), [goTo])
  const show = useCallback((i) => goTo(i + 1), [goTo])

  // after sliding onto a clone, jump to the matching real slide without animation
  const jumpFromClone = useCallback(() => {
    setAnimate(false)
    setPos((p) => (p === 0 ? count : p === count + 1 ? 1 : p))
  }, [count])
  const onTransitionEnd = (e) => {
    if (e.target === e.currentTarget && e.propertyName === 'transform' && onClone) jumpFromClone()
  }
  // backup for when transitionend never fires (e.g. a background tab)
  useEffect(() => {
    if (!onClone || dragging) return undefined
    const timer = setTimeout(jumpFromClone, duration + 60)
    return () => clearTimeout(timer)
  }, [onClone, dragging, jumpFromClone, duration])

  // auto-play; restarts after every change
  useEffect(() => {
    if (!autoplayMs || paused || dragging || count < 2 || reduced()) return undefined
    const timer = setTimeout(() => go(1), autoplayMs)
    return () => clearTimeout(timer)
  }, [pos, autoplayMs, paused, dragging, count, go])

  const stageProps = {
    onPointerDown(e) {
      if (e.button !== 0 || onClone || count < 2) return
      drag.current = { x: e.clientX, y: e.clientY, t: performance.now(), width: e.currentTarget.offsetWidth, id: e.pointerId, active: true, moved: false }
    },
    onPointerMove(e) {
      const d = drag.current
      if (!d.active) return
      const dx = e.clientX - d.x
      if (!d.moved) {
        if (Math.abs(dx) < 6) return
        if (Math.abs(e.clientY - d.y) > Math.abs(dx)) { d.active = false; return } // vertical scroll
        d.moved = true
        e.currentTarget.setPointerCapture?.(d.id)
        setDragging(true)
        setAnimate(false)
      }
      setDragX(dx)
    },
    onPointerUp: endDrag,
    onPointerCancel: endDrag,
    // a drag must not open a link inside the slide
    onClickCapture(e) {
      if (drag.current.moved) { e.preventDefault(); e.stopPropagation(); drag.current.moved = false }
    },
  }
  function endDrag(e) {
    const d = drag.current
    if (!d.active) return
    d.active = false
    if (!d.moved) return
    const dx = e.clientX - d.x
    const fast = Math.abs(dx) / (performance.now() - d.t) > 0.5 // quick flick
    setDragging(false)
    setDragX(0)
    if (Math.abs(dx) > d.width * 0.18 || (fast && Math.abs(dx) > 30)) go(dx < 0 ? 1 : -1)
    else setAnimate(true) // spring back
  }

  const trackProps = (gapVar) => ({
    style: {
      transform: `translateX(calc(${-pos} * (100% + var(${gapVar})) + ${dragX}px))`,
      transition: animate ? undefined : 'none',
    },
    onTransitionEnd,
  })

  /** [{ item, slot, clone, active, live }] for the track, clones included. */
  const slides = (items) =>
    [items[count - 1], ...items, items[0]].map((item, slot) => {
      const clone = slot === 0 || slot === count + 1
      return { item, slot, clone, active: slot === pos, live: slot === pos && !clone }
    })

  return { index, pos, animate, dragging, go, show, stageProps, trackProps, slides }
}
