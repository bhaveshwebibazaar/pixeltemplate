'use client'

import { useEffect, useRef, useState } from 'react'
import Link from './Link'
import { Mail, Phone, Plus } from 'lucide-react'
import BackToTop from './BackToTop'
import WhatsAppButton from './WhatsAppButton'
import { useContact, useContent } from './ContentContext'
import { usePhone } from '../utils/usePhone'
import { withUtm } from '../utils/utm'

// White logos; the round background in each network's colours is in Footer.css.
const socialIcons = {
  Instagram: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="5.8" fill="none" stroke="currentColor" strokeWidth="2.1" />
      <circle cx="12" cy="12" r="4.6" fill="none" stroke="currentColor" strokeWidth="2.1" />
      <circle cx="17.5" cy="6.5" r="1.35" fill="currentColor" />
    </svg>
  ),
  Facebook: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path fill="currentColor" d="M9.1 23.7v-9.9H5.6V9.7h3.5V6.9C9.1 3 11.2.8 14.7.8c1.7 0 3.2.2 3.2.2v3.6h-1.9c-1.9 0-2.5 1.1-2.5 2.4v2.7h4.2l-.7 4.1h-3.5v9.9z" />
    </svg>
  ),
  LinkedIn: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="4.4" cy="4.1" r="2.5" fill="currentColor" />
      <path fill="currentColor" d="M2.3 8.4h4.2V22H2.3zM9 8.4h4v1.9c.6-1.1 2-2.3 4.2-2.3 4.4 0 5.2 2.9 5.2 6.6V22h-4.2v-6.6c0-1.6 0-3.6-2.2-3.6s-2.7 1.7-2.7 3.5V22H9z" />
    </svg>
  ),
  YouTube: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path fill="currentColor" fillRule="evenodd" d="M5 3.8h14a4.5 4.5 0 0 1 4.5 4.5v7.4a4.5 4.5 0 0 1-4.5 4.5H5a4.5 4.5 0 0 1-4.5-4.5V8.3A4.5 4.5 0 0 1 5 3.8zM9.6 8v8l6.8-4z" />
    </svg>
  ),
}

function FooterItem({ link }) {
  if (link.to) return <Link to={link.to}>{link.label}</Link>
  return <a href={withUtm(link.href, 'footer') || '#'}>{link.label}</a>
}

// Phones: the title is a button that opens and closes the list.
function FooterGroup({ title, links }) {
  const isPhone = usePhone()
  const [open, setOpen] = useState(false)
  const id = `omf-${title.toLowerCase().replace(/[^a-z]+/g, '-')}`
  return (
    <nav className={open ? 'omf-group is-open' : 'omf-group'} aria-labelledby={id}>
      <h2 id={id}>
        {isPhone ? (
          <button type="button" className="omf-toggle" aria-expanded={open} aria-controls={`${id}-links`} onClick={() => setOpen((o) => !o)}>
            {title}
            <Plus size={20} strokeWidth={2.2} aria-hidden="true" />
          </button>
        ) : title}
      </h2>
      <div className="omf-links" id={`${id}-links`} inert={isPhone && !open}>
        <ul>
          {links.map((link) => (
            <li key={link.label}>
              <FooterItem link={link} />
            </li>
          ))}
        </ul>
      </div>
    </nav>
  )
}

/** Big logo at the end. On desktop it rises from below into its place each time
 *  the visitor reaches it (styles: .omf-mark-clip in Footer.css). */
function FooterLogo() {
  const clip = useRef(null)
  const [shown, setShown] = useState(false)

  useEffect(() => {
    if (!('IntersectionObserver' in window)) { setShown(true); return undefined }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio >= 0.4) setShown(true)
      else if (!entry.isIntersecting) setShown(false) // off screen: ready to play again
    }, { threshold: [0, 0.4] })
    observer.observe(clip.current)
    return () => observer.disconnect()
  }, [])

  return (
    <Link to="/" className="omf-mark" aria-label="Pixel Template – Every Pixel Matters, home">
      <span ref={clip} className={shown ? 'omf-mark-clip is-shown' : 'omf-mark-clip'}>
        <img src="/brand/pixel-template-logo-footer.svg" width="233" height="40" alt="" decoding="async" />
      </span>
    </Link>
  )
}

export default function Footer() {
  const { footer } = useContent()
  const { EMAIL, PHONE_DISPLAY, PHONE_HREF } = useContact()
  return (
    <footer className="omf">
      <WhatsAppButton />
      <BackToTop />
      <span className="omf-glow" aria-hidden="true" />
      <div className="container">
        <div className="omf-grid">
          <div className="omf-brand">
            <p className="omf-kicker">{footer.title}</p>
            <p className="omf-lead">{footer.lead}</p>
            <p className="omf-text">{footer.text}</p>

            <ul className="omf-contact">
              <li>
                <a href={`mailto:${EMAIL}`}><Mail size={16} aria-hidden="true" />{EMAIL}</a>
              </li>
              <li>
                <a href={PHONE_HREF}><Phone size={16} aria-hidden="true" />{PHONE_DISPLAY}</a>
              </li>
            </ul>

            <ul className="omf-social" aria-label="Social media">
              {footer.social.map((item) => (
                <li key={item.label}>
                  {item.href ? (
                    <a
                      className={`omf-social-icon is-${item.label.toLowerCase()}`}
                      href={item.href}
                      {...(item.href === '#'
                        ? { onClick: (e) => e.preventDefault(), 'aria-label': `Pixel Template on ${item.label}` }
                        : { target: '_blank', rel: 'noopener noreferrer', 'aria-label': `Pixel Template on ${item.label} (opens in a new tab)` })}
                    >
                      {socialIcons[item.label]}
                    </a>
                  ) : (
                    <span className={`omf-social-icon is-${item.label.toLowerCase()}`} role="img" aria-label={item.label}>
                      {socialIcons[item.label]}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {footer.columns.map((column) => (
            <div className={column.split ? 'omf-col omf-split' : 'omf-col'} key={column.groups[0].title}>
              {column.groups.map((group) => (
                <FooterGroup key={group.title} title={group.title} links={group.links} />
              ))}
            </div>
          ))}
        </div>

        <FooterLogo />

        <div className="omf-bottom">
          <p className="omf-copy">{footer.copyright}</p>
        </div>
      </div>
    </footer>
  )
}
