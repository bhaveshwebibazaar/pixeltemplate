'use client'

import { useState } from 'react'
import Link from '../components/Link'
import { ArrowRight, ArrowUpRight, CalendarClock, ChevronDown, Gift, LayoutTemplate, RefreshCw, SearchCheck } from 'lucide-react'
import { faqList, withIcons } from '../data/pages'
import { fromContent, useContact } from '../components/ContentContext'
import { useThemes } from '../components/ThemesContext'
import { THEME_ICONS, themeTile } from '../components/themeIcons'
import ThemeLink from '../components/ThemeLink'
import { claimHref } from '../utils/claim'
import './FreePerks.css'

/**
 * Free Perks Hub (Services) — three free services that come with every
 * Pixel Template theme purchase, and how to claim them. Claims go out by
 * email with the order details pre-filled.
 */

const usePerks = fromContent(({ freePerks }) => ({
  hero: freePerks.hero,
  PERKS: withIcons(freePerks.perks, { LayoutTemplate, RefreshCw, SearchCheck }),
  STEPS: freePerks.steps,
  FAQ: faqList(freePerks.faq),
}))

function ThemeLogo({ theme, size = 20 }) {
  const Icon = THEME_ICONS[theme.icon]
  return (
    <span className="fph-tlogo" style={themeTile(theme.id)} aria-hidden="true">
      <Icon size={size} strokeWidth={1.8} />
    </span>
  )
}

export default function FreePerks() {
  const { hero, PERKS, STEPS, FAQ } = usePerks()
  const { EMAIL, CLAIM_DAYS } = useContact()
  const { themes } = useThemes()
  const [open, setOpen] = useState(0)

  return (
    <main className="fph">
      {/* hero */}
      <section className="fph-hero">
        <div className="container fph-hero-grid">
          <div>
            <span className="fph-eyebrow"><Gift size={16} aria-hidden="true" /> Free Perks Hub</span>
            <h1>{hero.title}<br /><span className="px-hl is-low">{hero.titleAccent}</span></h1>
            <p>{hero.text}</p>
            <div className="fph-actions">
              <a className="fph-btn" href="#perks">Claim after purchase <ArrowRight size={17} aria-hidden="true" /></a>
              <a className="fph-link" href="#themes">Choose your theme first</a>
            </div>
          </div>

          <div className="fph-card">
            <span className="fph-tag"><CalendarClock size={14} aria-hidden="true" /> Claim within {CLAIM_DAYS} days</span>
            <p className="fph-card-label">Included with every theme purchase</p>
            <ul>
              {PERKS.map(({ id, Icon, tone, title, short }) => (
                <li key={id}>
                  <span className={`fph-ico is-${tone}`} aria-hidden="true"><Icon size={20} /></span>
                  <span><strong>{title}</strong><span>{short}</span></span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* step 1: themes */}
      <section className="fph-section" id="themes">
        <div className="container">
          <p className="fph-kicker">Step 1</p>
          <h2>Choose your theme</h2>
          <p className="fph-lead">All {themes.length} themes come with all 3 perks. Open a theme to see its presets, demos and pricing, then buy it there.</p>
          <ul className="fph-themes">
            {themes.map((theme) => (
              <li key={theme.id}>
                <ThemeLink id={theme.id} href={theme.href} content="free-perks" className="fph-theme">
                  <ThemeLogo theme={theme} />
                  <span className="fph-theme-copy">
                    <strong>{theme.name}{theme.badge && <span className="fph-new">{theme.badge}</span>}</strong>
                    <span>{theme.category} · {theme.presets.length} {theme.presets.length === 1 ? 'preset' : 'presets'}</span>
                  </span>
                  <span className="fph-theme-go">Go to {theme.name} <ArrowUpRight size={15} aria-hidden="true" /></span>
                </ThemeLink>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* perks */}
      <section className="fph-section is-tint" id="perks">
        <div className="container">
          <p className="fph-kicker">Included with every purchase</p>
          <h2>Your 3 free perks</h2>
          <div className="fph-perks">
            {PERKS.map(({ id, Icon, tone, title, text, points, note, cta }) => (
              <article className="fph-perk" key={id}>
                <span className={`fph-ico is-${tone}`} aria-hidden="true"><Icon size={22} /></span>
                <h3>{title}</h3>
                <p>{text}</p>
                <ul>{points.map((pt) => <li key={pt}>{pt}</li>)}</ul>
                <p className="fph-note">{note}</p>
                <a className="fph-claim" href={claimHref(title, EMAIL)}>{cta} <ArrowRight size={16} aria-hidden="true" /></a>
              </article>
            ))}
          </div>
          <p className="fph-deadline">
            <CalendarClock size={18} aria-hidden="true" />
            <span>To redeem these services, submit your request within <strong>{CLAIM_DAYS} days</strong> of your purchase date.</span>
          </p>
        </div>
      </section>

      {/* how it works */}
      <section className="fph-section">
        <div className="container">
          <p className="fph-kicker">How it works</p>
          <h2>Claim in 3 steps</h2>
          <ol className="fph-steps">
            {STEPS.map((s, i) => (
              <li key={s.title}>
                <span className="fph-num" aria-hidden="true">{i + 1}</span>
                <strong>{s.title}</strong>
                <span>{s.text}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* faq */}
      <section className="fph-section is-tint">
        <div className="container fph-faq-wrap">
          <div>
            <p className="fph-kicker">Questions</p>
            <h2>Good to know</h2>
            <p className="fph-lead">Something else? <Link to="/contact">Contact our team</Link> and we will help.</p>
          </div>
          <div className="fph-faq">
            {FAQ.map(([q, a], i) => (
              <div className={`fph-q${open === i ? ' is-open' : ''}`} key={q}>
                <h3>
                  <button type="button" aria-expanded={open === i} aria-controls={`fph-a-${i}`} id={`fph-q-${i}`} onClick={() => setOpen(open === i ? -1 : i)}>
                    {q} <ChevronDown size={18} aria-hidden="true" />
                  </button>
                </h3>
                <div className="fph-a" id={`fph-a-${i}`} role="region" aria-labelledby={`fph-q-${i}`} hidden={open !== i}>
                  <p>{a}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}
