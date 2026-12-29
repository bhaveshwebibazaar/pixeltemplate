'use client'

import { useState } from 'react'
import {
  ArrowUpRight, BookOpen, CheckCircle2, Clock, FileText, Mail, MapPin, MessageCircle, Navigation, Paperclip, Phone, Send, Sparkles, X,
} from 'lucide-react'
import { fromContent, useContact } from '../components/ContentContext'
import { contactLinks } from '../data/contact'
import { useThemes } from '../components/ThemesContext'
import { withUtm } from '../utils/utm'

/**
 * Contact page — hero, enquiry form and contact details.
 * Details: `contact` in public/data/settings.json.
 * The form has no backend yet: submitting opens the visitor's email app
 * with the message filled in, addressed to EMAIL.
 */

const TOPICS = ['Pre-sales question', 'Theme support']
const NO_THEME = 'Not sure yet'
const MAX_FILES = 5
const fileSize = (b) => (b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1024 / 1024).toFixed(1)} MB`)

const useChannels = fromContent(({ contact }) => {
  const { EMAIL, PHONE_DISPLAY, PHONE_HREF, WHATSAPP_MESSAGE } = contactLinks(contact)
  return [
    { id: 'mail', Icon: Mail, title: 'Email us', detail: EMAIL, note: 'Best for detailed questions', href: `mailto:${EMAIL}` },
    { id: 'phone', Icon: Phone, title: 'Call us', detail: PHONE_DISPLAY, note: 'Talk to our team directly', href: PHONE_HREF },
    { id: 'chat', Icon: MessageCircle, title: 'WhatsApp', detail: 'Chat with us', note: 'Quick answers on the go', href: WHATSAPP_MESSAGE, external: true },
  ]
})

function ContactForm() {
  const { EMAIL, WHATSAPP_MESSAGE: WHATSAPP } = useContact()
  const { themes } = useThemes()
  const [topic, setTopic] = useState(TOPICS[0])
  const [themeId, setThemeId] = useState('')
  const [preset, setPreset] = useState('')
  const [files, setFiles] = useState([])
  const [sent, setSent] = useState(null)
  const theme = themes.find((t) => t.id === themeId)

  const pickTheme = (id) => {
    setThemeId(id)
    const t = themes.find((x) => x.id === id)
    // A theme with one preset has nothing to choose: select it for the visitor.
    setPreset(t && t.presets.length === 1 ? t.presets[0].name : '')
  }

  const addFiles = (e) => {
    const picked = [...e.target.files]
    e.target.value = ''
    setFiles((cur) => {
      const seen = new Set(cur.map((f) => `${f.name}:${f.size}`))
      return [...cur, ...picked.filter((f) => !seen.has(`${f.name}:${f.size}`))].slice(0, MAX_FILES)
    })
  }

  const onSubmit = (e) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const name = f.get('name').trim()
    const lines = [
      `Name: ${name}`,
      `Email: ${f.get('email').trim()}`,
      f.get('phone').trim() && `Phone: ${f.get('phone').trim()}`,
      `Topic: ${topic}`,
      `Theme: ${theme ? theme.name : NO_THEME}`,
      theme && `Preset: ${preset || 'Not selected'}`,
      f.get('preview').trim() && `Preview link: ${f.get('preview').trim()}`,
      '',
      f.get('message').trim(),
      files.length > 0 && `\nAttachments (${files.length}): ${files.map((x) => x.name).join(', ')}`,
    ].filter((l) => l !== false && l !== null && l !== undefined && l !== '')
    const subject = `[${topic}] ${f.get('subject').trim()}`
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`
    setSent({ name: name.split(' ')[0], files: files.map((x) => x.name) })
  }

  if (sent !== null) {
    return (
      <div className="cpg-done" role="status">
        <span className="cpg-done-ico"><CheckCircle2 size={34} aria-hidden="true" /></span>
        <h3>Almost there, {sent.name}!</h3>
        <p>Your email app should now be open with your message ready to send. Just press <strong>Send</strong>.</p>
        {sent.files.length > 0 && (
          <p className="cpg-done-files">
            <Paperclip size={16} aria-hidden="true" />
            <span>Please attach your {sent.files.length === 1 ? 'file' : `${sent.files.length} files`} in the email before sending: <strong>{sent.files.join(', ')}</strong></span>
          </p>
        )}
        <p className="cpg-done-alt">
          Didn’t open? Email us at <a href={`mailto:${EMAIL}`}>{EMAIL}</a> or{' '}
          <a href={WHATSAPP} target="_blank" rel="noopener">message us on WhatsApp</a>.
        </p>
        <button type="button" className="cpg-link-btn" onClick={() => { setSent(null); setFiles([]); pickTheme('') }}>Write another message</button>
      </div>
    )
  }

  return (
    <form className="cpg-form" onSubmit={onSubmit}>
      <fieldset className="cpg-topics">
        <legend>What can we help with?</legend>
        <div className="cpg-chips">
          {TOPICS.map((t) => (
            <label key={t} className={`cpg-chip${topic === t ? ' is-on' : ''}`}>
              <input type="radio" name="topic" value={t} checked={topic === t} onChange={() => setTopic(t)} />
              {t}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="cpg-row">
        <label className="cpg-field">
          <span>Full name <em aria-hidden="true">*</em></span>
          <input name="name" type="text" autoComplete="name" required placeholder="Your name" />
        </label>
        <label className="cpg-field">
          <span>Email address <em aria-hidden="true">*</em></span>
          <input name="email" type="email" autoComplete="email" required placeholder="you@store.com" />
        </label>
      </div>

      <div className="cpg-row">
        <label className="cpg-field">
          <span>Phone <small>(optional)</small></span>
          <input name="phone" type="tel" autoComplete="tel" placeholder="+91 98765 43210" />
        </label>
        <label className="cpg-field">
          <span>Subject <em aria-hidden="true">*</em></span>
          <input name="subject" type="text" required maxLength={120} placeholder="What is your message about?" />
        </label>
      </div>

      <div className="cpg-row">
        <label className="cpg-field">
          <span>Theme</span>
          <select name="theme" value={themeId} onChange={(e) => pickTheme(e.target.value)}>
            <option value="">{NO_THEME}</option>
            {themes.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </label>
        <label className="cpg-field">
          <span>Preview link <small>(optional)</small></span>
          <input name="preview" type="url" inputMode="url" placeholder="https://your-store.myshopify.com" />
        </label>
      </div>

      {theme && (
        <fieldset className="cpg-topics cpg-presets">
          <legend>Which {theme.name} preset? <small>({theme.presets.length} available)</small></legend>
          <div className="cpg-chips">
            {theme.presets.map((p) => (
              <label key={p.name} className={`cpg-chip${preset === p.name ? ' is-on' : ''}`}>
                <input type="radio" name="preset" value={p.name} checked={preset === p.name} onChange={() => setPreset(p.name)} />
                {p.name}
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <label className="cpg-field">
        <span>Message <em aria-hidden="true">*</em></span>
        <textarea name="message" rows="5" required placeholder="Tell us about your store, your question or the changes you need…" />
      </label>

      <div className="cpg-field">
        <span id="cpg-files-label">Attachments <small>(optional, up to {MAX_FILES} files)</small></span>
        <label className={`cpg-drop${files.length >= MAX_FILES ? ' is-full' : ''}`}>
          <input type="file" multiple accept="image/*,.pdf,.doc,.docx,.txt,.zip" aria-labelledby="cpg-files-label"
            disabled={files.length >= MAX_FILES} onChange={addFiles} />
          <Paperclip size={18} aria-hidden="true" />
          <span>{files.length >= MAX_FILES ? 'File limit reached' : <><strong>Choose files</strong> — screenshots, PDFs or documents</>}</span>
        </label>
        {files.length > 0 && (
          <ul className="cpg-files">
            {files.map((file, i) => (
              <li key={`${file.name}:${file.size}`}>
                <FileText size={16} aria-hidden="true" />
                <span className="cpg-file-name">{file.name}</span>
                <small>{fileSize(file.size)}</small>
                <button type="button" aria-label={`Remove ${file.name}`} onClick={() => setFiles((cur) => cur.filter((_, j) => j !== i))}><X size={15} /></button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="cpg-submit">
        <button type="submit" className="cpg-btn">
          Send message <Send size={17} aria-hidden="true" />
        </button>
        <p>Opens your email app with the message filled in.</p>
      </div>
    </form>
  )
}

export default function Contact() {
  const { address, DIRECTIONS } = useContact()
  const channels = useChannels()
  const { themes } = useThemes()

  return (
    <main className="cpg">
      <section className="cpg-hero" aria-labelledby="cpg-title">
        <span className="cpg-glow" aria-hidden="true" />
        <div className="container cpg-hero-inner">
          <span className="cpg-eyebrow"><Sparkles size={15} aria-hidden="true" /> Contact us</span>
          <h1 id="cpg-title">Let’s build your <span className="px-hl is-low">Shopify store</span> together</h1>
          <p>Questions about a theme, need help with setup or want a custom design? Our team is ready to help you launch and grow.</p>
        </div>
      </section>

      <section className="cpg-main">
        <div className="container">
          <ul className="cpg-channels">
            {channels.map(({ id, Icon, title, detail, note, href, external }) => (
              <li key={id}>
                <a className="cpg-channel" href={href} {...(external ? { target: '_blank', rel: 'noopener' } : {})}>
                  <span className="cpg-ico"><Icon size={22} strokeWidth={1.9} aria-hidden="true" /></span>
                  <span className="cpg-ch-text">
                    <strong>{title}</strong>
                    <span className="cpg-ch-detail">{detail}</span>
                    <small>{note}</small>
                  </span>
                  <ArrowUpRight className="cpg-go" size={18} aria-hidden="true" />
                  {external && <span className="sr-only"> (opens in a new tab)</span>}
                </a>
              </li>
            ))}
          </ul>

          <div className="cpg-grid">
            <div className="cpg-card cpg-form-card">
              <div className="cpg-card-head">
                <h2>Send us a message</h2>
                <p>Fill in the form and we’ll get back to you as soon as possible.</p>
              </div>
              <ContactForm />
            </div>

            <aside className="cpg-side">
              <div className="cpg-card cpg-office">
                <span className="cpg-ico"><MapPin size={22} strokeWidth={1.9} aria-hidden="true" /></span>
                <h2>Our office</h2>
                <address>
                  {address.map((l) => <span key={l}>{l}</span>)}
                </address>
                <a className="cpg-dir" href={DIRECTIONS} target="_blank" rel="noopener">
                  <Navigation size={16} aria-hidden="true" /> Get directions
                  <span className="sr-only"> (opens Google Maps in a new tab)</span>
                </a>
              </div>

              <div className="cpg-card cpg-docs">
                <span className="cpg-ico"><BookOpen size={22} strokeWidth={1.9} aria-hidden="true" /></span>
                <h2>Need theme help fast?</h2>
                <p>Most answers are already in our step-by-step theme documentation.</p>
                <ul className="cpg-doc-list">
                  {themes.filter((t) => t.docs).map((t) => (
                    <li key={t.id}>
                      <a href={withUtm(t.docs, 'contact-page-docs', t.id)} target="_blank" rel="noopener">
                        {t.name}<span className="sr-only"> documentation (opens in a new tab)</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="cpg-card cpg-promise">
                <Clock size={20} aria-hidden="true" />
                <p><strong>Friendly, expert support</strong> from the team behind {themes.length} premium Shopify themes.</p>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </main>
  )
}
