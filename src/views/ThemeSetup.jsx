'use client'

import { useEffect, useState } from 'react'
import Link from '../components/Link'
import {
  ArrowRight, ArrowUpRight, BadgeCheck, CalendarClock, Check, FileText, Gift, LayoutGrid, LayoutTemplate,
  MessagesSquare, Package, Paintbrush, PanelsTopLeft, Quote, Rocket, ShoppingBag, Sparkles,
} from 'lucide-react'
import { presetThumb, PRESET_IMAGE } from '../data/themeShowcase'
import { fromThemes } from '../components/ThemesContext'
import { withIcons } from '../data/pages'
import { fromContent, useContact } from '../components/ContentContext'
import { claimHref } from '../utils/claim'
import { withUtm } from '../utils/utm'
import './ThemeSetup.css'

/**
 * Free Theme Design & Setup (Services) — the free 3-page customization that
 * comes with every Pixel Template theme: what is included, the process,
 * the terms, reviews and stores. Claims go out by email.
 */
const PERK = 'Free theme design & setup (3 pages)'

// presets cycling in the hero browser mock-up: [themeId, presetIndex]
const HERO_SHOTS = [['lyra', 3], ['flute', 4], ['koto', 0], ['piano', 1]]
const useShots = fromThemes(({ themes }) => HERO_SHOTS.map(([id, p]) => {
  const theme = themes.find((t) => t.id === id) ?? themes[0]
  const preset = theme.presets[p] ?? theme.presets[0]
  return { key: `${id}-${p}`, label: `${theme.name} · ${preset.name}`, host: new URL(preset.demo).hostname, ...presetThumb(preset.img) }
}))

const useSetup = fromContent(({ themeSetup: copy }) => ({
  hero: copy.hero,
  TRUST: withIcons(copy.trust, { BadgeCheck, LayoutTemplate, Sparkles, CalendarClock }),
  PAGES: withIcons(copy.pages, { PanelsTopLeft, LayoutGrid, ShoppingBag, FileText }),
  PROCESS: withIcons(copy.process, { Package, Gift, MessagesSquare, Paintbrush, Rocket }),
  TERMS: copy.terms,
}))

