'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from '../components/Link'
import { ChevronLeft, ChevronRight, Check } from 'lucide-react'
import './MaximizeShowcase.css'

const AUTOPLAY_MS = 4500

const slides = [
  {
    id: 'grid',
    image: '/theme-showcase/maximize-grid.svg',
    alt: 'Maximize theme preview showing overlapping electronics storefront windows with product grids',
  },
  {
    id: 'feature',
    image: '/theme-showcase/maximize-feature.svg',
    alt: 'Maximize theme preview showing a featured electronics collection beside a product grid',
  },
  {
    id: 'home',
    image: '/theme-showcase/maximize-home.svg',
    alt: 'Maximize theme preview showing an electronics homepage with a hero banner and product tiles',
  },
]

const features = [
  '5 presets (Maximize, Vigor, Vast, Various & Swift)',
  'Focused on maximizing feature-rich quality',
  'Speed-optimized',
  'Ideal for large inventory stores',
]

const tags = ['Electronics', 'Pets', 'Sports', 'Auto', 'Food & Drink']

const COUNT = slides.length

function activeIndex(pos) {
  if (pos <= 0) return COUNT - 1
  if (pos > COUNT) return 0
  return pos - 1
}

export default function MaximizeShowcase() {
  const trackRef = useRef(null)
  const posRef = useRef(1)
  const lockRef = useRef(false)
  const dragRef = useRef(null)
  const [pos, setPos] = useState(1)
  const [motion, setMotion] = useState(true)
  const [paused, setPaused] = useState(false)
  const [reduced, setReduced] = useState(false)

  const frames = [slides[COUNT - 1], ...slides, slides[0]]
  const active = activeIndex(pos)

  useEffect(() => {
    posRef.current = pos
  }, [pos])

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReduced(media.matches)
    sync()
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    if (motion) return undefined
    const frame = requestAnimationFrame(() => {
      requestAnimationFrame(() => setMotion(true))
    })
    return () => cancelAnimationFrame(frame)
  }, [motion])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      lockRef.current = false
      if (pos === 0) {
        setMotion(false)
        setPos(COUNT)
      } else if (pos === COUNT + 1) {
        setMotion(false)
        setPos(1)
      }
    }, 700)
    return () => window.clearTimeout(timer)
  }, [pos])

  const go = useCallback((next) => {
    if (lockRef.current || next === posRef.current) return
    if (reduced) {
      const wrapped = next <= 0 ? COUNT : next >= COUNT + 1 ? 1 : next
      setMotion(false)
      setPos(wrapped)
      return
    }
    lockRef.current = true
    setMotion(true)
    setPos(next)
  }, [reduced])

  useEffect(() => {
    if (paused || reduced) return undefined
    const timer = window.setTimeout(() => {
      if (lockRef.current) return
      lockRef.current = true
      setMotion(true)
      setPos(posRef.current + 1)
    }, AUTOPLAY_MS)
    return () => window.clearTimeout(timer)
  }, [paused, reduced, pos])

  function onTransitionEnd(event) {
    if (event.target !== trackRef.current || event.propertyName !== 'transform') return
    lockRef.current = false
    if (pos === 0) {
      setMotion(false)
      setPos(COUNT)
    } else if (pos === COUNT + 1) {
      setMotion(false)
      setPos(1)
    }
  }

  function onPointerDown(event) {
    if (event.target.closest('button')) return
    dragRef.current = { x: event.clientX, y: event.clientY }
  }

  function onPointerUp(event) {
    const start = dragRef.current
    dragRef.current = null
    if (!start) return
    const dx = event.clientX - start.x
    const dy = event.clientY - start.y
    if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy)) return
    go(dx < 0 ? posRef.current + 1 : posRef.current - 1)
  }

  return (
    <section className="mxc" aria-labelledby="mxc-heading">
      <div className="container mxc-layout">
        <div
          className="mxc-slider"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <button type="button" className="mxc-arrow mxc-arrow-prev" aria-label="Previous preview" onClick={() => go(posRef.current - 1)}>
            <ChevronLeft size={22} strokeWidth={1.75} aria-hidden="true" />
          </button>

          <div
            className="mxc-viewport"
            aria-roledescription="carousel"
            aria-label="Maximize theme previews"
            onPointerDown={onPointerDown}
            onPointerUp={onPointerUp}
            onPointerCancel={() => { dragRef.current = null }}
          >
            <div
              ref={trackRef}
              className="mxc-track"
              style={{
                transform: `translate3d(-${pos * 100}%, 0, 0)`,
                transition: motion && !reduced ? 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)' : 'none',
              }}
              onTransitionEnd={onTransitionEnd}
            >
              {frames.map((slide, index) => {
                const clone = index === 0 || index === frames.length - 1
                const visible = index === pos
                return (
                  <div className="mxc-slide" key={`${slide.id}-${index}`} aria-hidden={visible ? undefined : 'true'}>
                    <img
                      src={slide.image}
                      alt={clone || !visible ? '' : slide.alt}
                      width="960"
                      height="640"
                      draggable="false"
                      decoding="async"
                      loading={index === 1 ? 'eager' : 'lazy'}
                      fetchPriority={index === 1 ? 'high' : 'low'}
                    />
                  </div>
                )
              })}
            </div>

            <div className="mxc-thumbs" role="group" aria-label="Maximize preview thumbnails">
              {slides.map((slide, index) => {
                const selected = index === active
                return (
                  <button
                    key={slide.id}
                    type="button"
                    className={`mxc-thumb${selected ? ' is-active' : ''}`}
                    aria-current={selected ? 'true' : undefined}
                    aria-label={`Show preview ${index + 1} of ${slide.alt}`}
                    onClick={() => go(index + 1)}
                  >
                    <img src={slide.image} alt="" width="96" height="64" decoding="async" loading="lazy" />
                  </button>
                )
              })}
            </div>
          </div>

          <button type="button" className="mxc-arrow mxc-arrow-next" aria-label="Next preview" onClick={() => go(posRef.current + 1)}>
            <ChevronRight size={22} strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>

        <article className="mxc-info">
          <h3 id="mxc-heading">Maximize Theme ($220)</h3>
          <p className="mxc-lead">#1 Shopify theme for High-Volume Stores and Digital Products</p>
          <ul className="mxc-features">
            {features.map((feature) => (
              <li key={feature}>
                <Check size={16} strokeWidth={2.4} aria-hidden="true" />
                <span>{feature}</span>
              </li>
            ))}
          </ul>
          <ul className="mxc-tags" aria-label="Theme categories">
            {tags.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>
          <Link className="button button-primary mxc-cta" to="/themes">Explore Maximize Now</Link>
        </article>
      </div>
    </section>
  )
}
