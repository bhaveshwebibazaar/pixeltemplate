import { useEffect, useRef, useState } from 'react'

const EDGE = 70 // px from the top or bottom of the window where the page scrolls along
const moved = (list, from, to) => {
  const copy = [...list]
  copy.splice(to, 0, ...copy.splice(from, 1))
  return copy
}

/**
 * Puts the rows of a list in another order by dragging a handle, with a mouse, a finger or the arrow keys.
 * onDrop(ids, id) gets the new order. Returns the props of a row and of its handle.
 */
export function useDragOrder(ids, onDrop) {
  const [drag, setDrag] = useState(null) // { from, to, shift, height }
  const listRef = useRef(null)
  const stopRef = useRef(null)
  useEffect(() => () => stopRef.current?.(), [])

  function start(event, from) {
    if (event.button !== 0 || stopRef.current) return
    event.preventDefault() // no text selection
    event.currentTarget.focus()
    const boxes = [...listRef.current.children].map((row) => row.getBoundingClientRect())
    const middles = boxes.map((box) => box.top + box.height / 2)
    const { pointerId, clientY: startY } = event
    const startScroll = window.scrollY
    let y = startY
    let to = from
    let frame

    const update = () => {
      const wanted = y - startY + window.scrollY - startScroll
      const shift = Math.min(boxes.at(-1).bottom - boxes[from].bottom, Math.max(boxes[0].top - boxes[from].top, wanted)) // stays in the list
      // past the middle of a neighbour: take its place
      to = middles.filter((middle, i) => (i < from ? middle < boxes[from].top + shift : i > from && middle < boxes[from].bottom + shift)).length
      setDrag({ from, to, shift, height: boxes[from].height })
    }
    const scroll = () => {
      const speed = y < EDGE ? y - EDGE : Math.max(0, y - window.innerHeight + EDGE)
      if (speed) {
        window.scrollBy(0, speed / 5)
        update()
      }
      frame = requestAnimationFrame(scroll)
    }
    const onMove = (e) => {
      if (e.pointerId !== pointerId) return
      y = e.clientY
      update()
    }
    const stop = () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onCancel)
      window.removeEventListener('keydown', onKey)
      stopRef.current = null
      setDrag(null)
    }
    const onUp = (e) => {
      if (e.pointerId !== pointerId) return
      stop()
      if (to !== from) onDrop(moved(ids, from, to), ids[from])
    }
    const onCancel = (e) => { if (e.pointerId === pointerId) stop() }
    const onKey = (e) => { if (e.key === 'Escape') stop() }

    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onCancel)
    window.addEventListener('keydown', onKey)
    stopRef.current = stop
    frame = requestAnimationFrame(scroll)
    update()
  }

  function rowProps(i) {
    if (!drag) return {}
    const { from, to, shift, height } = drag
    if (i === from) return { className: 'is-dragged', style: { transform: `translateY(${shift}px)` } }
    const step = i > from && i <= to ? -height : i < from && i >= to ? height : 0
    return { className: 'is-making-room', style: { transform: `translateY(${step}px)` } }
  }
  const handleProps = (i) => ({
    onPointerDown: (event) => start(event, i),
    onKeyDown: (event) => {
      const to = i + ({ ArrowUp: -1, ArrowDown: 1 }[event.key] ?? 0)
      if (to === i || stopRef.current) return
      event.preventDefault()
      if (ids[to]) onDrop(moved(ids, i, to), ids[i])
    },
  })
  return { listRef, rowProps, handleProps }
}
