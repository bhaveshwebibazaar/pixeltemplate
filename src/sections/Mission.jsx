'use client'

import { useEffect, useRef, useState } from 'react'
import { Layers, Star, Target, ThumbsUp, Users } from 'lucide-react'
import SectionHeading from '../components/SectionHeading'
import { withIcons } from '../data/pages'
import { fromContent } from '../components/ContentContext'
import { useThemes } from '../components/ThemesContext'

// Texts and numbers: public/data/site.json (`mission`); the value "auto" is the number of presets.
// Themes, presets and positive ratings come from the Pixel Template listing on the
// Shopify Theme Store (99.5% positive across all theme reviews, Dec 2026).
// Happy customers and 5-star ratings are Pixel Template's own business figures.
const useMission = fromContent(({ mission }) => ({ ...mission, STATS: withIcons(mission.stats, { Layers, Users, ThumbsUp, Star }) }))

/** Counts from 0 to `value` the first time it scrolls into view. The real
 *  number is in the HTML first, so it is crawlable and works without JS. */
function CountUp({ value, prefix = '', suffix = '' }) {
  const ref = useRef(null)
  const [shown, setShown] = useState(value)

  useEffect(() => {
    const node = ref.current
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!node || reduced || !('IntersectionObserver' in window)) return undefined
    if (node.getBoundingClientRect().top < window.innerHeight) return undefined // already on screen

    setShown(0)
    let frame
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      const start = performance.now()
      const tick = (now) => {
        const t = Math.min((now - start) / 1400, 1)
        setShown(Math.round(value * (1 - (1 - t) ** 3)))
        if (t < 1) frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
    }, { threshold: 0.6 })
    observer.observe(node)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [value])

  return (
    <span className="msn-number" ref={ref}>
      {prefix && <span className="msn-affix">{prefix}</span>}
      {shown}
      {suffix && <span className="msn-affix">{suffix}</span>}
    </span>
  )
}

export default function Mission() {
  const { STATS, ...copy } = useMission()
  const presetCount = useThemes().themes.reduce((sum, theme) => sum + theme.presets.length, 0)

  return (
    <section className="msn" aria-labelledby="msn-heading">
      <div className="msn-glow" aria-hidden="true" />
      <div className="container">
        <SectionHeading
          align="center"
          id="msn-heading"
          eyebrow={copy.eyebrow}
          icon={Target}
          title={<>{copy.title} <span className="px-hl">{copy.titleAccent}</span></>}
          text={copy.text}
        />

        <ul className="msn-stats">
          {STATS.map(({ Icon, label, note, value, ...count }) => (
            <li className="msn-card" key={label}>
              <span className="msn-icon">
                <Icon size={22} strokeWidth={1.8} aria-hidden="true" />
              </span>
              <CountUp {...count} value={value === 'auto' ? presetCount : value} />
              <strong className="msn-label">{label}</strong>
              <span className="msn-note">{note}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
