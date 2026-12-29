'use client'

import { useMemo, useState } from 'react'
import Link from '../components/Link'
import {
  ArrowRight, BadgePercent, Building2, CheckCircle2, ChevronDown, Globe2, Handshake, Minus, Network, Plus,
  ShieldCheck, Store, Users, Wallet,
} from 'lucide-react'
import { faqList, withIcons } from '../data/pages'
import { fromContent, useContact } from '../components/ContentContext'
import { useThemes } from '../components/ThemesContext'
import { THEME_ICONS, themeTile } from '../components/themeIcons'
import './BuyMorePayLess.css'

/**
 * Buy More Pay Less — volume cashback for merchants buying several
 * Pixel Template theme licenses: tiers, a savings calculator, who it is
 * for, and a claim form that opens a pre-filled email.
 */
const priceOf = (t) => Number(String(t.price).replace(/[^\d.]/g, '')) || 0

// cashback rate for the n-th license (1-based)
const rateFor = (tiers, n) => tiers.findLast((t) => n >= t.from)?.rate ?? 0
const money = (n) => `$${Math.round(n).toLocaleString('en-US')}`

const useProgram = fromContent(({ buyMorePayLess: copy }) => {
  const TIERS = copy.tiers.map(({ cashback, ...tier }) => ({ ...tier, rate: cashback / 100 }))
  const TOP_CASHBACK = Math.max(...copy.tiers.map((t) => t.cashback))
  return {
    hero: { ...copy.hero, text: copy.hero.text.split('{cashback}').flatMap((part, i) => (i ? [<strong key={i}>{TOP_CASHBACK}% cashback</strong>, part] : [part])) },
    TIERS,
    TOP_CASHBACK,
    AUDIENCE: withIcons(copy.audience, { Globe2, Store, Users, Network, Building2 }),
    RULES: withIcons(copy.rules, { Wallet, BadgePercent, ShieldCheck }),
    STEPS: copy.steps,
    FAQ: faqList(copy.faq),
  }
})

function ThemeDot({ theme }) {
  const Icon = THEME_ICONS[theme.icon]
  return (
    <span className="bmp-dot" style={themeTile(theme.id)} aria-hidden="true">
      <Icon size={16} strokeWidth={1.9} />
    </span>
  )
}

function Calculator() {
  const { TIERS, TOP_CASHBACK } = useProgram()
  const { themes } = useThemes()
  // licenses per theme; starts with a realistic multi-store example
  const [qty, setQty] = useState(() => Object.fromEntries(themes.map((t, i) => [t.id, i < 2 ? 2 : 0])))
  const set = (id, d) => setQty((q) => ({ ...q, [id]: Math.max(0, Math.min(20, q[id] + d)) }))

  const { count, total, cashback } = useMemo(() => {
    // licenses in list order: the n-th license gets its tier rate
    const prices = themes.flatMap((t) => Array(qty[t.id]).fill(priceOf(t)))
    const back = prices.reduce((sum, p, i) => sum + p * rateFor(TIERS, i + 1), 0)
    return { count: prices.length, total: prices.reduce((a, b) => a + b, 0), cashback: back }
  }, [qty, themes, TIERS])

  const nextTier = TIERS.find((t) => t.from > count)

  return (
    <div className="bmp-calc">
      <ul className="bmp-calc-list">
        {themes.map((t) => (
          <li key={t.id} className={qty[t.id] ? 'is-on' : undefined}>
            <ThemeDot theme={t} />
            <span className="bmp-calc-name"><strong>{t.name}</strong><span>{t.price}</span></span>
            <span className="bmp-step">
              <button type="button" aria-label={`Remove a ${t.name} license`} onClick={() => set(t.id, -1)} disabled={!qty[t.id]}><Minus size={15} /></button>
              <output aria-live="polite" aria-label={`${t.name} licenses`}>{qty[t.id]}</output>
              <button type="button" aria-label={`Add a ${t.name} license`} onClick={() => set(t.id, 1)}><Plus size={15} /></button>
            </span>
          </li>
        ))}
      </ul>

      <div className="bmp-calc-result" aria-live="polite">
        <span className="bmp-calc-label">Your estimated cashback</span>
        <strong className="bmp-calc-big">{money(cashback)}</strong>
        <dl>
          <div><dt>Licenses</dt><dd>{count}</dd></div>
          <div><dt>Theme total</dt><dd>{money(total)}</dd></div>
          <div><dt>You effectively pay</dt><dd>{money(total - cashback)}</dd></div>
        </dl>
        <p className="bmp-calc-tip">
          {count < 2
            ? 'Add a second license to start earning cashback.'
            : nextTier
              ? `Add ${nextTier.from - count} more ${nextTier.from - count === 1 ? 'license' : 'licenses'} to reach ${Math.round(nextTier.rate * 100)}% on the next ones.`
              : `You are on the top tier: ${TOP_CASHBACK}% back on every extra license.`}
        </p>
        <a className="bmp-btn is-light" href="#claim">Claim my cashback <ArrowRight size={17} aria-hidden="true" /></a>
        <span className="bmp-calc-note">Estimate based on listed theme prices. We confirm the final amount after verifying your purchases.</span>
      </div>
    </div>
  )
}

