'use client'

import { useState } from 'react'
import { Check, CheckCircle2, Eye, EyeOff, LogIn, Mail, MessageCircle, UserPlus } from 'lucide-react'
import { useContact, useContent } from '../components/ContentContext'
import { withUtm } from '../utils/utm'

/**
 * Affiliate application form with a live "partner pass" that fills in as the visitor types.
 * Texts: `affiliate.application` in public/data/pages.json.
 * No backend yet: like the contact form, submitting opens the visitor's email app
 * with the application filled in, addressed to EMAIL.
 */
const TABS = [
  { id: 'register', label: 'Register', Icon: UserPlus },
  { id: 'login', label: 'Login', Icon: LogIn },
]

const EMPTY = { name: '', email: '', website: '', profile: '', whatsapp: '' }

/** 5×5 mirrored pixel avatar, always the same for the same text. Returns the filled [x, y] cells. */
function pixelAvatar(text) {
  let h = 2166136261
  for (const ch of text.trim().toLowerCase() || 'pixel template') h = Math.imul(h ^ ch.codePointAt(0), 16777619)
  const cells = []
  for (let i = 0; i < 15; i += 1) {
    h = Math.imul(h ^ (h >>> 15), 2246822519)
    if ((h >>> 28) < 7) continue
    const x = i % 3
    const y = Math.floor(i / 3)
    cells.push([x, y])
    if (x < 2) cells.push([4 - x, y])
  }
  return cells
}

function PartnerPass({ name, website, programs, commission }) {
  return (
    <div className="apf-pass" aria-hidden="true">
      <div className="apf-pass-top">
        <span>Partner pass</span>
        <span>Pixel Template</span>
      </div>
      <div className="apf-pass-who">
        <svg className="apf-avatar" viewBox="-1 -1 7 7" shapeRendering="crispEdges">
          {pixelAvatar(name).map(([x, y]) => <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />)}
        </svg>
        <div>
          <strong>{name.trim() || 'Your name'}</strong>
          <span>{website.trim().replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '') || 'yoursite.com'}</span>
        </div>
      </div>
      <dl className="apf-pass-facts">
        <div><dt>Program</dt><dd>{programs.join(' + ') || 'Not selected'}</dd></div>
        <div><dt>Commission</dt><dd>{commission}%</dd></div>
      </dl>
    </div>
  )
}

const resetHref = (email) => `mailto:${email}?subject=${encodeURIComponent('Affiliate password reset')}&body=${encodeURIComponent('Please help me reset the password of my affiliate account.\n\nAccount email: ')}`

/**
 * Login form. TODO: there is no login server yet, so nothing is sent or stored and a submit
 * shows a notice. When there is one, send the email and password to it in onSubmit (HTTPS only).
 */
function LoginForm({ onRegister }) {
  const { EMAIL, WHATSAPP } = useContact()
  const [show, setShow] = useState(false)
  const [notice, setNotice] = useState(false)

  const onSubmit = (e) => {
    e.preventDefault()
    e.currentTarget.elements.password.value = ''
    setNotice(true)
  }

  return (
    <form className="apf-form apf-login" onSubmit={onSubmit}>
      <div className="apf-login-head">
        <h3>Welcome back</h3>
        <p>Log in to your affiliate account.</p>
      </div>
      <label className="apf-field">
        <span>Email address</span>
        <input type="email" name="email" autoComplete="username" required placeholder="you@company.com" />
      </label>
      <div className="apf-field">
        <span className="apf-pass-label"><label htmlFor="apf-password">Password</label><a href={resetHref(EMAIL)}>Forgot password?</a></span>
        <span className="apf-pass-box">
          <input id="apf-password" type={show ? 'text' : 'password'} name="password" autoComplete="current-password" required placeholder="Your password" />
          <button type="button" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(!show)}>
            {show ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
          </button>
        </span>
      </div>
      {notice && (
        <p className="apf-notice" role="alert">
          Online login isn’t available yet. <a href={`mailto:${EMAIL}`}>Email us</a> or <a href={WHATSAPP} target="_blank" rel="noopener">message us on WhatsApp</a> and we’ll help with your account.
        </p>
      )}
      <button type="submit" className="afp-btn">Log in</button>
      <p className="apf-switch">New here? <button type="button" className="apf-text-btn" onClick={onRegister}>Register for free</button></p>
    </form>
  )
}