/** `reviews`: three of the home page reviews. */
export default function ThemeSetup({ stores, reviews }) {
  const { hero, TRUST, PAGES, PROCESS, TERMS } = useSetup()
  const { EMAIL, CLAIM_DAYS } = useContact()
  const claimLink = claimHref(PERK, EMAIL)
  const shots = useShots()
  const [shot, setShot] = useState(0)
  const [term, setTerm] = useState(TERMS[0].id)


  // rotate the hero preview (skipped when the visitor prefers less motion)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    const id = setInterval(() => setShot((i) => (i + 1) % shots.length), 3800)
    return () => clearInterval(id)
  }, [shots.length])

  const activeTerm = TERMS.find((t) => t.id === term)

  return (
    <main className="tsd">
      {/* hero */}
      <section className="tsd-hero">
        <div className="container tsd-hero-grid">
          <div className="tsd-hero-copy">
            <span className="tsd-pill"><Gift size={15} aria-hidden="true" /> Free with every Pixel Template theme</span>
            <h1>{hero.title} <em>{hero.titleAccent}</em></h1>
            <p>{hero.text}</p>
            <div className="tsd-claim-note">
              <CalendarClock size={18} aria-hidden="true" />
              <span><strong>How to claim:</strong> send your request within {CLAIM_DAYS} days of buying your theme.</span>
            </div>
            <div className="tsd-actions">
              <a className="tsd-btn" href={claimLink}>Claim free setup <ArrowRight size={17} aria-hidden="true" /></a>
              <a className="tsd-ghost" href="#process">See how it works</a>
            </div>
          </div>

          <div className="tsd-mock" aria-hidden="true">
            <div className="tsd-browser">
              <div className="tsd-bar">
                <i /><i /><i />
                <em>{shots[shot].host}</em>
              </div>
              <div className="tsd-screen">
                {shots.map((s, i) => (
                  <img
                    key={s.key}
                    className={i === shot ? 'is-on' : undefined}
                    src={s.src}
                    srcSet={s.srcSet}
                    sizes="(max-width: 1024px) 90vw, 520px"
                    width={PRESET_IMAGE.width}
                    height={PRESET_IMAGE.height}
                    alt=""
                    fetchPriority={i === 0 ? 'high' : undefined}
                    loading={i === 0 ? 'eager' : 'lazy'}
                    decoding="async"
                  />
                ))}
              </div>
            </div>
            <div className="tsd-chip tsd-chip-a"><Check size={15} /> Home page</div>
            <div className="tsd-chip tsd-chip-b"><Check size={15} /> Collection page</div>
            <div className="tsd-chip tsd-chip-c"><Check size={15} /> Product page</div>
            <div className="tsd-label">{shots[shot].label}</div>
          </div>
        </div>

        <div className="container">
          <ul className="tsd-trust">
            {TRUST.map(({ Icon, text }) => (
              <li key={text}><Icon size={18} aria-hidden="true" /> {text}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* what we set up */}
      <section className="tsd-section">
        <div className="container">
          <div className="tsd-head">
            <p className="tsd-kicker">What’s included</p>
            <h2>Three pages, set up by our team</h2>
            <p>We convert your store into a modern, conversion-ready shop. You choose the pages; we handle the design and setup.</p>
          </div>
          <ul className="tsd-pages">
            {PAGES.map(({ Icon, title, text }, i) => (
              <li key={title} className={i === 3 ? 'is-alt' : undefined}>
                <span className="tsd-pages-ico" aria-hidden="true"><Icon size={22} /></span>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* process */}
      <section className="tsd-section tsd-process-sec" id="process">
        <div className="container tsd-process-grid">
          <div className="tsd-process-intro">
            <p className="tsd-kicker">Our workflow</p>
            <h2>From purchase to a ready store in 5 steps</h2>
            <p>A clear, simple process. You always know what happens next and what we need from you.</p>
            <a className="tsd-btn" href={claimLink}>Start my request <ArrowRight size={17} aria-hidden="true" /></a>
          </div>
          <ol className="tsd-timeline">
            {PROCESS.map(({ Icon, title, text }, i) => (
              <li key={title}>
                <span className="tsd-step" aria-hidden="true"><Icon size={20} /></span>
                <div>
                  <span className="tsd-step-no">Step {String(i + 1).padStart(2, '0')}</span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* terms */}
      <section className="tsd-section">
        <div className="container">
          <div className="tsd-head">
            <p className="tsd-kicker">Good to know</p>
            <h2>Terms &amp; conditions</h2>
          </div>
          <div className="tsd-terms">
            <div className="tsd-tabs" role="tablist" aria-label="Terms">
              {TERMS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  id={`tsd-tab-${t.id}`}
                  aria-selected={term === t.id}
                  aria-controls="tsd-term-panel"
                  className={term === t.id ? 'is-on' : undefined}
                  onClick={() => setTerm(t.id)}
                >
                  {t.title}
                </button>
              ))}
            </div>
            <div className="tsd-term-panel" id="tsd-term-panel" role="tabpanel" aria-labelledby={`tsd-tab-${activeTerm.id}`}>
              <ul>
                {activeTerm.items.map((item) => <li key={item}><Check size={16} aria-hidden="true" /> {item}</li>)}
              </ul>
              {activeTerm.link && (
                <Link className="tsd-inline" to={activeTerm.link.to}>{activeTerm.link.label} <ArrowRight size={15} aria-hidden="true" /></Link>
              )}
            </div>
          </div>

          <div className="tsd-more">
            <div>
              <strong>Missed the {CLAIM_DAYS}-day window or need more?</strong>
              <span>Our Shopify Store Design &amp; Setup service covers custom design, development and tailored solutions.</span>
            </div>
            <Link className="tsd-ghost is-dark" to="/contact">Talk to our team <ArrowUpRight size={16} aria-hidden="true" /></Link>
          </div>
        </div>
      </section>

      {/* reviews */}
      <section className="tsd-section tsd-reviews-sec">
        <div className="container">
          <div className="tsd-head is-light">
            <p className="tsd-kicker">Merchant reviews</p>
            <h2>What store owners say about our team</h2>
          </div>
          <div className="tsd-reviews">
            {reviews.map((r) => (
              <figure key={r.store}>
                <Quote size={26} aria-hidden="true" />
                <blockquote><p>{r.text}</p></blockquote>
                <figcaption>
                  <strong>{r.store}</strong>
                  <a href={withUtm(r.source, 'theme-setup')} target="_blank" rel="noopener">{r.theme} theme review <ArrowUpRight size={13} aria-hidden="true" /><span className="sr-only"> (opens in a new tab)</span></a>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* stores */}
      <section className="tsd-section">
        <div className="container">
          <div className="tsd-head tsd-head-row">
            <div>
              <p className="tsd-kicker">Showcase</p>
              <h2>Stores built on our themes</h2>
            </div>
            <Link className="tsd-inline" to="/showcase">View all stores <ArrowRight size={15} aria-hidden="true" /></Link>
          </div>
          <ul className="tsd-stores">
            {stores.map((s) => (
              <li key={s.slug}>
                <a href={s.url} target="_blank" rel="noopener nofollow">
                  <span className="tsd-store-img"><img src={s.img} alt={`${s.name} homepage`} width="640" height="800" loading="lazy" decoding="async" /></span>
                  <strong>{s.name}</strong>
                  <span>{s.text}</span>
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* final cta */}
      <section className="tsd-cta">
        <div className="container tsd-cta-inner">
          <h2>Bought a Pixel Template theme?</h2>
          <p>Claim your free design &amp; setup within {CLAIM_DAYS} days and let our experts build your first three pages.</p>
          <a className="tsd-btn is-light" href={claimLink}>Claim free setup <ArrowRight size={17} aria-hidden="true" /></a>
        </div>
      </section>
    </main>
  )
}