function ClaimForm() {
  const { EMAIL: CLAIM_EMAIL } = useContact()
  const { themes } = useThemes()
  const [sent, setSent] = useState(false)
  const [noTheme, setNoTheme] = useState(false)

  const onSubmit = (e) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const picked = f.getAll('themes')
    if (!picked.length) { setNoTheme(true); return }
    setNoTheme(false)
    const lines = [
      `Name: ${f.get('name').trim()}`,
      `Themes purchased: ${picked.join(', ')}`,
      `Theme purchase email: ${f.get('email').trim()}`,
      `First store URL: ${f.get('store').trim()}`,
      '',
      'Store URL(s) for the other licenses:',
      f.get('stores').trim(),
      '',
      `PayPal email: ${f.get('paypal').trim()}`,
    ]
    const subject = `Buy More Pay Less cashback claim – ${f.get('name').trim()}`
    window.location.href = `mailto:${CLAIM_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`
    setSent(true)
  }

  if (sent) {
    return (
      <div className="bmp-sent" role="status">
        <CheckCircle2 size={36} aria-hidden="true" />
        <h3>Almost done!</h3>
        <p>Your email app should now be open with your claim ready. Just press <strong>Send</strong>.</p>
        <p>Didn’t open? Email your details to <a href={`mailto:${CLAIM_EMAIL}`}>{CLAIM_EMAIL}</a>.</p>
        <button type="button" onClick={() => setSent(false)}>Edit my claim</button>
      </div>
    )
  }

  return (
    <form className="bmp-form" onSubmit={onSubmit}>
      <label>
        <span>Your name <em aria-hidden="true">*</em></span>
        <input name="name" required autoComplete="name" placeholder="e.g. John Doe" />
      </label>
      <fieldset aria-describedby={noTheme ? 'bmp-theme-err' : undefined}>
        <legend>Which themes have you purchased? <em aria-hidden="true">*</em></legend>
        <div className="bmp-checks" onChange={() => setNoTheme(false)}>
          {themes.map((t) => (
            <label key={t.id}>
              <input type="checkbox" name="themes" value={t.name} />
              <span>{t.name}</span>
            </label>
          ))}
        </div>
        {noTheme && <p className="bmp-err" id="bmp-theme-err" role="alert">Pick at least one theme.</p>}
      </fieldset>
      <div className="bmp-form-row">
        <label>
          <span>Theme purchase email <em aria-hidden="true">*</em></span>
          <input name="email" type="email" required autoComplete="email" placeholder="you@store.com" />
        </label>
        <label>
          <span>PayPal email <em aria-hidden="true">*</em></span>
          <input name="paypal" type="email" required placeholder="We send the cashback here" />
        </label>
      </div>
      <label>
        <span>First Shopify store URL (used to buy the theme) <em aria-hidden="true">*</em></span>
        <input name="store" required placeholder="your-store.myshopify.com" />
      </label>
      <label>
        <span>Store URL(s) for your other licenses <em aria-hidden="true">*</em></span>
        <textarea name="stores" rows="3" required placeholder="One store URL per line" />
      </label>
      <button type="submit" className="bmp-btn">Claim cashback <ArrowRight size={17} aria-hidden="true" /></button>
      <p className="bmp-privacy">We only use your information to process your cashback.</p>
    </form>
  )
}

