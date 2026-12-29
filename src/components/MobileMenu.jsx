'use client'

import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Link from './Link'
import { ArrowUpRight, BookOpen, ChevronDown, LayoutGrid, MonitorPlay, Newspaper, Sparkles, X } from 'lucide-react'
import { withUtm } from '../utils/utm'
import { THEME_ICONS, themeTile } from './themeIcons'
import ThemeLink from './ThemeLink'
import { useContent } from './ContentContext'
import { useThemes } from './ThemesContext'

const RESOURCE_ICONS = { cases: BookOpen, showcase: LayoutGrid, premium: Sparkles, blog: Newspaper, news: MonitorPlay }

function ThemeIcon({ theme }) {
  const Icon = THEME_ICONS[theme.icon] ?? BookOpen
  return (
    <span className="mdr-ico is-theme" style={themeTile(theme.id)} aria-hidden="true">
      <Icon size={17} strokeWidth={1.8} />
    </span>
  )
}

function ThemesLinks({ onClose }) {
  const { themes: themesMenu } = useContent().menu
  const { themes } = useThemes()
  const featured = themesMenu.featured.map((id) => themes.find((t) => t.id === id)).filter(Boolean)
  return (
    <>
      {featured.map((theme) => (
        <li key={theme.id}>
          <ThemeLink className="mdr-link" id={theme.id} href={theme.href} content="mobile-menu" onClick={onClose}>
            <ThemeIcon theme={theme} />
            <span className="mdr-copy"><strong>{theme.name}</strong><span>{theme.category}</span></span>
          </ThemeLink>
        </li>
      ))}
      <li>
        <Link className="mdr-more" to="/themes" onClick={onClose}>
          Explore all {themes.length} themes <ArrowUpRight size={15} aria-hidden="true" />
        </Link>
      </li>
      <li><Link className="mdr-more" to={themesMenu.gallery.to} onClick={onClose}>Buy More Pay Less <ArrowUpRight size={15} aria-hidden="true" /></Link></li>
    </>
  )
}

function ServicesLinks({ onClose }) {
  return useContent().menu.services.map((service) => (
    <li key={service.id}>
      <Link className="mdr-link" to={service.to} onClick={onClose}>
        <img className="mdr-thumb" src={service.image} width={service.width} height={service.height} alt="" loading="lazy" decoding="async" />
        <span className="mdr-copy"><strong>{service.title}</strong></span>
      </Link>
      {service.extra && (
        <Link className="mdr-more" to={service.extra.to} onClick={onClose}>{service.extra.label} <ArrowUpRight size={15} aria-hidden="true" /></Link>
      )}
    </li>
  ))
}

function ResourcesLinks({ onClose }) {
  return useContent().menu.resources.links.map((item) => {
    const Icon = RESOURCE_ICONS[item.icon] ?? BookOpen
    return (
      <li key={item.id}>
        <Link className="mdr-link" to={item.to} onClick={onClose}>
          <span className="mdr-ico" aria-hidden="true"><Icon size={17} strokeWidth={1.8} /></span>
          <span className="mdr-copy"><strong>{item.label}</strong><span>{item.text}</span></span>
        </Link>
      </li>
    )
  })
}

function DocumentsLinks({ onClose }) {
  return useThemes().themes.filter((theme) => theme.docs).map((theme) => (
    <li key={theme.id}>
      <a className="mdr-link" href={withUtm(theme.docs, 'mobile-menu-docs', theme.id)} target="_blank" rel="noopener" onClick={onClose}>
        <ThemeIcon theme={theme} />
        <span className="mdr-copy"><strong>{theme.name} Documents</strong></span>
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    </li>
  ))
}

const SECTIONS = { themes: ThemesLinks, services: ServicesLinks, resources: ResourcesLinks, documents: DocumentsLinks }

/**
 * Phone/tablet menu: a drawer that slides in from the right.
 * A modal <dialog>, so it sits above everything (live chat included), keeps
 * keyboard focus inside and closes with Escape.
 */
export default function MobileMenu({ open, onClose, pathname, isActive }) {
  const { primary: primaryNav } = useContent().menu
  const dialog = useRef(null)
  const [section, setSection] = useState(null)
  const [ready, setReady] = useState(false) // the menu is added to <body> in the browser only
  useEffect(() => { setReady(true) }, [])

  useEffect(() => {
    const el = dialog.current
    if (!open) return undefined
    const root = document.documentElement
    clearTimeout(el.closeTimer)
    if (!el.open) el.showModal()
    el.getBoundingClientRect() // start position, so the slide runs
    el.classList.add('is-in')
    root.style.overflow = 'hidden'

    // the drawer belongs to the small-screen header only
    const wide = window.matchMedia('(min-width: 1181px)')
    wide.addEventListener('change', onClose)
    return () => {
      wide.removeEventListener('change', onClose)
      root.style.overflow = ''
      el.classList.remove('is-in')
      el.closeTimer = setTimeout(() => { el.close(); setSection(null) }, 300)
    }
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!ready) return null
  return createPortal(
    <dialog
      ref={dialog}
      id="mobile-menu"
      className="mdr"
      aria-label="Menu"
      onCancel={(event) => { event.preventDefault(); onClose() }}
      onClose={onClose}
      onClick={(event) => { if (event.target === dialog.current) onClose() }}
    >
      <div className="mdr-panel">
        <div className="mdr-head">
          <Link to="/" onClick={onClose}>
            <img src="/brand/pixel-template-logo.svg" width="466" height="80" alt="Pixel Template – home" />
          </Link>
          <button type="button" className="mdr-close" aria-label="Close menu" onClick={onClose}><X size={20} /></button>
        </div>

        <nav className="mdr-nav" aria-label="Mobile">
          {primaryNav.map((item) => {
            const active = isActive(item, pathname)
            if (!item.menu) {
              return <Link key={item.id} className={`mdr-row${active ? ' is-active' : ''}`} to={item.href} aria-current={active ? 'page' : undefined} onClick={onClose}>{item.label}</Link>
            }
            const Links = SECTIONS[item.menu]
            const expanded = section === item.menu
            return (
              <div key={item.id} className={`mdr-group${expanded ? ' is-open' : ''}`}>
                <button
                  type="button"
                  className={`mdr-row${active ? ' is-active' : ''}`}
                  aria-expanded={expanded}
                  aria-controls={`mdr-${item.id}`}
                  onClick={() => setSection(expanded ? null : item.menu)}
                >
                  {item.label}
                  <ChevronDown size={18} aria-hidden="true" />
                </button>
                <div className="mdr-sub" id={`mdr-${item.id}`}>
                  <ul><Links onClose={onClose} /></ul>
                </div>
              </div>
            )
          })}
        </nav>

        <div className="mdr-foot">
          <Link className="button-primary mdr-cta" to="/contact" onClick={onClose}>Let's Talk</Link>
        </div>
      </div>
    </dialog>,
    document.body,
  )
}
