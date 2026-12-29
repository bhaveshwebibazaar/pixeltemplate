'use client'

import { useState } from 'react'
import Link from '../components/Link'
import {
  ArrowRight, Banknote, BadgePercent, ChevronDown, CircleDollarSign, Code2, FileText, Link2,
  Megaphone, MousePointerClick, PenLine, ShoppingBag, UserPlus, Users, Video, Wallet,
} from 'lucide-react'
import { withIcons } from '../data/pages'
import { fromContent } from '../components/ContentContext'
import { withUtm } from '../utils/utm'
import AffiliateApply from './AffiliateApply'

/**
 * Affiliate Program — facts from the live program on webibazaar.com:
 * free to join, {commission}% standard commission on referred sales, payouts by
 * PayPal / bank transfer / cheque, separate affiliate account.
 */
const useAffiliate = fromContent(({ affiliate }) => ({
  ...affiliate,
  STEPS: withIcons(affiliate.steps, { UserPlus, Link2, CircleDollarSign }),
  AUDIENCE: withIcons(affiliate.audience, { PenLine, Video, Code2, Megaphone }),
  PAYOUTS: withIcons(affiliate.payouts, { Wallet, Banknote, FileText }),
}))

// Calculator slider ranges (value, label and fill all come from these).
const SALES = { min: 1, max: 100, step: 1, start: 10 }
const ORDER = { min: 100, max: 500, step: 5, start: 150 }
const pct = (v, r) => (v - r.min) / (r.max - r.min)

const money = (n) => `$${Math.round(n).toLocaleString('en-US')}`

export default function Affiliate() {
  const { commission, termsLink, hero, faq, STEPS, AUDIENCE, PAYOUTS } = useAffiliate()
  const [sales, setSales] = useState(SALES.start)
  const [order, setOrder] = useState(ORDER.start)
  const [open, setOpen] = useState(0)
  const [tab, setTab] = useState('register') // which tab the form at #apply shows

  const month = sales * order * (commission / 100)

  return (
    <main className="afp">
      <section className="afp-hero">
        <div className="container afp-hero-grid">
          <div>
            <span className="afp-eyebrow"><Users size={15} aria-hidden="true" /> Affiliate Program</span>
            <h1>{hero.title} <span className="px-hl">{hero.titleAccent}</span> {hero.titleEnd}</h1>
            <p>{hero.text}</p>
            <div className="afp-actions">
              <a className="afp-btn" href="#apply" onClick={() => setTab('register')}>
                Join for free <ArrowRight size={17} aria-hidden="true" />
              </a>
              <a className="afp-link" href="#apply" onClick={() => setTab('login')}>
                Affiliate login <ArrowRight size={15} aria-hidden="true" />
              </a>
            </div>
            <ul className="afp-ticks">
              <li>Free to join</li><li>{commission}% standard commission</li><li>PayPal, bank or cheque payouts</li>
            </ul>
          </div>

          <div className="afp-visual" aria-hidden="true">
            <div className="afp-ring">
              <svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" /><circle className="afp-ring-val" cx="60" cy="60" r="52" /></svg>
              <span><strong>{commission}%</strong>commission</span>
            </div>
            <div className="afp-float afp-float-a"><MousePointerClick size={18} /> Click on your link</div>
            <div className="afp-float afp-float-b"><ShoppingBag size={18} /> Customer buys</div>
            <div className="afp-float afp-float-c"><BadgePercent size={18} /> You earn {commission}%</div>
          </div>
        </div>
      </section>

      <section className="container afp-section">
        <div className="afp-head">
          <span className="afp-kicker">How it works</span>
          <h2>Three steps to your first commission</h2>
        </div>
        <ol className="afp-steps">
          {STEPS.map(({ Icon, title, text }, i) => (
            <li key={title}>
              <span className="afp-step-num">{i + 1}</span>
              <span className="afp-step-ico" aria-hidden="true"><Icon size={22} /></span>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="afp-calc-wrap">
        <div className="container afp-calc">
          <div className="afp-calc-copy">
            <span className="afp-kicker is-light">Earnings calculator</span>
            <h2>See what you could earn</h2>
            <p>Move the sliders to estimate your monthly commission at the {commission}% standard rate. This is an example only; actual earnings depend on real sales.</p>
          </div>
          <div className="afp-calc-card">
            <label className="afp-range">
              <span>Referred sales per month <strong>{sales}</strong></span>
              <input type="range" min={SALES.min} max={SALES.max} step={SALES.step} value={sales} onChange={(e) => setSales(+e.target.value)} style={{ '--p': pct(sales, SALES) }} />
            </label>
            <label className="afp-range">
              <span>Average order value <strong>{money(order)}</strong></span>
              <input type="range" min={ORDER.min} max={ORDER.max} step={ORDER.step} value={order} onChange={(e) => setOrder(+e.target.value)} style={{ '--p': pct(order, ORDER) }} />
            </label>
            <div className="afp-result" aria-live="polite">
              <div><span>Per month</span><strong>{money(month)}</strong></div>
              <div><span>Per year</span><strong>{money(month * 12)}</strong></div>
            </div>
          </div>
        </div>
      </section>

      <section className="container afp-section">
        <div className="afp-head">
          <span className="afp-kicker">Who it’s for</span>
          <h2>Made for people who help others sell online</h2>
        </div>
        <ul className="afp-aud">
          {AUDIENCE.map(({ Icon, title, text }) => (
            <li key={title}><span aria-hidden="true"><Icon size={22} /></span><h3>{title}</h3><p>{text}</p></li>
          ))}
        </ul>

        <div className="afp-pay">
          <div>
            <h3>Get paid your way</h3>
            <p>Pick your payout method when you sign up.</p>
          </div>
          <ul>
            {PAYOUTS.map(({ Icon, name }) => <li key={name}><Icon size={20} aria-hidden="true" />{name}</li>)}
          </ul>
        </div>
      </section>

      <AffiliateApply tab={tab} setTab={setTab} />

      <section className="container afp-section afp-faq-wrap">
        <div className="afp-head">
          <span className="afp-kicker">FAQ</span>
          <h2>Questions, answered</h2>
          <p>Still unsure? <Link to="/contact">Contact our team</Link>.</p>
        </div>
        <div className="afp-faq">
          {faq.map(({ question, answer, terms }, i) => (
            <div key={question} className={`afp-q${open === i ? ' is-open' : ''}`}>
              <h3>
                <button type="button" aria-expanded={open === i} aria-controls={`afp-a${i}`} onClick={() => setOpen(open === i ? -1 : i)}>
                  {question}<ChevronDown size={18} aria-hidden="true" />
                </button>
              </h3>
              <div id={`afp-a${i}`} className="afp-a" hidden={open !== i}>
                <p>{answer}{terms && <> <a href={withUtm(termsLink, 'affiliate-faq')} target="_blank" rel="noopener">Read the terms</a>.</>}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="container afp-cta">
        <div>
          <h2>Start earning with Pixel Template</h2>
          <p>Free to join. {commission}% commission. Payouts by PayPal, bank transfer or cheque.</p>
        </div>
        <div className="afp-cta-actions">
          <a className="afp-btn afp-btn-light" href="#apply" onClick={() => setTab('register')}>
            Become an affiliate <ArrowRight size={16} aria-hidden="true" />
          </a>
          <a className="afp-btn afp-btn-ghost" href="#apply" onClick={() => setTab('login')}>
            Log in
          </a>
        </div>
      </section>
    </main>
  )
}