export default function BuyMorePayLess() {
  const { hero, TIERS, AUDIENCE, RULES, STEPS, FAQ } = useProgram()
  const { themes } = useThemes()
  const [open, setOpen] = useState(0)

  return (
    <main className="bmp">
      {/* hero: copy + rising tier stairs */}
      <section className="bmp-hero">
        <div className="container bmp-hero-grid">
          <div>
            <span className="bmp-pill"><BadgePercent size={16} aria-hidden="true" /> Buy More Pay Less Program</span>
            <h1>{hero.title} <span className="px-hl is-low is-split"><span>{hero.titleAccent}</span> <br /><span>{hero.titleAccentEnd}</span></span></h1>
            <p>{hero.text}</p>
            <div className="bmp-actions">
              <a className="bmp-btn" href="#calculator">Calculate my savings <ArrowRight size={17} aria-hidden="true" /></a>
              <a className="bmp-link" href="#claim">Claim cashback</a>
            </div>
          </div>

          <div className="bmp-stairs" aria-label="Cashback tiers">
            {TIERS.map((t, i) => (
              <div className="bmp-stair" key={t.from} style={{ '--h': `${38 + i * 20}%`, '--d': `${i * 0.12}s` }}>
                <strong>{Math.round(t.rate * 100)}%</strong>
                <span>{t.label}</span>
              </div>
            ))}
            <span className="bmp-stairs-cap">Cashback per license</span>
          </div>
        </div>
      </section>

      {/* themes strip */}
      <section className="bmp-strip" aria-label="Themes included in the program">
        <div className="bmp-strip-track">
          {[...themes, ...themes].map((t, i) => (
            <span className="bmp-strip-item" key={`${t.id}-${i}`} aria-hidden={i >= themes.length || undefined}>
              <ThemeDot theme={t} /> {t.name}
            </span>
          ))}
        </div>
      </section>

      {/* tiers */}
      <section className="bmp-section">
        <div className="container">
          <div className="bmp-head">
            <p className="bmp-kicker">Cashback tiers</p>
            <h2>The more licenses, the bigger the cashback</h2>
            <p>Your first license is full price. Every license after that earns cashback at its tier rate.</p>
          </div>
          <ol className="bmp-tiers">
            {TIERS.map((t, i) => (
              <li key={t.from} className={i === TIERS.length - 1 ? 'is-top' : undefined}>
                {i === TIERS.length - 1 && <span className="bmp-best">Best value</span>}
                <span className="bmp-tier-label">{t.label}</span>
                <strong>{Math.round(t.rate * 100)}%</strong>
                <span className="bmp-tier-off">cashback</span>
              </li>
            ))}
          </ol>
          <ul className="bmp-rules">
            {RULES.map(({ Icon, text }) => <li key={text}><Icon size={20} aria-hidden="true" /> {text}</li>)}
          </ul>
          <p className="bmp-nopaypal">No PayPal? <Link to="/contact">Contact us</Link> to arrange another payment method.</p>
        </div>
      </section>

      {/* calculator */}
      <section className="bmp-section bmp-calc-sec" id="calculator">
        <div className="container">
          <div className="bmp-head">
            <p className="bmp-kicker">Savings calculator</p>
            <h2>See how much you get back</h2>
            <p>Add the theme licenses you plan to buy. Mix any themes you like.</p>
          </div>
          <Calculator />
        </div>
      </section>

      {/* who */}
      <section className="bmp-section">
        <div className="container">
          <div className="bmp-head">
            <p className="bmp-kicker">Who is this for?</p>
            <h2>Built for brands with more than one store</h2>
          </div>
          <ul className="bmp-who">
            {AUDIENCE.map(({ Icon, title, text }) => (
              <li key={title}>
                <span className="bmp-who-ico" aria-hidden="true"><Icon size={22} /></span>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
            <li className="bmp-who-agency">
              <span className="bmp-who-ico" aria-hidden="true"><Handshake size={22} /></span>
              <h3>Agency or freelancer?</h3>
              <p>Building stores for clients? Earn commission with our Affiliate Program instead.</p>
              <Link to="/affiliate">Join the Affiliate Program <ArrowRight size={15} aria-hidden="true" /></Link>
            </li>
          </ul>
        </div>
      </section>

      {/* claim */}
      <section className="bmp-section bmp-claim-sec" id="claim">
        <div className="container bmp-claim-grid">
          <div>
            <p className="bmp-kicker">Claim your cashback</p>
            <h2>Three steps to your cashback</h2>
            <ol className="bmp-steps">
              {STEPS.map((s, i) => (
                <li key={s.title}>
                  <span aria-hidden="true">{i + 1}</span>
                  <div><strong>{s.title}</strong><p>{s.text}</p></div>
                </li>
              ))}
            </ol>
          </div>
          <ClaimForm />
        </div>
      </section>

      {/* faq */}
      <section className="bmp-section">
        <div className="container bmp-faq-wrap">
          <div className="bmp-head">
            <p className="bmp-kicker">FAQ</p>
            <h2>Questions, answered</h2>
          </div>
          <div className="bmp-faq">
            {FAQ.map(([q, a], i) => (
              <div className={`bmp-q${open === i ? ' is-open' : ''}`} key={q}>
                <h3>
                  <button type="button" aria-expanded={open === i} aria-controls={`bmp-a-${i}`} id={`bmp-q-${i}`} onClick={() => setOpen(open === i ? -1 : i)}>
                    {q} <ChevronDown size={18} aria-hidden="true" />
                  </button>
                </h3>
                <div id={`bmp-a-${i}`} role="region" aria-labelledby={`bmp-q-${i}`} hidden={open !== i}><p>{a}</p></div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}
