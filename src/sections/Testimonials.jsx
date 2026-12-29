'use client'

import { useState } from 'react'
import { ArrowLeft, ArrowRight, ExternalLink, MessageSquareQuote, Star, ThumbsUp } from 'lucide-react'
import SectionHeading from '../components/SectionHeading'
import { WALL_PHOTOS, WALL_TOP_PHOTOS } from '../data/testimonials'
import { useContent } from '../components/ContentContext'
import useLoopSlider from '../hooks/useLoopSlider'
import { withUtm } from '../utils/utm'

/**
 * Testimonials — a floating photo wall on top, then the heading and a
 * one-by-one review slider (auto-play, arrows, dots, drag/swipe).
 * Cards sit side by side on a track that slides (and follows the pointer
 * while dragging); flex stretch keeps every card the height of the tallest.
 */

const AUTOPLAY_MS = 6000
const STARS = [1, 2, 3, 4, 5]

// U-shaped wall: more photos on the sides, fewer in the centre.
// n = photos in the column, s = where its first photo starts (in tile heights)
const LAYOUT = [
  { n: 2, s: 0.85 }, { n: 2, s: 0.45 }, { n: 1, s: 1.0 }, { n: 1, s: 0.55 }, { n: 1, s: 0.8 },
  { n: 1, s: 0.5 }, { n: 1, s: 0.95 }, { n: 2, s: 0.45 }, { n: 2, s: 0.85 },
]
let next = 0
const COLUMNS = LAYOUT.map(({ n, s }) => ({
  s,
  photos: Array.from({ length: n }, () => WALL_PHOTOS[next++ % WALL_PHOTOS.length]),
}))

const initials = (name) =>
  name.replace(/[^\p{L}\p{N} ]/gu, '').split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase()

function PhotoWall() {
  return (
    <div className="cts-wall" aria-hidden="true">
      {COLUMNS.map((col, c) => (
        <div className="cts-col" key={c} style={{ '--s': col.s, '--d': `${c * -0.8}s` }}>
          <span className="cts-tile cts-top">
            <img src={WALL_TOP_PHOTOS[c].src} srcSet={WALL_TOP_PHOTOS[c].srcSet} sizes="(max-width: 760px) 70px, 130px" width="200" height="250" alt="" loading="lazy" decoding="async" />
          </span>
          {col.photos.map((photo, i) => (
            <span className="cts-tile" key={i}>
              <img src={photo.src} srcSet={photo.srcSet} sizes="(max-width: 760px) 70px, 130px" width="200" height="250" alt="" loading="lazy" decoding="async" />
            </span>
          ))}
          <span className={`cts-string${c === 1 || c === 7 ? ' is-accent' : ''}`} />
        </div>
      ))}
    </div>
  )
}

export default function Testimonials() {
  const { eyebrow, heading, intro, reviews } = useContent().testimonials
  const COUNT = reviews.length
  const [paused, setPaused] = useState(false)
  const { index, dragging, animate, go, show, stageProps, trackProps, slides } =
    useLoopSlider({ count: COUNT, autoplayMs: AUTOPLAY_MS, paused })

  return (
    <section className="cts" aria-label={heading ? undefined : 'Merchant reviews'} aria-labelledby={heading ? 'cts-heading' : undefined}>
      <PhotoWall />

      <div className="container cts-body">
        <SectionHeading align="center" id="cts-heading" eyebrow={eyebrow} icon={MessageSquareQuote} title={heading} text={intro} />

        <div
          className="cts-slider"
          role="region"
          aria-roledescription="carousel"
          aria-label="Merchant reviews"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
        >
          <button type="button" className="cts-arrow cts-prev" aria-label="Previous review" onClick={() => go(-1)}>
            <ArrowLeft size={20} aria-hidden="true" />
          </button>

          <div
            className={`cts-stage${dragging ? ' is-dragging' : ''}`}
            {...stageProps}
          >
            <div
              className={`cts-track${animate ? '' : ' is-jump'}`}
              {...trackProps('--cts-gap')}
            >
              {slides(reviews).map(({ item: r, slot, clone: isClone, active, live }) => {
                return (
                  <figure
                    key={isClone ? `clone-${slot}` : `${r.store}-${r.date}`}
                    className={`cts-card${active ? ' is-active' : ''}`}
                    role={isClone ? undefined : 'group'}
                    aria-roledescription={isClone ? undefined : 'slide'}
                    aria-label={isClone ? undefined : `${slot} of ${COUNT}`}
                    aria-hidden={live ? undefined : true}
                    inert={!live}
                  >
                    <figcaption className="cts-head">
                      <span className="cts-avatar" aria-hidden="true">{initials(r.store)}</span>
                      <span className="cts-who">
                        <strong>{r.store}</strong>
                        <span>{r.theme} theme · {r.date}</span>
                      </span>
                      <span className="cts-badge"><ThumbsUp size={13} aria-hidden="true" /> Positive</span>
                    </figcaption>
                    <span className="cts-stars" role="img" aria-label="5 out of 5 stars">
                      {STARS.map((n) => <Star key={n} size={18} aria-hidden="true" />)}
                    </span>
                    <blockquote className="cts-quote">
                      <p>“{r.text}”</p>
                    </blockquote>
                    <a className="cts-source" href={withUtm(r.source, 'testimonials')} target="_blank" rel="noopener" draggable="false" tabIndex={live ? undefined : -1}>
                      Read on Shopify Theme Store <ExternalLink size={13} aria-hidden="true" />
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </figure>
                )
              })}
            </div>
          </div>

          <button type="button" className="cts-arrow cts-next" aria-label="Next review" onClick={() => go(1)}>
            <ArrowRight size={20} aria-hidden="true" />
          </button>

          <div className="cts-dots">
            {reviews.map((r, i) => (
              <button
                key={`dot-${r.store}-${r.date}`}
                type="button"
                className={i === index ? 'is-active' : ''}
                aria-label={`Show review ${i + 1}`}
                aria-current={i === index ? 'true' : undefined}
                onClick={() => show(i)}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