/** `tab` is 'register' or 'login'; the page owns it so its buttons can open either one. */
export default function AffiliateApply({ tab, setTab }) {
  const { commission, termsLink, application: copy } = useContent().affiliate
  const { EMAIL, WHATSAPP } = useContact()
  const [values, setValues] = useState(EMPTY)
  const [programs, setPrograms] = useState([])
  const [programError, setProgramError] = useState(false)
  const [sent, setSent] = useState(false)

  const field = (key) => ({ name: key, value: values[key], onChange: (e) => setValues((v) => ({ ...v, [key]: e.target.value })) })

  const toggle = (label) => {
    setProgramError(false)
    setPrograms((cur) => copy.programs.map((p) => p.label).filter((l) => (l === label ? !cur.includes(l) : cur.includes(l))))
  }

  // Arrow keys move between the tabs, as in any tab list.
  const onTabKey = (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    e.preventDefault()
    const next = tab === 'register' ? 'login' : 'register'
    setTab(next)
    document.getElementById(`apf-tab-${next}`).focus()
  }

  const onSubmit = (e) => {
    e.preventDefault()
    if (programs.length === 0) {
      setProgramError(true)
      e.currentTarget.querySelector('.apf-programs input').focus()
      return
    }
    const v = Object.fromEntries(Object.entries(values).map(([k, x]) => [k, x.trim()]))
    const lines = [
      `Name: ${v.name}`,
      `Business email: ${v.email}`,
      `Website or channel: ${v.website}`,
      `Program: ${programs.join(', ')}`,
      v.profile && `Professional profile: ${v.profile}`,
      v.whatsapp && `WhatsApp: ${v.whatsapp}`,
    ].filter(Boolean)
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(`Affiliate application – ${v.name}`)}&body=${encodeURIComponent(lines.join('\n'))}`
    setSent(true)
  }

  return (
    <section className="apf" id="apply" aria-labelledby="apf-title">
      <div className="container">
        <div className="afp-head">
          <span className="afp-kicker">Apply now</span>
          <h2 id="apf-title">{copy.title}</h2>
          <p>{copy.text}</p>
        </div>

        <div className="apf-grid">
          <div className="apf-card">
            <div className="apf-tabs" role="tablist" aria-label="Affiliate account" onKeyDown={onTabKey}>
              {TABS.map(({ id, label, Icon }) => (
                <button key={id} type="button" role="tab" id={`apf-tab-${id}`} aria-controls="apf-panel"
                  aria-selected={tab === id} tabIndex={tab === id ? 0 : -1} onClick={() => setTab(id)}>
                  <Icon size={17} aria-hidden="true" /> {label}
                </button>
              ))}
            </div>

            <div id="apf-panel" role="tabpanel" aria-labelledby={`apf-tab-${tab}`}>
            {tab === 'login' ? (
              <LoginForm onRegister={() => setTab('register')} />
            ) : sent ? (
              <div className="apf-done" role="status">
                <span className="apf-done-ico"><CheckCircle2 size={32} aria-hidden="true" /></span>
                <h3>One last step</h3>
                <p>Your email app should now be open with your application ready. Press <strong>Send</strong> to submit it.</p>
                <p>Didn’t open? Email your details to <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.</p>
                <button type="button" className="apf-text-btn" onClick={() => setSent(false)}>Back to the form</button>
              </div>
            ) : (
              <form className="apf-form" onSubmit={onSubmit}>
                <label className="apf-field">
                  <span>Your name <em aria-hidden="true">*</em></span>
                  <input type="text" autoComplete="name" required maxLength={80} placeholder="Full name" {...field('name')} />
                </label>
                <label className="apf-field">
                  <span>Business email <em aria-hidden="true">*</em></span>
                  <input type="email" autoComplete="email" required placeholder="you@company.com" {...field('email')} />
                </label>
                <label className="apf-field is-wide">
                  <span>Website or channel <em aria-hidden="true">*</em></span>
                  <input type="text" inputMode="url" autoComplete="url" required placeholder="yoursite.com or youtube.com/@you" {...field('website')} />
                </label>

                <fieldset className="apf-programs is-wide" aria-describedby={programError ? 'apf-program-error' : undefined}>
                  <legend>Which program are you interested in? <em aria-hidden="true">*</em></legend>
                  <div>
                    {copy.programs.map(({ label, text }) => (
                      <label key={label} className={`apf-program${programs.includes(label) ? ' is-on' : ''}`}>
                        <input type="checkbox" checked={programs.includes(label)} onChange={() => toggle(label)} />
                        <span className="apf-box" aria-hidden="true"><Check size={14} strokeWidth={3} /></span>
                        <span className="apf-program-copy"><strong>{label}</strong><small>{text}</small></span>
                      </label>
                    ))}
                  </div>
                  {programError && <p id="apf-program-error" className="apf-error" role="alert">Please choose at least one program.</p>}
                </fieldset>

                <label className="apf-field">
                  <span>Professional profile <small>(optional)</small></span>
                  <input type="text" inputMode="url" placeholder="LinkedIn, X, portfolio…" {...field('profile')} />
                </label>
                <label className="apf-field">
                  <span>WhatsApp number <small>(optional)</small></span>
                  <input type="tel" autoComplete="tel" placeholder="With country code" {...field('whatsapp')} />
                </label>

                <div className="apf-submit is-wide">
                  <button type="submit" className="afp-btn">Send application</button>
                  <p>Opens your email app with the application filled in. <a href={withUtm(termsLink, 'affiliate-form')} target="_blank" rel="noopener">Program terms<span className="sr-only"> (opens in a new tab)</span></a></p>
                </div>
              </form>
            )}
            </div>
          </div>

          <aside className="apf-side">
            <PartnerPass name={values.name} website={values.website} programs={programs} commission={commission} />
            <ul className="apf-points">
              {copy.points.map((p) => <li key={p}>{p}</li>)}
            </ul>
            <div className="apf-help">
              <p>Questions first?</p>
              <a href={`mailto:${EMAIL}`}><Mail size={16} aria-hidden="true" /> Email</a>
              <a href={WHATSAPP} target="_blank" rel="noopener"><MessageCircle size={16} aria-hidden="true" /> WhatsApp<span className="sr-only"> (opens in a new tab)</span></a>
            </div>
          </aside>
        </div>
      </div>
    </section>
  )
}
